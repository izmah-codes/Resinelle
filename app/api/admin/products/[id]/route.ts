import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin-guard";
import { mapPrismaProductToDTO } from "@/lib/catalog-repo";
import { toSafeNumber } from "@/lib/pricing";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  const { id } = await params;

  try {
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    const body = (await request.json()) as {
      action?: "duplicate";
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

    if (body.action === "duplicate") {
      const fullExisting = await prisma.product.findUnique({
        where: { id },
        include: { images: { orderBy: { sortOrder: "asc" } } },
      });
      if (!fullExisting) {
        return NextResponse.json({ error: "Product not found." }, { status: 404 });
      }
      const copy = await prisma.product.create({
        data: {
          name: `${fullExisting.name} (Copy)`,
          slug: `${fullExisting.slug}-copy-${Date.now().toString().slice(-4)}`,
          tagline: fullExisting.tagline,
          description: fullExisting.description,
          artisanStory: fullExisting.artisanStory,
          careInstructionsJson: fullExisting.careInstructionsJson,
          price: fullExisting.price,
          originalPrice: fullExisting.originalPrice,
          categoryId: fullExisting.categoryId,
          subcategoryId: fullExisting.subcategoryId,
          tagsJson: fullExisting.tagsJson,
          stockStatus: fullExisting.stockStatus,
          stockQuantity: fullExisting.stockQuantity,
          leadTime: fullExisting.leadTime,
          colorHex: fullExisting.colorHex,
          colorName: fullExisting.colorName,
          availableColorsJson: fullExisting.availableColorsJson,
          occasion: fullExisting.occasion,
          isBestseller: false,
          isNewArrival: fullExisting.isNewArrival,
          isFeatured: false,
          isCustomizable: fullExisting.isCustomizable,
          isPublished: false,
          specsJson: fullExisting.specsJson,
          sizeOptionsJson: fullExisting.sizeOptionsJson,
          images: {
            create: fullExisting.images.map((img, idx) => ({
              url: img.url,
              alt: img.alt,
              sortOrder: idx,
              isMain: img.isMain,
            })),
          },
        },
        include: {
          category: true,
          subcategory: true,
          images: { orderBy: { sortOrder: "asc" } },
        },
      });
      return NextResponse.json({ product: mapPrismaProductToDTO(copy) });
    }

    const nextPrice =
      body.price !== undefined ? Math.round(toSafeNumber(body.price, existing.price)) : existing.price;

    if (nextPrice <= 0) {
      return NextResponse.json({ error: "Price must be greater than zero." }, { status: 400 });
    }

    if (body.images !== undefined) {
      const validImgs = body.images.filter((i) => i && typeof i.url === "string" && i.url.trim());
      if (validImgs.length === 0) {
        return NextResponse.json(
          { error: "At least one product image is required." },
          { status: 400 }
        );
      }
      const mainIdx = Math.max(
        0,
        validImgs.findIndex((i) => i.isMain)
      );
      await prisma.productImage.deleteMany({ where: { productId: id } });
      await prisma.productImage.createMany({
        data: validImgs.map((img, idx) => ({
          productId: id,
          url: img.url.trim(),
          alt: (img.alt || body.name || existing.name).trim(),
          sortOrder: idx,
          isMain: idx === mainIdx,
        })),
      });
    }

    const updated = await prisma.product.update({
      where: { id },
      data: {
        name: body.name !== undefined ? body.name.trim() : undefined,
        tagline: body.tagline !== undefined ? body.tagline.trim() : undefined,
        description: body.description !== undefined ? body.description.trim() : undefined,
        price: nextPrice,
        originalPrice:
          body.originalPrice === null
            ? null
            : body.originalPrice !== undefined
            ? Math.round(toSafeNumber(body.originalPrice, 0)) || null
            : undefined,
        categoryId: body.categoryId !== undefined ? body.categoryId : undefined,
        subcategoryId: body.subcategoryId !== undefined ? body.subcategoryId : undefined,
        tagsJson: body.tags !== undefined ? JSON.stringify(body.tags) : undefined,
        stockStatus: body.stockStatus !== undefined ? body.stockStatus : undefined,
        stockQuantity:
          body.stockQuantity !== undefined
            ? Math.max(0, Math.round(toSafeNumber(body.stockQuantity, 0)))
            : undefined,
        leadTime: body.leadTime !== undefined ? body.leadTime : undefined,
        colorHex: body.colorHex !== undefined ? body.colorHex : undefined,
        colorName: body.colorName !== undefined ? body.colorName : undefined,
        availableColorsJson:
          body.availableColors !== undefined
            ? JSON.stringify(body.availableColors)
            : undefined,
        occasion: body.occasion !== undefined ? body.occasion : undefined,
        isBestseller: body.isBestseller !== undefined ? Boolean(body.isBestseller) : undefined,
        isNewArrival: body.isNewArrival !== undefined ? Boolean(body.isNewArrival) : undefined,
        isFeatured: body.isFeatured !== undefined ? Boolean(body.isFeatured) : undefined,
        isCustomizable:
          body.isCustomizable !== undefined ? Boolean(body.isCustomizable) : undefined,
        isPublished: body.isPublished !== undefined ? Boolean(body.isPublished) : undefined,
      },
      include: {
        category: true,
        subcategory: true,
        images: { orderBy: { sortOrder: "asc" } },
      },
    });

    return NextResponse.json({ product: mapPrismaProductToDTO(updated) });
  } catch (err) {
    console.error("Update product error:", err);
    return NextResponse.json({ error: "Failed to update product." }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  try {
    await prisma.product.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete product." }, { status: 404 });
  }
}
