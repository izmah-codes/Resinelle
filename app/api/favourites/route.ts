import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

async function getUserId() {
  const session = await auth();
  return session?.user?.id ?? null;
}

async function getFavouriteIds(userId: string) {
  const favourites = await prisma.favourite.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { productId: true },
  });
  return favourites.map((favourite) => favourite.productId);
}

function parseProductIds(body: Record<string, unknown>) {
  const values = Array.isArray(body.productIds) ? body.productIds : [body.productId];
  if (
    values.length < 1 ||
    values.length > 200 ||
    values.some((value) => typeof value !== "string")
  ) {
    return null;
  }
  const productIds = values.filter((value): value is string => typeof value === "string");
  if (productIds.some((value) => value.trim().length === 0 || value.trim().length > 100)) {
    return null;
  }
  return Array.from(new Set(productIds.map((value) => value.trim())));
}

async function readBody(request: NextRequest) {
  try {
    const body: unknown = await request.json();
    return body && typeof body === "object" && !Array.isArray(body)
      ? (body as Record<string, unknown>)
      : null;
  } catch {
    return null;
  }
}

export async function GET() {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  return NextResponse.json({ favouriteIds: await getFavouriteIds(userId) });
}

export async function POST(request: NextRequest) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  const body = await readBody(request);
  const productIds = body ? parseProductIds(body) : null;
  if (!productIds) {
    return NextResponse.json({ error: "Provide valid product IDs." }, { status: 400 });
  }

  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true },
  });
  const availableIds = products.map((product) => product.id);
  if (!Array.isArray(body?.productIds) && availableIds.length === 0) {
    return NextResponse.json({ error: "One or more products are unavailable." }, { status: 400 });
  }

  if (availableIds.length > 0) {
    await prisma.$transaction(
      availableIds.map((productId) =>
      prisma.favourite.upsert({
        where: { userId_productId: { userId, productId } },
        update: {},
        create: { userId, productId },
      })
      )
    );
  }
  return NextResponse.json({ favouriteIds: await getFavouriteIds(userId) });
}

export async function DELETE(request: NextRequest) {
  const userId = await getUserId();
  if (!userId) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }
  const body = await readBody(request);
  const productIds = body ? parseProductIds(body) : null;
  if (!productIds) {
    return NextResponse.json({ error: "Provide valid product IDs to remove." }, { status: 400 });
  }

  await prisma.favourite.deleteMany({ where: { userId, productId: { in: productIds } } });
  return NextResponse.json({ favouriteIds: await getFavouriteIds(userId) });
}
