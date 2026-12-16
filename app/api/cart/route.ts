import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

type CartOptions = {
  selectedSize?: string;
  selectedColor?: string;
  customDetails?: Record<string, unknown>;
};

type CartInput = CartOptions & {
  productId: string;
  quantity: number;
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function normalizeOptions(value: unknown): CartOptions | null {
  if (value !== undefined && !isRecord(value)) return null;
  const input = (value ?? {}) as Record<string, unknown>;
  const selectedSize = input.selectedSize;
  const selectedColor = input.selectedColor;
  const customDetails = input.customDetails;
  if (
    (selectedSize !== undefined && (typeof selectedSize !== "string" || selectedSize.length > 100)) ||
    (selectedColor !== undefined && (typeof selectedColor !== "string" || selectedColor.length > 100)) ||
    (customDetails !== undefined && !isRecord(customDetails))
  ) {
    return null;
  }
  return {
    ...(typeof selectedSize === "string" ? { selectedSize } : {}),
    ...(typeof selectedColor === "string" ? { selectedColor } : {}),
    ...(isRecord(customDetails) ? { customDetails } : {}),
  };
}

function optionsKey(options: CartOptions) {
  return JSON.stringify({
    selectedSize: options.selectedSize ?? null,
    selectedColor: options.selectedColor ?? null,
    customDetails: options.customDetails ?? null,
  });
}

function parseInput(value: unknown): CartInput | null {
  if (!isRecord(value)) return null;
  const productId = value.productId;
  const quantity = value.quantity;
  const options = normalizeOptions(value);
  if (
    typeof productId !== "string" ||
    productId.trim().length < 1 ||
    productId.trim().length > 100 ||
    typeof quantity !== "number" ||
    !Number.isInteger(quantity) ||
    quantity < 1 ||
    quantity > 20 ||
    !options
  ) {
    return null;
  }
  return { productId: productId.trim(), quantity, ...options };
}

async function readBody(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    return isRecord(body) ? body : null;
  } catch {
    return null;
  }
}

async function getUserId() {
  const session = await auth();
  return session?.user?.id ?? null;
}

async function getCartItems(userId: string) {
  const rows = await prisma.cartItem.findMany({
    where: { userId },
    include: {
      product: {
        include: { images: { orderBy: [{ isMain: "desc" }, { sortOrder: "asc" }] } },
      },
    },
    orderBy: { createdAt: "asc" },
  });

  return rows.map((row) => {
    const storedOptions: unknown = JSON.parse(row.optionsJson);
    const options = normalizeOptions(storedOptions) ?? {};
    let price = row.product.price;
    if (options.selectedSize) {
      try {
        const sizes: unknown = JSON.parse(row.product.sizeOptionsJson);
        if (Array.isArray(sizes)) {
          const size = sizes.find(
            (entry): entry is { name: string; priceDelta: number } =>
              isRecord(entry) &&
              typeof entry.name === "string" &&
              typeof entry.priceDelta === "number" &&
              entry.name === options.selectedSize
          );
          if (size) price += size.priceDelta;
        }
      } catch {
        // A malformed optional size configuration should not hide a valid cart entry.
      }
    }
    return {
      cartId: `${row.productId}:${row.optionsKey}`,
      productId: row.productId,
      name: row.product.name,
      price,
      image: row.product.images[0]?.url ?? "/trays/image.png",
      quantity: row.quantity,
      ...options,
      isCustomOrder: Boolean(options.customDetails),
    };
  });
}

