import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin-guard";
import { getStoreCategories } from "@/lib/catalog-repo";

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

  const categories = await getStoreCategories(true);
  return NextResponse.json({ categories });
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  try {
    const body = (await request.json()) as {
      name?: string;
      slug?: string;
      coverImage?: string | null;
    };

    const name = (body.name || "").trim();
    if (!name) {
      return NextResponse.json({ error: "Category name is required." }, { status: 400 });
    }

    const baseSlug = slugify(body.slug || name) || `category-${Date.now()}`;
    const existing = await prisma.category.findUnique({ where: { slug: baseSlug } });
    if (existing) {
      return NextResponse.json(
        { error: "A category with this slug already exists." },
        { status: 409 }
      );
    }

    const count = await prisma.category.count();
    const created = await prisma.category.create({
      data: {
        name,
        slug: baseSlug,
        sortOrder: count,
        coverImage: body.coverImage?.trim() || null,
        hidden: false,
      },
      include: {
        subcategories: true,
        _count: { select: { products: true } },
      },
    });

    return NextResponse.json(
      {
        category: {
          id: created.id,
          name: created.name,
          slug: created.slug,
          sortOrder: created.sortOrder,
          hidden: created.hidden,
          coverImage: created.coverImage,
          subcategories: [],
          productCount: 0,
        },
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json({ error: "Failed to create category." }, { status: 500 });
  }
}
