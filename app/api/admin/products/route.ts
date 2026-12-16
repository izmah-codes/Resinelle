import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin-guard";
import { mapPrismaProductToDTO } from "@/lib/catalog-repo";
import { toSafeNumber } from "@/lib/pricing";

export const dynamic = "force-dynamic";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  const rows = await prisma.product.findMany({
    include: {
      category: true,
      subcategory: true,
      images: { orderBy: { sortOrder: "asc" } },
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({ products: rows.map(mapPrismaProductToDTO) });
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  try {
    const body = (await request.json()) as {
      name?: string;
      tagline?: string;
      description?: string;
      price?: number;
      originalPrice?: number | null;
      categoryId?: string;
      subcategoryId?: string | null;
      stockStatus?: string;
      stockQuantity?: number;
      leadTime?: string;
      tags?: string[];
      isBestseller?: boolean;
      isNewArrival?: boolean;
      isFeatured?: boolean;
      isCustomizable?: boolean;
      isPublished?: boolean;
      colorHex?: string;
      colorName?: string;
      availableColors?: string[];
      occasion?: string;
      images?: { url: string; alt: string; isMain?: boolean }[];
    };

    const name = (body.name || "").trim();
    const categoryId = (body.categoryId || "").trim();
    const price = Math.round(toSafeNumber(body.price, 0));
    const images = Array.isArray(body.images)
      ? body.images.filter((i) => i && typeof i.url === "string" && i.url.trim())
      : [];

    if (!name) {
      return NextResponse.json({ error: "Product title is required." }, { status: 400 });
    }
    if (!categoryId) {
      return NextResponse.json({ error: "Please select a category." }, { status: 400 });
    }
    if (price <= 0) {
      return NextResponse.json({ error: "Price must be greater than zero." }, { status: 400 });
    }
    if (images.length === 0) {
      return NextResponse.json(
        { error: "At least one product image is required." },
        { status: 400 }
      );
    }

    const category = await prisma.category.findUnique({ where: { id: categoryId } });
    if (!category) {
      return NextResponse.json({ error: "Selected category not found." }, { status: 400 });
    }

    const baseSlug = slugify(name) || "resin-piece";
    const existingSlug = await prisma.product.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-4)}` : baseSlug;

    const mainIndex = Math.max(
      0,
      images.findIndex((i) => i.isMain)
    );

    const created = await prisma.product.create({
      data: {
        name,
        slug,
        tagline: (body.tagline || "").trim() || "Handcrafted resin art piece",
        description: (body.description || "").trim() || "Hand-poured botanical resin creation.",
        price,
        originalPrice:
          body.originalPrice && toSafeNumber(body.originalPrice, 0) > price
            ? Math.round(toSafeNumber(body.originalPrice, 0))
            : null,
        categoryId: category.id,
        subcategoryId: body.subcategoryId || null,
        tagsJson: JSON.stringify(Array.isArray(body.tags) ? body.tags : []),
        stockStatus: body.stockStatus || "In Stock",
        stockQuantity: Math.max(0, Math.round(toSafeNumber(body.stockQuantity, 10))),
        leadTime: body.leadTime || "Dispatches in 24 hours",
        colorHex: body.colorHex || "#1d4b47",
        colorName: body.colorName || "Emerald & Jade",
        availableColorsJson: JSON.stringify(
          Array.isArray(body.availableColors) ? body.availableColors : []
        ),
        occasion: body.occasion || "Birthdays",
        isBestseller: Boolean(body.isBestseller),
        isNewArrival: Boolean(body.isNewArrival),
        isFeatured: Boolean(body.isFeatured),
        isCustomizable: Boolean(body.isCustomizable),
        isPublished: body.isPublished !== false,
        images: {
          create: images.map((img, idx) => ({
            url: img.url.trim(),
            alt: (img.alt || name).trim(),
            sortOrder: idx,
            isMain: idx === mainIndex,
          })),
        },
      },
      include: {
        category: true,
        subcategory: true,
        images: { orderBy: { sortOrder: "asc" } },
      },
    });

    return NextResponse.json({ product: mapPrismaProductToDTO(created) }, { status: 201 });
  } catch (err) {
    console.error("Create product error:", err);
    return NextResponse.json({ error: "Failed to create product." }, { status: 500 });
  }
}
