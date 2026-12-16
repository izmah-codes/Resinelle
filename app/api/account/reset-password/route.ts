import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";

export async function POST(request: NextRequest) {
  let body: { token?: unknown; password?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const token = typeof body.token === "string" ? body.token : "";
  const password = typeof body.password === "string" ? body.password : "";
  if (!token || token.length > 200) {
    return NextResponse.json({ error: "This reset link is invalid or expired." }, { status: 400 });
  }
  if (password.length < 8 || password.length > 128) {
    return NextResponse.json(
      { error: "Use a password between 8 and 128 characters." },
      { status: 400 }
    );
  }

  const resetToken = createHash("sha256").update(token).digest("hex");
  const now = new Date();
  const user = await prisma.user.findFirst({
    where: { resetToken, resetTokenExpiry: { gt: now } },
    select: { id: true },
  });
  if (!user) {
    return NextResponse.json({ error: "This reset link is invalid or expired." }, { status: 400 });
  }

  const passwordHash = await bcrypt.hash(password, 12);
  const result = await prisma.user.updateMany({
    where: { id: user.id, resetToken, resetTokenExpiry: { gt: now } },
    data: { passwordHash, resetToken: null, resetTokenExpiry: null },
  });
  if (result.count !== 1) {
    return NextResponse.json({ error: "This reset link is invalid or expired." }, { status: 400 });
  }

  return NextResponse.json({ message: "Your password has been reset. You can now sign in." });
}
