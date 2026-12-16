import { prisma } from "./db";
import {
  CategoryItem,
  MediaAssetDTO,
  Product,
  ProductImage,
  ProductReview,
  ProductSpecs,
  PromoCode,
  ShippingOption,
  StoreSettingsDTO,
} from "./types";

function safeParseJson<T>(raw: string | null | undefined, fallback: T): T {
  if (!raw) return fallback;
  try {
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

type PrismaProductWithRelations = Awaited<
  ReturnType<typeof prisma.product.findMany<{
    include: {
      category: true;
      subcategory: true;
      images: { orderBy: { sortOrder: "asc" } };
    };
  }>>
>[number];

export function mapPrismaProductToDTO(p: PrismaProductWithRelations): Product {
  const sortedImages = [...p.images].sort((a, b) => {
    if (a.isMain && !b.isMain) return -1;
    if (!a.isMain && b.isMain) return 1;
    return a.sortOrder - b.sortOrder;
  });

  const images: ProductImage[] = sortedImages.map((img) => ({
    id: img.id,
    src: img.url,
    alt: img.alt || p.name,
    sortOrder: img.sortOrder,
    isMain: img.isMain,
  }));

  const primaryImage = images[0]?.src || "/trays/image.png";
  const galleryImages = images.map((img) => img.src);

  const defaultSpecs: ProductSpecs = {
    shape: "Handcrafted Resin",
    dimensions: "Standard",
    weight: "450g",
    finish: "High Gloss",
    heatResistance: "Up to 75°C",
    cureTime: "72-Hour Cure",
  };

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    tagline: p.tagline,
    price: p.price,
    originalPrice: p.originalPrice ?? undefined,
    category: p.category.slug,
    categoryId: p.categoryId,
    categoryName: p.category.name,
    subcategory: p.subcategory?.name || p.category.name,
    subcategoryId: p.subcategoryId,
    tags: safeParseJson<string[]>(p.tagsJson, []),
    rating: p.rating,
    reviewsCount: p.reviewsCount,
    description: p.description,
    artisanStory: p.artisanStory,
    careInstructions: safeParseJson<string[]>(p.careInstructionsJson, []),
    stockStatus: p.stockStatus as Product["stockStatus"],
    stockQuantity: p.stockQuantity,
    leadTime: p.leadTime,
    primaryImage,
    galleryImages,
    images,
    colorHex: p.colorHex,
    colorName: p.colorName,
    availableColors: safeParseJson<string[]>(p.availableColorsJson, []),
    occasion: p.occasion,
    isBestseller: p.isBestseller,
    isNewArrival: p.isNewArrival,
    isFeatured: p.isFeatured,
    isCustomizable: p.isCustomizable,
    isPublished: p.isPublished,
    specs: { ...defaultSpecs, ...safeParseJson<Partial<ProductSpecs>>(p.specsJson, {}) },
    sizeOptions: safeParseJson<{ name: string; dimension: string; priceDelta: number }[]>(
      p.sizeOptionsJson,
      []
    ),
    reviews: safeParseJson<ProductReview[]>(p.reviewsJson, []),
  };
}

export async function getPublishedProducts(): Promise<Product[]> {
  const rows = await prisma.product.findMany({
    where: {
      isPublished: true,
      category: { hidden: false },
    },
    include: {
      category: true,
      subcategory: true,
      images: { orderBy: { sortOrder: "asc" } },
    },
    orderBy: [{ isBestseller: "desc" }, { createdAt: "desc" }],
  });
  return rows.map(mapPrismaProductToDTO);
}

export async function getProductByIdOrSlug(idOrSlug: string): Promise<Product | null> {
  const row = await prisma.product.findFirst({
    where: {
      OR: [{ id: idOrSlug }, { slug: idOrSlug }],
    },
    include: {
      category: true,
      subcategory: true,
      images: { orderBy: { sortOrder: "asc" } },
    },
  });
  if (!row) return null;
  return mapPrismaProductToDTO(row);
}

export async function getStoreCategories(includeHidden = false): Promise<CategoryItem[]> {
  const rows = await prisma.category.findMany({
    where: includeHidden ? undefined : { hidden: false },
    include: {
      subcategories: { orderBy: { sortOrder: "asc" } },
      _count: { select: { products: true } },
    },
    orderBy: { sortOrder: "asc" },
  });

  return rows.map((c) => ({
    id: c.id,
    name: c.name,
    slug: c.slug,
    sortOrder: c.sortOrder,
    hidden: c.hidden,
    coverImage: c.coverImage,
    subcategories: c.subcategories.map((s) => ({
      id: s.id,
      name: s.name,
      slug: s.slug,
      categoryId: s.categoryId,
      sortOrder: s.sortOrder,
    })),
    productCount: c._count.products,
  }));
}

export async function getActiveShippingOptions(): Promise<ShippingOption[]> {
  const rows = await prisma.shippingOption.findMany({
    where: { isActive: true },
    orderBy: { sortOrder: "asc" },
  });
  return rows.map((r) => ({
    id: r.id,
    city: r.city,
    fee: r.fee,
    estimatedDays: r.estimatedDays,
    sortOrder: r.sortOrder,
    isActive: r.isActive,
  }));
}

export async function getActivePromoCodes(): Promise<PromoCode[]> {
  const rows = await prisma.promoCode.findMany({
    where: { isActive: true },
  });
  return rows.map((r) => ({
    code: r.code,
    discountPercent: r.discountPercent,
    minSpend: r.minSpend,
    description: r.description,
    isActive: r.isActive,
  }));
}

export async function getStoreSettings(): Promise<StoreSettingsDTO> {
  const row = await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {},
    create: { id: "default" },
  });
  return {
    id: row.id,
    storeName: row.storeName,
    contactPhone: row.contactPhone,
    contactEmail: row.contactEmail,
    whatsappNumber: row.whatsappNumber,
    easypaisaTitle: row.easypaisaTitle,
    easypaisaNumber: row.easypaisaNumber,
    jazzcashTitle: row.jazzcashTitle,
    jazzcashNumber: row.jazzcashNumber,
    bankName: row.bankName,
    bankAccountTitle: row.bankAccountTitle,
    bankAccountNumber: row.bankAccountNumber,
    bankIban: row.bankIban,
    bankBranch: row.bankBranch,
    freeShippingThreshold: row.freeShippingThreshold,
  };
}

export async function getMediaLibraryWithUsage(): Promise<MediaAssetDTO[]> {
  const [assets, productImages] = await Promise.all([
    prisma.mediaAsset.findMany({ orderBy: { createdAt: "desc" } }),
    prisma.productImage.findMany({
      include: { product: { select: { id: true, name: true } } },
    }),
  ]);

  const usageMap = new Map<string, { id: string; name: string }[]>();
  for (const pi of productImages) {
    const list = usageMap.get(pi.url) || [];
    if (!list.some((p) => p.id === pi.product.id)) {
      list.push({ id: pi.product.id, name: pi.product.name });
    }
    usageMap.set(pi.url, list);
  }

  return assets.map((a) => ({
    id: a.id,
    url: a.url,
    filename: a.filename,
    folder: a.folder,
    sizeBytes: a.sizeBytes,
    mimeType: a.mimeType,
    usedBy: usageMap.get(a.url) || [],
    createdAt: a.createdAt.toISOString(),
  }));
}
