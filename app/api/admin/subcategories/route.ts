import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin-guard";

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  try {
    const body = (await request.json()) as {
      name?: string;
      categoryId?: string;
    };
    const name = (body.name || "").trim();
    const categoryId = (body.categoryId || "").trim();

    if (!name || !categoryId) {
      return NextResponse.json(
        { error: "Subcategory name and parent category are required." },
        { status: 400 }
      );
    }

    const slug = slugify(name) || `sub-${Date.now()}`;
    const count = await prisma.subcategory.count({ where: { categoryId } });

    const sub = await prisma.subcategory.upsert({
      where: { categoryId_slug: { categoryId, slug } },
      update: { name },
      create: {
        name,
        slug,
        categoryId,
        sortOrder: count,
      },
    });

    return NextResponse.json({ subcategory: sub }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to add subcategory." }, { status: 500 });
  }
}
