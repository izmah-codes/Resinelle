import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin-guard";

const VALID_STATUSES = new Set([
  "New",
  "Awaiting payment verification",
  "Paid",
  "In production",
  "Shipped",
  "Delivered",
  "Cancelled",
]);

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  const { id } = await params;

  try {
    const body = (await request.json()) as {
      status?: string;
      markPaid?: boolean;
    };

    if (body.markPaid) {
      const existing = await prisma.order.findUnique({ where: { id } });
      if (!existing) {
        return NextResponse.json({ error: "Order not found." }, { status: 404 });
      }
      const nextStatus =
        existing.status === "Awaiting payment verification" || existing.status === "New"
          ? "Paid"
          : existing.status;

      const updated = await prisma.order.update({
        where: { id },
        data: {
          paymentStatus: "paid",
          status: nextStatus,
        },
        include: { items: true },
      });

      return NextResponse.json({
        order: {
          ...updated,
          createdAt: updated.createdAt.toISOString(),
          updatedAt: updated.updatedAt.toISOString(),
        },
      });
    }

    if (!body.status || !VALID_STATUSES.has(body.status)) {
      return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
    }

    const updated = await prisma.order.update({
      where: { id },
      data: {
        status: body.status,
        paymentStatus: body.status === "Paid" ? "paid" : undefined,
      },
      include: { items: true },
    });

    return NextResponse.json({
      order: {
        ...updated,
        createdAt: updated.createdAt.toISOString(),
        updatedAt: updated.updatedAt.toISOString(),
      },
    });
  } catch {
    return NextResponse.json({ error: "Failed to update order." }, { status: 500 });
  }
}
