import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { calculateCartTotals, toSafeNumber } from "@/lib/pricing";
import { isValidPakistaniMobile } from "@/lib/phone";
import { CartItem, Order, PaymentMethod } from "@/lib/types";

const VALID_PAYMENT_METHODS = new Set<PaymentMethod>([
  "COD",
  "Easypaisa",
  "JazzCash",
  "Bank Transfer",
]);

function mapOrderToDTO(
  order: Awaited<
    ReturnType<
      typeof prisma.order.findFirst<{
        include: { items: true };
      }>
    >
  >
): Order | null {
  if (!order) return null;
  return {
    id: order.id,
    orderNumber: order.orderNumber,
    userId: order.userId,
    customerName: order.customerName,
    customerEmail: order.customerEmail,
    customerPhone: order.customerPhone,
    shippingCityId: order.shippingCityId,
    shippingCityName: order.shippingCityName,
    shippingAddress: order.shippingAddress,
    shippingFee: order.shippingFee,
    subtotal: order.subtotal,
    discountAmount: order.discountAmount,
    promoCode: order.promoCode,
    total: order.total,
    paymentMethod: order.paymentMethod as PaymentMethod,
    paymentStatus: order.paymentStatus as Order["paymentStatus"],
    status: order.status as Order["status"],
    senderAccountName: order.senderAccountName,
    senderAccountNumber: order.senderAccountNumber,
    transactionId: order.transactionId,
    paymentProofUrl: order.paymentProofUrl,
    notes: order.notes,
    createdAt: order.createdAt.toISOString(),
    updatedAt: order.updatedAt.toISOString(),
    items: order.items.map((item) => {
      const savedDetails = item.customDetailsJson
        ? (JSON.parse(item.customDetailsJson) as CartItem["customDetails"])
        : undefined;
      return {
        id: item.id,
        productId: item.productId,
        productName: item.productName,
        productImage: item.productImage,
        price: item.price,
        quantity: item.quantity,
        selectedSize: item.selectedSize,
        selectedColor: savedDetails?.selectedColor,
        isCustomOrder: item.isCustomOrder,
        customDetails: savedDetails,
      };
    }),
  };
}

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const orders = await prisma.order.findMany({
    where: { userId: session.user.id },
    include: { items: true },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    orders: orders.map((o) => mapOrderToDTO(o)).filter(Boolean),
  });
}

