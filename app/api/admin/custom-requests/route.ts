import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin-guard";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  const rows = await prisma.customRequest.findMany({
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json({
    requests: rows.map((r) => ({
      id: r.id,
      referenceCode: r.referenceCode,
      userId: r.userId,
      customerName: r.customerName,
      customerPhone: r.customerPhone,
      customerEmail: r.customerEmail,
      productType: r.productType,
      colours: JSON.parse(r.coloursJson || "[]"),
      customColourNote: r.customColourNote,
      extras: JSON.parse(r.extrasJson || "[]"),
      personalisationText: r.personalisationText,
      notes: r.notes,
      referenceImageUrl: r.referenceImageUrl,
      referenceImageUrls: parseStringList(r.referenceImageUrlsJson),
      estimatedPrice: r.estimatedPrice,
      status: r.status,
      createdAt: r.createdAt.toISOString(),
    })),
  });
}

function parseStringList(value: string) {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((entry): entry is string => typeof entry === "string")
      : [];
  } catch (error) {
    console.error("Could not parse custom request reference images:", error);
    return [];
  }
}