async function saveCartItems(userId: string, inputs: CartInput[]) {
  const productIds = Array.from(new Set(inputs.map((item) => item.productId)));
  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true },
  });
  if (products.length !== productIds.length) {
    return false;
  }

  await prisma.$transaction(async (transaction) => {
    for (const item of inputs) {
      const options: CartOptions = {
        ...(item.selectedSize ? { selectedSize: item.selectedSize } : {}),
        ...(item.selectedColor ? { selectedColor: item.selectedColor } : {}),
        ...(item.customDetails ? { customDetails: item.customDetails } : {}),
      };
      const key = optionsKey(options);
      const where = {
        userId_productId_optionsKey: {
          userId,
          productId: item.productId,
          optionsKey: key,
        },
      };
      const existing = await transaction.cartItem.findUnique({ where });
      if (existing) {
        await transaction.cartItem.update({
          where: { id: existing.id },
          data: { quantity: Math.min(20, existing.quantity + item.quantity), optionsJson: key },
        });
      } else {
        await transaction.cartItem.create({
          data: {
            userId,
            productId: item.productId,
            quantity: item.quantity,
            optionsKey: key,
            optionsJson: key,
          },
        });
      }
    }
  });
  return true;
}

function getOptionsFromBody(body: Record<string, unknown>) {
  return normalizeOptions(body);
}

export async function GET() {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  return NextResponse.json({ items: await getCartItems(userId) });
}

export async function POST(request: NextRequest) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  const body = await readBody(request);
  if (!body) {
    return NextResponse.json({ error: "Invalid cart request." }, { status: 400 });
  }
  const rawItems = Array.isArray(body.items) ? body.items : [body];
  if (rawItems.length < 1 || rawItems.length > 200) {
    return NextResponse.json({ error: "Provide between 1 and 200 cart items." }, { status: 400 });
  }
  const parsedInputs = rawItems.map(parseInput);
  if (parsedInputs.some((item) => item === null)) {
    return NextResponse.json(
      { error: "Each cart item needs a product ID and a quantity from 1 to 20." },
      { status: 400 }
    );
  }
  const inputs = parsedInputs.filter((item): item is CartInput => item !== null);
  const saved = await saveCartItems(userId, inputs);
  if (!saved) {
    return NextResponse.json({ error: "One or more products are unavailable." }, { status: 400 });
  }
  return NextResponse.json({ items: await getCartItems(userId) });
}

export async function PATCH(request: NextRequest) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  const body = await readBody(request);
  if (!body) {
    return NextResponse.json(
      { error: "A product ID and quantity from 1 to 20 are required." },
      { status: 400 }
    );
  }
  const input = parseInput(body);
  if (!input) {
    return NextResponse.json(
      { error: "A product ID and quantity from 1 to 20 are required." },
      { status: 400 }
    );
  }
  const options = getOptionsFromBody(body);
  if (!options) {
    return NextResponse.json({ error: "Invalid cart options." }, { status: 400 });
  }
  const key = optionsKey(options);
  const existing = await prisma.cartItem.findUnique({
    where: {
      userId_productId_optionsKey: {
        userId,
        productId: input.productId,
        optionsKey: key,
      },
    },
  });
  if (!existing) {
    return NextResponse.json({ error: "Cart item not found." }, { status: 404 });
  }
  await prisma.cartItem.update({
    where: { id: existing.id },
    data: { quantity: input.quantity },
  });
  return NextResponse.json({ items: await getCartItems(userId) });
}

export async function DELETE(request: NextRequest) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  if (!request.headers.has("content-type")) {
    await prisma.cartItem.deleteMany({ where: { userId } });
    return NextResponse.json({ items: [] });
  }
  const body = await readBody(request);
  if (!body) {
    return NextResponse.json({ error: "Invalid cart request." }, { status: 400 });
  }
  const productId = body.productId;
  const options = getOptionsFromBody(body);
  if (
    typeof productId !== "string" ||
    productId.trim().length < 1 ||
    productId.trim().length > 100 ||
    !options
  ) {
    return NextResponse.json({ error: "Provide a valid cart item to remove." }, { status: 400 });
  }
  await prisma.cartItem.deleteMany({
    where: { userId, productId: productId.trim(), optionsKey: optionsKey(options) },
  });
  return NextResponse.json({ items: await getCartItems(userId) });
}
