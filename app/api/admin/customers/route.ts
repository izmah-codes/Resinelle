import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  const [users, orders] = await Promise.all([
    prisma.user.findMany({
      include: {
        orders: {
          where: { status: { not: "Cancelled" } },
          select: { total: true, shippingCityName: true },
        },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.order.findMany({
      where: { status: { not: "Cancelled" } },
      orderBy: { createdAt: "desc" },
    }),
  ]);

  // Aggregate by phone/email for guest + registered customers
  const summaryMap = new Map<
    string,
    {
      id: string;
      name: string;
      email: string | null;
      phone: string | null;
      city: string;
      ordersCount: number;
      lifetimeValue: number;
      isRegistered: boolean;
    }
  >();

  for (const u of users) {
    const key = u.email.toLowerCase();
    const totalSpent = u.orders.reduce((sum, o) => sum + o.total, 0);
    summaryMap.set(key, {
      id: u.id,
      name: u.name ?? u.email.split("@")[0],
      email: u.email,
      phone: u.phone,
      city: u.orders[0]?.shippingCityName || u.defaultCityId || "—",
      ordersCount: u.orders.length,
      lifetimeValue: totalSpent,
      isRegistered: true,
    });
  }

  for (const o of orders) {
    if (o.userId) continue;
    const key = (o.customerEmail || o.customerPhone).toLowerCase();
    const existing = summaryMap.get(key);
    if (existing) {
      existing.ordersCount += 1;
      existing.lifetimeValue += o.total;
    } else {
      summaryMap.set(key, {
        id: `guest-${o.id}`,
        name: o.customerName,
        email: o.customerEmail,
        phone: o.customerPhone,
        city: o.shippingCityName,
        ordersCount: 1,
        lifetimeValue: o.total,
        isRegistered: false,
      });
    }
  }

  return NextResponse.json({
    customers: Array.from(summaryMap.values()),
  });
}
