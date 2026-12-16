import { mkdir, writeFile } from "fs/promises";
import path from "path";
import crypto from "crypto";
import sharp from "sharp";

export const MAX_UPLOAD_BYTES = 5 * 1024 * 1024; // 5MB
const ALLOWED_MIME_TYPES = new Set(["image/jpeg", "image/jpg", "image/png", "image/webp"]);
const ALLOWED_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);

export interface StoredImageResult {
  url: string;
  filename: string;
  folder: string;
  sizeBytes: number;
  mimeType: string;
}

function makeSafeFilename(originalName: string, targetExt: string): string {
  const base = path
    .parse(originalName)
    .name.toLowerCase()
    .replace(/[^a-z0-9-_]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48) || "resinelle";
  const unique = `${Date.now()}-${crypto.randomBytes(4).toString("hex")}`;
  return `${base}-${unique}${targetExt}`;
}

export async function processAndStoreImage(
  file: File,
  folder = "uploads"
): Promise<StoredImageResult> {
  const ext = path.extname(file.name).toLowerCase();
  if (!ALLOWED_MIME_TYPES.has(file.type) && !ALLOWED_EXTENSIONS.has(ext)) {
    throw new Error("Unsupported file type. Please upload a JPG, PNG, or WEBP image.");
  }

  if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
    throw new Error("Image must be between 1 byte and 5MB.");
  }

  const rawBuffer = Buffer.from(await file.arrayBuffer());

  // Validate real image header via sharp and resize/compress safely
  const metadata = await sharp(rawBuffer).metadata();
  if (!metadata.format || !["jpeg", "png", "webp"].includes(metadata.format)) {
    throw new Error("Invalid image file content. Allowed formats: JPG, PNG, WEBP.");
  }

  const optimizedBuffer = await sharp(rawBuffer)
    .rotate()
    .resize({ width: 1600, height: 1600, fit: "inside", withoutEnlargement: true })
    .webp({ quality: 84 })
    .toBuffer();

  const safeFolder =
    folder
      .toLowerCase()
      .replace(/[^a-z0-9-_]/g, "")
      .trim() || "uploads";
  const filename = makeSafeFilename(file.name, ".webp");
  const mimeType = "image/webp";

  const provider = (process.env.STORAGE_PROVIDER || "").toLowerCase();
  const isProd = process.env.NODE_ENV === "production";

  // Production remote storage options: Vercel Blob, Supabase Storage, or Cloudinary
  if (provider === "vercel-blob" && process.env.BLOB_READ_WRITE_TOKEN) {
    const res = await fetch(`https://blob.vercel-storage.com/${safeFolder}/${filename}`, {
      method: "PUT",
      headers: {
        authorization: `Bearer ${process.env.BLOB_READ_WRITE_TOKEN}`,
        "x-content-type": mimeType,
      },
      body: new Uint8Array(optimizedBuffer),
    });
    if (!res.ok) {
      throw new Error("Remote Vercel Blob upload failed.");
    }
    const data = (await res.json()) as { url: string };
    return {
      url: data.url,
      filename,
      folder: safeFolder,
      sizeBytes: optimizedBuffer.byteLength,
      mimeType,
    };
  }

  if (
    (provider === "supabase" || (isProd && process.env.SUPABASE_SERVICE_ROLE_KEY)) &&
    process.env.NEXT_PUBLIC_SUPABASE_URL &&
    process.env.SUPABASE_SERVICE_ROLE_KEY
  ) {
    const bucket = process.env.SUPABASE_STORAGE_BUCKET || "resinelle-media";
    const objectPath = `${safeFolder}/${filename}`;
    const endpoint = `${process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/${bucket}/${objectPath}`;
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        authorization: `Bearer ${process.env.SUPABASE_SERVICE_ROLE_KEY}`,
        apikey: process.env.SUPABASE_SERVICE_ROLE_KEY,
        "content-type": mimeType,
        "x-upsert": "true",
      },
      body: new Uint8Array(optimizedBuffer),
    });
    if (!res.ok) {
      throw new Error("Remote Supabase Storage upload failed.");
    }
    const publicUrl = `${process.env.NEXT_PUBLIC_SUPABASE_URL.replace(/\/$/, "")}/storage/v1/object/public/${bucket}/${objectPath}`;
    return {
      url: publicUrl,
      filename,
      folder: safeFolder,
      sizeBytes: optimizedBuffer.byteLength,
      mimeType,
    };
  }

  if (
    provider === "cloudinary" &&
    process.env.CLOUDINARY_CLOUD_NAME &&
    process.env.CLOUDINARY_API_KEY &&
    process.env.CLOUDINARY_API_SECRET
  ) {
    const timestamp = Math.floor(Date.now() / 1000);
    const sigPayload = `folder=${safeFolder}&timestamp=${timestamp}${process.env.CLOUDINARY_API_SECRET}`;
    const signature = crypto.createHash("sha1").update(sigPayload).digest("hex");
    const form = new FormData();
    form.append("file", new Blob([new Uint8Array(optimizedBuffer)], { type: mimeType }), filename);
    form.append("folder", safeFolder);
    form.append("timestamp", String(timestamp));
    form.append("api_key", process.env.CLOUDINARY_API_KEY);
    form.append("signature", signature);

    const res = await fetch(
      `https://api.cloudinary.com/v1_1/${process.env.CLOUDINARY_CLOUD_NAME}/image/upload`,
      { method: "POST", body: form }
    );
    if (!res.ok) {
      throw new Error("Remote Cloudinary upload failed.");
    }
    const data = (await res.json()) as { secure_url: string };
    return {
      url: data.secure_url,
      filename,
      folder: safeFolder,
      sizeBytes: optimizedBuffer.byteLength,
      mimeType,
    };
  }

  if (isProd) {
    throw new Error(
      "Remote image storage is required in production. Configure STORAGE_PROVIDER and provider credentials."
    );
  }

  // Local development storage in /public/uploads
  const uploadDir = path.join(process.cwd(), "public", "uploads");
  await mkdir(uploadDir, { recursive: true });
  const targetPath = path.join(uploadDir, filename);
  await writeFile(targetPath, optimizedBuffer);

  return {
    url: `/uploads/${filename}`,
    filename,
    folder: "uploads",
    sizeBytes: optimizedBuffer.byteLength,
    mimeType,
  };
}
