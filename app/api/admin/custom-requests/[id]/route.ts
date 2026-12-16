import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin-guard";
import { toSafeNumber } from "@/lib/pricing";

const VALID_STATUSES = new Set([
  "New",
  "Quoted",
  "Accepted",
  "In production",
  "Completed",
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
      estimatedPrice?: number;
    };

    if (body.status !== undefined && !VALID_STATUSES.has(body.status)) {
      return NextResponse.json({ error: "Invalid request status." }, { status: 400 });
    }

    const updated = await prisma.customRequest.update({
      where: { id },
      data: {
        status: body.status,
        estimatedPrice:
          body.estimatedPrice !== undefined
            ? Math.max(0, Math.round(toSafeNumber(body.estimatedPrice, 0)))
            : undefined,
      },
    });

    return NextResponse.json({
      request: {
        ...updated,
        colours: JSON.parse(updated.coloursJson || "[]"),
        extras: JSON.parse(updated.extrasJson || "[]"),
        createdAt: updated.createdAt.toISOString(),
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to update custom request." },
      { status: 500 }
    );
  }
}
