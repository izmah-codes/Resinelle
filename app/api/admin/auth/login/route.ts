import { NextRequest, NextResponse } from "next/server";
import bcrypt from "bcryptjs";
import { prisma } from "@/lib/db";
import { ADMIN_COOKIE_NAME, signAdminToken } from "@/lib/auth";
import { verifySameOrigin } from "@/lib/admin-guard";

const MAX_ATTEMPTS = 5;
const LOCKOUT_MS = 15 * 60 * 1000;

// In-memory IP bucket for non-existent emails or rapid guessing
const ipFailures = new Map<string, { count: number; lockedUntil: number }>();

function getClientIp(request: NextRequest): string {
  return (
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "local"
  );
}

export async function POST(request: NextRequest) {
  if (!verifySameOrigin(request)) {
    return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
  }

  const ip = getClientIp(request);
  const ipState = ipFailures.get(ip);
  const now = Date.now();
  if (ipState && ipState.lockedUntil > now) {
    return NextResponse.json(
      { error: "Too many failed login attempts. Please try again in 15 minutes." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json()) as {
      email?: string;
      password?: string;
      rememberMe?: boolean;
    };

    const email = (body.email || "").trim().toLowerCase();
    const password = body.password || "";
    const rememberMe = Boolean(body.rememberMe);

    if (!email || !password) {
      return NextResponse.json(
        { error: "Incorrect email or password." },
        { status: 401 }
      );
    }

    const admin = await prisma.adminUser.findUnique({ where: { email } });

    if (admin?.lockedUntil && admin.lockedUntil.getTime() > now) {
      return NextResponse.json(
        { error: "Account temporarily locked due to too many failed attempts. Try again later." },
        { status: 429 }
      );
    }

    let validPassword = false;
    if (admin) {
      validPassword = await bcrypt.compare(password, admin.passwordHash);
    } else if (
      process.env.ADMIN_EMAIL &&
      process.env.ADMIN_PASSWORD_HASH &&
      email === process.env.ADMIN_EMAIL.trim().toLowerCase()
    ) {
      validPassword = await bcrypt.compare(password, process.env.ADMIN_PASSWORD_HASH);
    }

    if (!validPassword) {
      const nextIpCount = (ipState?.count || 0) + 1;
      ipFailures.set(ip, {
        count: nextIpCount,
        lockedUntil: nextIpCount >= MAX_ATTEMPTS ? now + LOCKOUT_MS : 0,
      });

      if (admin) {
        const nextAttempts = admin.failedAttempts + 1;
        await prisma.adminUser.update({
          where: { id: admin.id },
          data: {
            failedAttempts: nextAttempts,
            lockedUntil:
              nextAttempts >= MAX_ATTEMPTS ? new Date(now + LOCKOUT_MS) : null,
          },
        });
      }

      if (
        nextIpCount >= MAX_ATTEMPTS ||
        (admin && admin.failedAttempts + 1 >= MAX_ATTEMPTS)
      ) {
        return NextResponse.json(
          { error: "Too many failed attempts. Account locked for 15 minutes." },
          { status: 429 }
        );
      }

      return NextResponse.json(
        { error: "Incorrect email or password." },
        { status: 401 }
      );
    }

    // Success: reset failure counters
    ipFailures.delete(ip);
    if (admin) {
      await prisma.adminUser.update({
        where: { id: admin.id },
        data: { failedAttempts: 0, lockedUntil: null },
      });
    }

    const token = await signAdminToken(
      {
        sub: admin?.id || "env-admin",
        email,
        name: admin?.name || process.env.ADMIN_NAME || "Studio Admin",
      },
      rememberMe
    );

    const response = NextResponse.json({
      ok: true,
      admin: {
        email,
        name: admin?.name || process.env.ADMIN_NAME || "Studio Admin",
      },
    });

    response.cookies.set(ADMIN_COOKIE_NAME, token, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: rememberMe ? 30 * 24 * 60 * 60 : 8 * 60 * 60,
    });

    return response;
  } catch (err) {
    console.error("Admin login error:", err);
    return NextResponse.json(
      { error: "Unable to process login." },
      { status: 500 }
    );
  }
}
