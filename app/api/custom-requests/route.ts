import { randomBytes } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/db";
import { estimateCustomStudioPrice } from "@/lib/custom-studio-pricing";

const COLOURS = ["White", "Pink", "Lavender", "Blue", "Green", "Beige", "Gold", "Silver"];
const EXTRAS = [
  "Dried petals",
  "Leaves",
  "Gold flakes",
  "Silver flakes",
  "Glitter",
  "Shells",
  "Charms",
  "Name",
  "Initials",
  "Photo",
];
const PRODUCT_TYPES = [
  "Coaster",
  "Tray",
  "Jewelry dish",
  "Keychain",
  "Bookmark",
  "Wall art",
  "Other",
];

export async function GET() {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Sign in required." }, { status: 401 });
  }

  const requests = await prisma.customRequest.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
  });
  return NextResponse.json({
    requests: requests.map((request) => ({
      ...request,
      colours: parseStringList(request.coloursJson),
      extras: parseStringList(request.extrasJson),
      referenceImageUrls: parseStringList(request.referenceImageUrlsJson),
      createdAt: request.createdAt.toISOString(),
    })),
  });
}

export async function POST(request: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const productType = readString(body.productType, 30);
  const otherProductType = readString(body.otherProductType, 100);
  const baseProductId = readString(body.baseProductId, 100);
  const colours = readStringList(body.colours, 3, 20);
  const extras = readStringList(body.extras, EXTRAS.length, 30);
  const customColourNote = readString(body.customColourNote, 100);
  const personalisationText = readString(body.personalisationText, 40);
  const notes = readString(body.notes, 500);
  const customerName = readString(body.customerName, 100);
  const customerPhone = normalizePhone(body.customerPhone);
  const customerEmail = readString(body.customerEmail, 254).toLowerCase();
  const referenceImageUrls = readStringList(body.referenceImageUrls, 3, 2048);

  if (!PRODUCT_TYPES.includes(productType)) {
    return NextResponse.json({ error: "Choose one of the available piece types." }, { status: 400 });
  }
  if (productType === "Other" && !otherProductType) {
    return NextResponse.json({ error: "Tell us what kind of piece you would like." }, { status: 400 });
  }
  if (!isWithinLimit(body.otherProductType, 100) || !isWithinLimit(body.customColourNote, 100) || !isWithinLimit(body.personalisationText, 40) ||
      !isWithinLimit(body.notes, 500) || !isWithinLimit(body.customerName, 100) ||
      !isWithinLimit(body.customerEmail, 254)) {
    return NextResponse.json({ error: "One or more text fields are longer than allowed." }, { status: 400 });
  }
  if (!isValidChoiceList(body.colours, COLOURS, 3)) {
    return NextResponse.json({ error: "Choose up to three colours from the list." }, { status: 400 });
  }
  if (!colours.length && !customColourNote) {
    return NextResponse.json({ error: "Choose at least one colour or describe a custom colour." }, { status: 400 });
  }
  if (!isValidChoiceList(body.extras, EXTRAS, EXTRAS.length)) {
    return NextResponse.json({ error: "One or more selected extras are not available." }, { status: 400 });
  }
  if (
    extras.some((extra) => ["Name", "Initials", "Photo"].includes(extra)) &&
    !personalisationText
  ) {
    return NextResponse.json({ error: "Add the name, initials or photo details for your selected extra." }, { status: 400 });
  }
  if (!customerName || !/^03\d{2}-\d{7}$/.test(customerPhone)) {
    return NextResponse.json({ error: "Enter your name and a Pakistani mobile number in 03XX-XXXXXXX format." }, { status: 400 });
  }
  if (customerEmail && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
    return NextResponse.json({ error: "Enter a valid email address or leave it blank." }, { status: 400 });
  }
  if (!isValidStringList(body.referenceImageUrls, 3, 2048)) {
    return NextResponse.json({ error: "Upload no more than three reference images." }, { status: 400 });
  }
  if (!referenceImageUrls.every(isAllowedReferenceImageUrl)) {
    return NextResponse.json({ error: "A reference image could not be verified. Please upload it again." }, { status: 400 });
  }

  const baseProduct = await prisma.product.findFirst({
    where: { id: baseProductId, isPublished: true },
    select: { price: true },
  });
  if (!baseProduct) {
    return NextResponse.json({ error: "That piece is no longer available. Please choose another." }, { status: 400 });
  }
  const estimatedPrice = estimateCustomStudioPrice({
    basePrice: baseProduct.price,
    colourCount: colours.length,
    extraCount: extras.length,
    hasPersonalisation: Boolean(personalisationText),
  });

  const session = await auth();
  const user = session?.user?.id
    ? await prisma.user.findUnique({
        where: { id: session.user.id },
        select: { id: true },
      })
    : null;
  const referenceCode = `CUS-${randomBytes(4).toString("hex").toUpperCase()}`;
  const created = await prisma.customRequest.create({
    data: {
      referenceCode,
      userId: user?.id ?? null,
      customerName,
      customerEmail: customerEmail || null,
      customerPhone,
      productType: productType === "Other" ? otherProductType : productType,
      coloursJson: JSON.stringify(colours),
      customColourNote: customColourNote || null,
      extrasJson: JSON.stringify(extras),
      personalisationText: personalisationText || null,
      notes: notes || null,
      referenceImageUrl: referenceImageUrls[0] ?? null,
      referenceImageUrlsJson: JSON.stringify(referenceImageUrls),
      estimatedPrice,
    },
    select: { id: true, referenceCode: true, status: true },
  });
  return NextResponse.json({ request: created }, { status: 201 });
}

