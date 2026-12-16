import { NextRequest, NextResponse } from "next/server";
import fs from "fs";
import path from "path";
import { prisma } from "@/lib/db";
import { requireAdminApi } from "@/lib/admin-guard";
import { getMediaLibraryWithUsage } from "@/lib/catalog-repo";

export const dynamic = "force-dynamic";

function scanPublicDirectory(rootDir: string, currentDir = rootDir) {
  const results: {
    url: string;
    filename: string;
    folder: string;
    sizeBytes: number;
    mimeType: string;
  }[] = [];

  if (!fs.existsSync(currentDir)) return results;

  for (const entry of fs.readdirSync(currentDir, { withFileTypes: true })) {
    const fullPath = path.join(currentDir, entry.name);
    if (entry.isDirectory()) {
      results.push(...scanPublicDirectory(rootDir, fullPath));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (![".png", ".jpg", ".jpeg", ".webp", ".svg"].includes(ext)) continue;
      const rel = path.relative(rootDir, fullPath).replace(/\\/g, "/");
      const parts = rel.split("/");
      const folder = parts.length > 1 ? parts[0] : "root";
      const stat = fs.statSync(fullPath);
      const mimeType =
        ext === ".png"
          ? "image/png"
          : ext === ".webp"
            ? "image/webp"
            : ext === ".svg"
              ? "image/svg+xml"
              : "image/jpeg";
      results.push({
        url: `/${rel}`,
        filename: entry.name,
        folder,
        sizeBytes: stat.size,
        mimeType,
      });
    }
  }
  return results;
}

export async function GET(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  // Rescan /public so any newly added local folder images appear immediately
  const scanned = scanPublicDirectory(path.join(process.cwd(), "public"));
  for (const item of scanned) {
    await prisma.mediaAsset.upsert({
      where: { url: item.url },
      update: {
        filename: item.filename,
        folder: item.folder,
        sizeBytes: item.sizeBytes,
        mimeType: item.mimeType,
      },
      create: item,
    });
  }

  const assets = await getMediaLibraryWithUsage();
  return NextResponse.json({ assets });
}

export async function POST(request: NextRequest) {
  const { errorResponse } = await requireAdminApi(request);
  if (errorResponse) return errorResponse;

  try {
    const body = (await request.json()) as {
      assetUrl?: string;
      productId?: string;
      alt?: string;
    };
    const assetUrl = (body.assetUrl || "").trim();
    const productId = (body.productId || "").trim();

    if (!assetUrl || !productId) {
      return NextResponse.json(
        { error: "Image URL and product are required." },
        { status: 400 }
      );
    }

    const product = await prisma.product.findUnique({
      where: { id: productId },
      include: { images: true },
    });
    if (!product) {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }

    if (product.images.some((i) => i.url === assetUrl)) {
      return NextResponse.json({ ok: true, alreadyAssigned: true });
    }

    await prisma.productImage.create({
      data: {
        productId: product.id,
        url: assetUrl,
        alt: (body.alt || product.name).trim(),
        sortOrder: product.images.length,
        isMain: product.images.length === 0,
      },
    });

    return NextResponse.json({ ok: true });
  } catch {
    return NextResponse.json(
      { error: "Failed to assign image to product." },
      { status: 500 }
    );
  }
}
