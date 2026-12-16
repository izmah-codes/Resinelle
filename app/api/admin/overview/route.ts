import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin-guard";
import { getStoreSettings } from "@/lib/catalog-repo";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  const pakistanDate = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Karachi",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date());
  const [year, month, day] = pakistanDate.split("-").map(Number);
  const startOfToday = new Date(Date.UTC(year, month - 1, day) - 5 * 60 * 60 * 1000);
  const startOfTomorrow = new Date(startOfToday.getTime() + 24 * 60 * 60 * 1000);

  const [
    ordersToday,
    allOrders,
    awaitingVerificationCount,
    lowStockCount,
    lowStockProducts,
    pendingCustomRequests,
    settings,
  ] = await Promise.all([
    prisma.order.count({
      where: { createdAt: { gte: startOfToday, lt: startOfTomorrow } },
    }),
    prisma.order.findMany({
      orderBy: { createdAt: "desc" },
      include: { items: true },
      take: 8,
    }),
    prisma.order.count({
      where: {
        OR: [
          { status: "Awaiting payment verification" },
          { paymentStatus: "awaiting_verification" },
        ],
      },
    }),
    prisma.product.count({
      where: {
        OR: [{ stockQuantity: { lte: 3 } }, { stockStatus: "Sold Out" }],
      },
    }),
    prisma.product.findMany({
      where: {
        OR: [{ stockQuantity: { lte: 3 } }, { stockStatus: "Sold Out" }],
      },
      select: { id: true, name: true, stockQuantity: true, stockStatus: true },
      take: 10,
    }),
    prisma.customRequest.count({ where: { status: "New" } }),
    getStoreSettings(),
  ]);

  const revenueAgg = await prisma.order.aggregate({
    where: { status: { not: "Cancelled" } },
    _sum: { total: true },
  });

  const hasPlaceholderPayments = [
    settings.easypaisaTitle,
    settings.easypaisaNumber,
    settings.jazzcashTitle,
    settings.jazzcashNumber,
    settings.bankName,
    settings.bankAccountTitle,
    settings.bankAccountNumber,
    settings.bankIban,
    settings.bankBranch,
  ].some((value) => {
    const normalized = value.trim().toLowerCase();
    const digits = normalized.replace(/\D/g, "");
    return (
      !normalized ||
      normalized.includes("placeholder") ||
      normalized.includes("xxxx") ||
      normalized === "0300-0000000" ||
      (digits.length > 0 && /^0+$/.test(digits))
    );
  });

  return NextResponse.json({
    metrics: {
      ordersToday,
      totalRevenue: revenueAgg._sum.total ?? 0,
      awaitingVerificationCount,
      lowStockCount,
      pendingCustomRequests,
    },
    lowStockProducts,
    recentOrders: allOrders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: o.customerName,
      shippingCityName: o.shippingCityName,
      total: o.total,
      status: o.status,
      paymentMethod: o.paymentMethod,
      paymentStatus: o.paymentStatus,
      createdAt: o.createdAt.toISOString(),
    })),
    hasPlaceholderPayments,
  });
}
