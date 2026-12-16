import { NextRequest, NextResponse } from "next/server";
import { processAndStoreImage } from "@/lib/storage";

export async function POST(request: NextRequest) {
  try {
    const origin = request.headers.get("origin");
    const host = request.headers.get("host");
    if (origin && host && !origin.includes(host)) {
      return NextResponse.json({ error: "Invalid request origin." }, { status: 403 });
    }

    const formData = await request.formData();
    const file = formData.get("file");
    const purpose = formData.get("purpose")?.toString() || "uploads";

    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Please attach an image file." }, { status: 400 });
    }
    if (purpose === "custom-reference") {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        return NextResponse.json({ error: "Reference images must be JPG, PNG, or WEBP." }, { status: 400 });
      }
      if (file.size <= 0 || file.size > 5 * 1024 * 1024) {
        return NextResponse.json({ error: "Each reference image must be between 1 byte and 5MB." }, { status: 400 });
      }
    }

    const folder =
      purpose === "payment-proof"
        ? "payment-proofs"
        : purpose === "custom-reference"
        ? "custom-references"
        : "uploads";

    const stored = await processAndStoreImage(file, folder);
    return NextResponse.json(stored);
  } catch (err) {
    const message = err instanceof Error ? err.message : "Upload failed.";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}
