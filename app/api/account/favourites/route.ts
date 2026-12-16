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

  let body: { productId?: unknown; productIds?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const values = Array.isArray(body.productIds)
    ? body.productIds
    : [body.productId];
  const productIds = Array.from(
    new Set(
      values.filter(
        (value): value is string =>
          typeof value === "string" && value.trim().length > 0 && value.length <= 100
      )
    )
  ).slice(0, 200);
  if (productIds.length === 0) {
    return NextResponse.json({ error: "Choose at least one product." }, { status: 400 });
  }

  const products = await prisma.product.findMany({
    where: { id: { in: productIds } },
    select: { id: true },
  });
  const availableIds = products.map((product) => product.id);
  if (!Array.isArray(body.productIds) && availableIds.length === 0) {
    return NextResponse.json(
      { error: "This product is unavailable." },
      { status: 400 }
    );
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

  let body: { productId?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }
  if (typeof body.productId !== "string" || !body.productId.trim()) {
    return NextResponse.json({ error: "Choose a product to remove." }, { status: 400 });
  }

  await prisma.favourite.deleteMany({
    where: { userId, productId: body.productId.trim() },
  });
  return NextResponse.json({ favouriteIds: await getFavouriteIds(userId) });
}