export async function POST(request: NextRequest) {
  try {
    const body = (await request.json()) as {
      customerName?: string;
      customerEmail?: string;
      customerPhone?: string;
      shippingCityId?: string;
      shippingAddress?: string;
      paymentMethod?: PaymentMethod;
      senderAccountName?: string;
      senderAccountNumber?: string;
      transactionId?: string;
      paymentProofUrl?: string;
      promoCode?: string | null;
      notes?: string;
      saveDetails?: boolean;
      items?: CartItem[];
    };

    const customerName = (body.customerName || "").trim();
    const customerEmail = (body.customerEmail || "").trim() || null;
    const customerPhone = (body.customerPhone || "").trim();
    const shippingCityId = (body.shippingCityId || "").trim();
    const shippingAddress = (body.shippingAddress || "").trim();
    const paymentMethod = body.paymentMethod;
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName) {
      return NextResponse.json({ error: "Full name is required." }, { status: 400 });
    }
    if (!isValidPakistaniMobile(customerPhone)) {
      return NextResponse.json(
        { error: "Please enter a valid Pakistani mobile number (03XX-XXXXXXX)." },
        { status: 400 }
      );
    }
    if (!shippingAddress) {
      return NextResponse.json({ error: "Delivery address is required." }, { status: 400 });
    }
    if (!shippingCityId) {
      return NextResponse.json({ error: "Please select a shipping city." }, { status: 400 });
    }
    if (!paymentMethod || !VALID_PAYMENT_METHODS.has(paymentMethod)) {
      return NextResponse.json({ error: "Please choose a valid payment method." }, { status: 400 });
    }
    if (rawItems.length === 0) {
      return NextResponse.json({ error: "Your cart is empty." }, { status: 400 });
    }

    const isPrepaid = paymentMethod !== "COD";
    const senderAccountName = (body.senderAccountName || "").trim();
    const senderAccountNumber = (body.senderAccountNumber || "").trim();
    const transactionId = (body.transactionId || "").trim();
    const paymentProofUrl = (body.paymentProofUrl || "").trim() || null;

    if (isPrepaid) {
      if (!senderAccountName) {
        return NextResponse.json(
          { error: "Sender account name is required for transfer payments." },
          { status: 400 }
        );
      }
      if (!senderAccountNumber) {
        return NextResponse.json(
          { error: "Sender account number or mobile number is required." },
          { status: 400 }
        );
      }
      if (!transactionId) {
        return NextResponse.json(
          { error: "Transaction / reference ID is required." },
          { status: 400 }
        );
      }
    }

    const city = await prisma.shippingOption.findFirst({
      where: { id: shippingCityId, isActive: true },
    });
    if (!city) {
      return NextResponse.json(
        { error: "Selected shipping city is unavailable." },
        { status: 400 }
      );
    }

    const settings = await prisma.storeSettings.upsert({
      where: { id: "default" },
      update: {},
      create: { id: "default" },
    });

    // Resolve authentic item pricing from DB
    const verifiedItems: CartItem[] = [];
    for (const item of rawItems) {
      const qty = Math.max(1, Math.floor(toSafeNumber(item.quantity, 1)));
      if (!item.isCustomOrder && item.productId) {
        const dbProduct = await prisma.product.findUnique({
          where: { id: item.productId },
          include: { images: { orderBy: { sortOrder: "asc" } } },
        });
        if (dbProduct) {
          let unitPrice = dbProduct.price;
          let selectedColor: string | undefined;
          try {
            const availableColors: unknown = JSON.parse(dbProduct.availableColorsJson);
            if (
              typeof item.selectedColor === "string" &&
              Array.isArray(availableColors) &&
              availableColors.includes(item.selectedColor)
            ) {
              selectedColor = item.selectedColor;
            }
          } catch {
            // Ignore malformed stored colour options.
          }
          if (item.selectedSize) {
            try {
              const sizes = JSON.parse(dbProduct.sizeOptionsJson) as {
                name: string;
                priceDelta: number;
              }[];
              const match = sizes.find((s) => s.name === item.selectedSize);
              if (match) unitPrice += toSafeNumber(match.priceDelta, 0);
            } catch {
              // ignore malformed size options
            }
          }
          verifiedItems.push({
            cartId: item.cartId || dbProduct.id,
            productId: dbProduct.id,
            name: dbProduct.name,
            price: Math.round(unitPrice),
            image: dbProduct.images[0]?.url || item.image || "/trays/image.png",
            quantity: qty,
            selectedSize: item.selectedSize,
            selectedColor,
            isCustomOrder: false,
          });
          continue;
        }
      }

      // Custom studio item fallback
      const safePrice = Math.max(500, Math.round(toSafeNumber(item.price, 3000)));
      verifiedItems.push({
        cartId: item.cartId || `custom-${Date.now()}`,
        productId: item.productId || "",
        name: item.name || "Custom Resin Piece",
        price: safePrice,
        image: item.image || "/trays/image.png",
        quantity: qty,
        selectedSize: item.selectedSize,
        isCustomOrder: Boolean(item.isCustomOrder),
        customDetails: item.customDetails,
        selectedColor: typeof item.selectedColor === "string" ? item.selectedColor : undefined,
      });
    }

    let promo = null;
    if (body.promoCode) {
      const dbPromo = await prisma.promoCode.findFirst({
        where: { code: body.promoCode.trim().toUpperCase(), isActive: true },
      });
      if (dbPromo) {
        promo = {
          code: dbPromo.code,
          discountPercent: dbPromo.discountPercent,
          minSpend: dbPromo.minSpend,
          description: dbPromo.description,
        };
      }
    }

    const totals = calculateCartTotals({
      items: verifiedItems,
      promo,
      selectedCity: {
        id: city.id,
        city: city.city,
        fee: city.fee,
        estimatedDays: city.estimatedDays,
      },
      freeShippingThreshold: settings.freeShippingThreshold,
    });

    const session = await auth();
    const userId = session?.user?.id ?? null;
    const orderNumber = `RSN${new Date().getFullYear().toString().slice(-2)}${Math.floor(
      100000 + Math.random() * 900000
    )}`;

    const created = await prisma.order.create({
      data: {
        orderNumber,
        userId,
        customerName,
        customerEmail,
        customerPhone,
        shippingCityId: city.id,
        shippingCityName: city.city,
        shippingAddress,
        shippingFee: totals.shippingFee,
        subtotal: totals.subtotal,
        discountAmount: totals.discountAmount,
        promoCode: totals.discountAmount > 0 ? promo?.code ?? null : null,
        total: totals.total,
        paymentMethod,
        paymentStatus: isPrepaid ? "awaiting_verification" : "unpaid",
        status: isPrepaid ? "Awaiting payment verification" : "New",
        senderAccountName: isPrepaid ? senderAccountName : null,
        senderAccountNumber: isPrepaid ? senderAccountNumber : null,
        transactionId: isPrepaid ? transactionId : null,
        paymentProofUrl: isPrepaid ? paymentProofUrl : null,
        notes: (body.notes || "").trim() || null,
        items: {
          create: await Promise.all(
            verifiedItems.map(async (vi) => {
              const productExists = vi.productId
                ? await prisma.product.findUnique({
                    where: { id: vi.productId },
                    select: { id: true },
                  })
                : null;
              return {
                productId: productExists?.id ?? null,
                productName: vi.name,
                productImage: vi.image,
                price: vi.price,
                quantity: vi.quantity,
                selectedSize: vi.selectedSize ?? null,
                isCustomOrder: Boolean(vi.isCustomOrder),
                customDetailsJson: vi.customDetails || vi.selectedColor
                  ? JSON.stringify({ ...vi.customDetails, selectedColor: vi.selectedColor })
                  : null,
              };
            })
          ),
        },
      },
      include: { items: true },
    });

    if (userId && body.saveDetails) {
      await prisma.user.update({
        where: { id: userId },
        data: {
          name: customerName,
          phone: customerPhone,
          defaultCityId: city.id,
          defaultAddress: shippingAddress,
        },
      });
    }

    return NextResponse.json({ order: mapOrderToDTO(created) }, { status: 201 });
  } catch (err) {
    console.error("Order creation error:", err);
    return NextResponse.json(
      { error: "Failed to save your order. Please try again." },
      { status: 500 }
    );
  }
}
