import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin-guard";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  const { id } = await params;

  try {
    const body = (await request.json()) as {
      name?: string;
      hidden?: boolean;
      sortOrder?: number;
      coverImage?: string | null;
      moveDirection?: "up" | "down";
    };

    if (body.moveDirection) {
      const all = await prisma.category.findMany({ orderBy: { sortOrder: "asc" } });
      const idx = all.findIndex((c) => c.id === id);
      if (idx === -1) {
        return NextResponse.json({ error: "Category not found." }, { status: 404 });
      }
      const swapIdx = body.moveDirection === "up" ? idx - 1 : idx + 1;
      if (swapIdx >= 0 && swapIdx < all.length) {
        const a = all[idx];
        const b = all[swapIdx];
        await prisma.$transaction([
          prisma.category.update({ where: { id: a.id }, data: { sortOrder: b.sortOrder } }),
          prisma.category.update({ where: { id: b.id }, data: { sortOrder: a.sortOrder } }),
        ]);
      }
      return NextResponse.json({ ok: true });
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: body.name !== undefined ? body.name.trim() : undefined,
        hidden: body.hidden !== undefined ? Boolean(body.hidden) : undefined,
        sortOrder: body.sortOrder !== undefined ? body.sortOrder : undefined,
        coverImage: body.coverImage !== undefined ? body.coverImage : undefined,
      },
      include: {
        subcategories: { orderBy: { sortOrder: "asc" } },
        _count: { select: { products: true } },
      },
    });

    return NextResponse.json({
      category: {
        id: updated.id,
        name: updated.name,
        slug: updated.slug,
        sortOrder: updated.sortOrder,
        hidden: updated.hidden,
        coverImage: updated.coverImage,
        subcategories: updated.subcategories,
        productCount: updated._count.products,
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to update category." }, { status: 500 });
  }
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  const { id } = await params;
  const reassignTo = request.nextUrl.searchParams.get("reassignTo");

  try {
    const productCount = await prisma.product.count({ where: { categoryId: id } });
    if (productCount > 0) {
      if (!reassignTo || reassignTo === id) {
        return NextResponse.json(
          {
            error: `Cannot delete: ${productCount} product(s) use this category. Move them to another category first.`,
            productCount,
          },
          { status: 409 }
        );
      }

      const target = await prisma.category.findUnique({ where: { id: reassignTo } });
      if (!target) {
        return NextResponse.json({ error: "Target category not found." }, { status: 400 });
      }

      await prisma.product.updateMany({
        where: { categoryId: id },
        data: { categoryId: target.id, subcategoryId: null },
      });
    }

    await prisma.category.delete({ where: { id } });
    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json({ error: "Failed to delete category." }, { status: 500 });
  }
}
