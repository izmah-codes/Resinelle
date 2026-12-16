import { createHash, randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";
import { prisma } from "@/lib/db";

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const genericMessage = "If an account exists for that email, reset instructions have been sent.";

function resetMailer() {
  const host = process.env.SMTP_HOST;
  const port = Number(process.env.SMTP_PORT || 587);
  if (!host || !Number.isInteger(port) || port < 1 || port > 65535) return null;

  const user = process.env.SMTP_USER;
  const password = process.env.SMTP_PASSWORD;
  return nodemailer.createTransport({
    host,
    port,
    secure: process.env.SMTP_SECURE === "true",
    ...(user ? { auth: { user, pass: password ?? "" } } : {}),
  });
}

export async function POST(request: NextRequest) {
  let body: { email?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const email = typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  if (!emailPattern.test(email)) {
    return NextResponse.json({ error: "Enter a valid email address." }, { status: 400 });
  }

  const mailer = resetMailer();
  if (!mailer || !process.env.EMAIL_FROM) {
    return NextResponse.json(
      { error: "Password recovery is not configured. Please contact the store." },
      { status: 503 }
    );
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return NextResponse.json({ message: genericMessage });
  }

  const token = randomBytes(32).toString("base64url");
  const tokenHash = createHash("sha256").update(token).digest("hex");
  const expires = new Date(Date.now() + 60 * 60 * 1000);
  await prisma.user.update({
    where: { id: user.id },
    data: { resetToken: tokenHash, resetTokenExpiry: expires },
  });

  const baseUrl = process.env.AUTH_URL || process.env.NEXT_PUBLIC_APP_URL;
  if (!baseUrl) {
    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken: null, resetTokenExpiry: null },
    });
    return NextResponse.json(
      { error: "Password recovery is not configured. Please contact the store." },
      { status: 503 }
    );
  }

  const resetUrl = new URL("/account/reset-password", baseUrl);
  resetUrl.searchParams.set("token", token);
  try {
    await mailer.sendMail({
      from: process.env.EMAIL_FROM,
      to: user.email,
      subject: "Reset your Resinelle password",
      text: `Use this link within one hour to reset your password: ${resetUrl.toString()}`,
      html: `<p>Use this link within one hour to reset your password:</p><p><a href="${resetUrl.toString()}">Reset password</a></p>`,
    });
  } catch (error) {
    console.error("Password reset email could not be sent:", error);
    await prisma.user.update({
      where: { id: user.id },
      data: { resetToken: null, resetTokenExpiry: null },
    });
    return NextResponse.json(
      { error: "Could not send reset instructions. Please try again later." },
      { status: 503 }
    );
  }

  return NextResponse.json({ message: genericMessage });
}
