import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin-guard";
import { processAndStoreImage } from "@/lib/storage";
import { getMediaLibraryWithUsage } from "@/lib/catalog-repo";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  const assets = await getMediaLibraryWithUsage();
  return NextResponse.json({ assets });
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  try {
    const formData = await request.formData();
    const file = formData.get("file");
    const folder = formData.get("folder")?.toString() || "uploads";

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Please attach an image file." },
        { status: 400 }
      );
    }

    const stored = await processAndStoreImage(file, folder);

    const asset = await prisma.mediaAsset.upsert({
      where: { url: stored.url },
      update: {
        filename: stored.filename,
        folder: stored.folder,
        sizeBytes: stored.sizeBytes,
        mimeType: stored.mimeType,
      },
      create: {
        url: stored.url,
        filename: stored.filename,
        folder: stored.folder,
        sizeBytes: stored.sizeBytes,
        mimeType: stored.mimeType,
      },
    });

    return NextResponse.json({
      asset: {
        ...asset,
        usedBy: [],
        createdAt: asset.createdAt.toISOString(),
      },
      url: stored.url,
      path: stored.url,
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
