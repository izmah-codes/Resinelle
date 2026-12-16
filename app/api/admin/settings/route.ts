import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin-guard";
import { getStoreSettings } from "@/lib/catalog-repo";
import { toSafeNumber } from "@/lib/pricing";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  const [settings, shippingOptions, promoCodes] = await Promise.all([
    getStoreSettings(),
    prisma.shippingOption.findMany({ orderBy: { sortOrder: "asc" } }),
    prisma.promoCode.findMany({ orderBy: { code: "asc" } }),
  ]);

  return NextResponse.json({ settings, shippingOptions, promoCodes });
}

export async function PATCH(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  try {
    const body = (await request.json()) as {
      settings?: {
        storeName?: string;
        contactPhone?: string;
        contactEmail?: string;
        whatsappNumber?: string;
        easypaisaTitle?: string;
        easypaisaNumber?: string;
        jazzcashTitle?: string;
        jazzcashNumber?: string;
        bankName?: string;
        bankAccountTitle?: string;
        bankAccountNumber?: string;
        bankIban?: string;
        bankBranch?: string;
        freeShippingThreshold?: number;
      };
      addCity?: { city: string; fee: number; estimatedDays: string };
      updateCity?: { id: string; city?: string; fee?: number; estimatedDays?: string; isActive?: boolean };
      deleteCityId?: string;
      addPromo?: { code: string; discountPercent: number; minSpend: number; description: string };
      togglePromoId?: string;
      deletePromoId?: string;
    };

    if (body.settings) {
      const s = body.settings;
      await prisma.storeSettings.upsert({
        where: { id: "default" },
        update: {
          storeName: s.storeName?.trim(),
          contactPhone: s.contactPhone?.trim(),
          contactEmail: s.contactEmail?.trim(),
          whatsappNumber: s.whatsappNumber?.trim(),
          easypaisaTitle: s.easypaisaTitle?.trim(),
          easypaisaNumber: s.easypaisaNumber?.trim(),
          jazzcashTitle: s.jazzcashTitle?.trim(),
          jazzcashNumber: s.jazzcashNumber?.trim(),
          bankName: s.bankName?.trim(),
          bankAccountTitle: s.bankAccountTitle?.trim(),
          bankAccountNumber: s.bankAccountNumber?.trim(),
          bankIban: s.bankIban?.trim(),
          bankBranch: s.bankBranch?.trim(),
          freeShippingThreshold:
            s.freeShippingThreshold !== undefined
              ? Math.max(0, Math.round(toSafeNumber(s.freeShippingThreshold, 4000)))
              : undefined,
        },
        create: { id: "default" },
      });
    }

    if (body.addCity) {
      const city = body.addCity.city.trim();
      const id =
        city
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-+|-+$/g, "") || `city-${Date.now()}`;
      const count = await prisma.shippingOption.count();
      await prisma.shippingOption.upsert({
        where: { id },
        update: {
          city,
          fee: Math.max(0, Math.round(toSafeNumber(body.addCity.fee, 0))),
          estimatedDays: body.addCity.estimatedDays.trim() || "2-4 business days",
          isActive: true,
        },
        create: {
          id,
          city,
          fee: Math.max(0, Math.round(toSafeNumber(body.addCity.fee, 0))),
          estimatedDays: body.addCity.estimatedDays.trim() || "2-4 business days",
          sortOrder: count,
          isActive: true,
        },
      });
    }

    if (body.updateCity) {
      const c = body.updateCity;
      await prisma.shippingOption.update({
        where: { id: c.id },
        data: {
          city: c.city?.trim(),
          fee:
            c.fee !== undefined ? Math.max(0, Math.round(toSafeNumber(c.fee, 0))) : undefined,
          estimatedDays: c.estimatedDays?.trim(),
          isActive: c.isActive,
        },
      });
    }

    if (body.deleteCityId) {
      await prisma.shippingOption.delete({ where: { id: body.deleteCityId } });
    }

    if (body.addPromo) {
      const code = body.addPromo.code.trim().toUpperCase();
      await prisma.promoCode.upsert({
        where: { code },
        update: {
          discountPercent: Math.max(
            1,
            Math.min(90, Math.round(toSafeNumber(body.addPromo.discountPercent, 10)))
          ),
          minSpend: Math.max(0, Math.round(toSafeNumber(body.addPromo.minSpend, 0))),
          description: body.addPromo.description.trim() || `${code} discount`,
          isActive: true,
        },
        create: {
          code,
          discountPercent: Math.max(
            1,
            Math.min(90, Math.round(toSafeNumber(body.addPromo.discountPercent, 10)))
          ),
          minSpend: Math.max(0, Math.round(toSafeNumber(body.addPromo.minSpend, 0))),
          description: body.addPromo.description.trim() || `${code} discount`,
          isActive: true,
        },
      });
    }

    if (body.togglePromoId) {
      const promo = await prisma.promoCode.findUnique({ where: { id: body.togglePromoId } });
      if (promo) {
        await prisma.promoCode.update({
          where: { id: promo.id },
          data: { isActive: !promo.isActive },
        });
      }
    }

    if (body.deletePromoId) {
      await prisma.promoCode.delete({ where: { id: body.deletePromoId } });
    }

    const [settings, shippingOptions, promoCodes] = await Promise.all([
      getStoreSettings(),
      prisma.shippingOption.findMany({ orderBy: { sortOrder: "asc" } }),
      prisma.promoCode.findMany({ orderBy: { code: "asc" } }),
    ]);

    return NextResponse.json({ settings, shippingOptions, promoCodes });
  } catch (err) {
    console.error("Admin settings error:", err);
    return NextResponse.json({ error: "Failed to save settings." }, { status: 500 });
  }
}
