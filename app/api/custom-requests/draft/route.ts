import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { customRequestDraftJson: true },
  });
  if (!user) {
    return NextResponse.json({ error: "Customer account not found." }, { status: 404 });
  }

  if (!user.customRequestDraftJson) return NextResponse.json({ draft: null });
  try {
    return NextResponse.json({ draft: JSON.parse(user.customRequestDraftJson) });
  } catch (error) {
    console.error("Could not parse saved custom request draft:", error);
    return NextResponse.json({ error: "Your saved design draft could not be read." }, { status: 500 });
  }
}

export async function PUT(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  let body: { draft?: unknown };
  try {
    body = (await request.json()) as { draft?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid draft data." }, { status: 400 });
  }

  if (!body.draft || typeof body.draft !== "object" || Array.isArray(body.draft)) {
    return NextResponse.json({ error: "Invalid draft data." }, { status: 400 });
  }
  const draftJson = JSON.stringify(body.draft);
  if (draftJson.length > 20000) {
    return NextResponse.json({ error: "This design draft is too large to save." }, { status: 413 });
  }

  const result = await prisma.user.updateMany({
    where: { id: session.user.id },
    data: { customRequestDraftJson: draftJson },
  });
  if (result.count !== 1) {
    return NextResponse.json({ error: "Customer account not found." }, { status: 404 });
  }
  return NextResponse.json({ saved: true });
}

export async function DELETE() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  await prisma.user.updateMany({
    where: { id: session.user.id },
    data: { customRequestDraftJson: null },
  });
  return NextResponse.json({ cleared: true });
}
