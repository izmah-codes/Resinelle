import { NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";

export async function GET() {
  try {
    const session = await auth();
    if (!session?.user?.id) {
      return NextResponse.json({ user: null });
    }

    const user = await prisma.user.findUnique({
      where: { id: session.user.id },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        defaultCityId: true,
        defaultAddress: true,
      },
    });
    if (!user) {
      const response = NextResponse.json({ user: null });
      response.cookies.set("resinelle_customer_auth_session", "", {
        httpOnly: true,
        sameSite: "lax",
        path: "/",
        secure: process.env.NODE_ENV === "production",
        expires: new Date(0),
      });
      return response;
    }

    return NextResponse.json({
      user: { ...user, name: user.name ?? user.email.split("@")[0] },
    });
  } catch (err) {
    console.error("[profile]", err);
    return NextResponse.json(
      { error: "Unable to load your customer profile." },
      { status: 500 }
    );
  }
}