function readString(value: unknown, maximum: number) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  return trimmed.length <= maximum ? trimmed : "";
}

function readStringList(value: unknown, maximumItems: number, maximumLength: number) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((entry): entry is string => typeof entry === "string")
    .map((entry) => entry.trim())
    .filter((entry) => entry.length > 0 && entry.length <= maximumLength)
    .slice(0, maximumItems);
}

function isValidChoiceList(value: unknown, allowed: string[], maximumItems: number) {
  return (
    Array.isArray(value) &&
    value.length <= maximumItems &&
    value.every((entry) => typeof entry === "string" && allowed.includes(entry)) &&
    new Set(value).size === value.length
  );
}

function isValidStringList(value: unknown, maximumItems: number, maximumLength: number) {
  return (
    Array.isArray(value) &&
    value.length <= maximumItems &&
    value.every((entry) => typeof entry === "string" && entry.trim().length > 0 && entry.length <= maximumLength) &&
    new Set(value).size === value.length
  );
}

function isWithinLimit(value: unknown, maximum: number) {
  return value === undefined || typeof value === "string" && value.trim().length <= maximum;
}

function normalizePhone(value: unknown) {
  if (typeof value !== "string") return "";
  const trimmed = value.trim();
  if (!/^03\d{2}-?\d{7}$/.test(trimmed)) return "";
  const digits = trimmed.replace("-", "");
  if (!/^03\d{9}$/.test(digits)) return "";
  return `${digits.slice(0, 4)}-${digits.slice(4)}`;
}

function isAllowedReferenceImageUrl(value: string) {
  if (value.startsWith("/uploads/") && !value.includes("..")) return true;
  try {
    const url = new URL(value);
    if (url.protocol !== "https:") return false;
    const supabaseHost = process.env.NEXT_PUBLIC_SUPABASE_URL
      ? new URL(process.env.NEXT_PUBLIC_SUPABASE_URL).hostname
      : "";
    return (
      url.hostname === supabaseHost ||
      url.hostname.endsWith(".public.blob.vercel-storage.com") ||
      url.hostname === "res.cloudinary.com"
    );
  } catch {
    return false;
  }
}

function parseStringList(value: string) {
  try {
    const parsed: unknown = JSON.parse(value);
    return Array.isArray(parsed)
      ? parsed.filter((entry): entry is string => typeof entry === "string")
      : [];
  } catch (error) {
    console.error("Could not parse saved custom request data:", error);
    return [];
  }
}
