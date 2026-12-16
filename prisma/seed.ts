import { PrismaClient } from "@prisma/client";
import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";
import { SEED_PRODUCTS, PROMO_CODES, SHIPPING_CITIES } from "../lib/seed-catalog";
import { CATEGORY_DEFINITIONS } from "../lib/categories";

const prisma = new PrismaClient();

function slugify(input: string): string {
  return input
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

function scanPublicImages(rootDir: string, currentDir = rootDir): {
  url: string;
  filename: string;
  folder: string;
  sizeBytes: number;
  mimeType: string;
}[] {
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
      results.push(...scanPublicImages(rootDir, fullPath));
    } else if (entry.isFile()) {
      const ext = path.extname(entry.name).toLowerCase();
      if (![".png", ".jpg", ".jpeg", ".webp"].includes(ext)) continue;
      const rel = path.relative(rootDir, fullPath).replace(/\\/g, "/");
      const parts = rel.split("/");
      const folder = parts.length > 1 ? parts[0] : "root";
      const stat = fs.statSync(fullPath);
      const mimeType =
        ext === ".png" ? "image/png" : ext === ".webp" ? "image/webp" : "image/jpeg";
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

async function main() {
  console.log("Seeding Resinelle database...");

  // 1. Categories & Subcategories
  const categoryMap = new Map<string, string>();
  const subcategoryMap = new Map<string, string>();

  for (let i = 0; i < CATEGORY_DEFINITIONS.length; i++) {
    const def = CATEGORY_DEFINITIONS[i];
    const cat = await prisma.category.upsert({
      where: { slug: def.slug },
      update: {
        name: def.label,
        sortOrder: i,
      },
      create: {
        name: def.label,
        slug: def.slug,
        sortOrder: i,
        hidden: false,
      },
    });
    categoryMap.set(def.slug, cat.id);

    for (let j = 0; j < def.subcategories.length; j++) {
      const subName = def.subcategories[j];
      const subSlug = slugify(subName);
      const sub = await prisma.subcategory.upsert({
        where: {
          categoryId_slug: {
            categoryId: cat.id,
            slug: subSlug,
          },
        },
        update: {
          name: subName,
          sortOrder: j,
        },
        create: {
          name: subName,
          slug: subSlug,
          sortOrder: j,
          categoryId: cat.id,
        },
      });
      subcategoryMap.set(`${def.slug}:${subName.toLowerCase()}`, sub.id);
    }
  }

  // 2. Products & ProductImages
  for (const prod of SEED_PRODUCTS) {
    const categoryId = categoryMap.get(prod.category);
    if (!categoryId) continue;

    let subcategoryId = subcategoryMap.get(
      `${prod.category}:${prod.subcategory.toLowerCase()}`
    );
    if (!subcategoryId && prod.subcategory) {
      const subSlug = slugify(prod.subcategory);
      const sub = await prisma.subcategory.upsert({
        where: { categoryId_slug: { categoryId, slug: subSlug } },
        update: { name: prod.subcategory },
        create: { name: prod.subcategory, slug: subSlug, categoryId },
      });
      subcategoryId = sub.id;
      subcategoryMap.set(`${prod.category}:${prod.subcategory.toLowerCase()}`, sub.id);
    }

    const savedProduct = await prisma.product.upsert({
      where: { slug: prod.slug },
      update: {
        name: prod.name,
        tagline: prod.tagline,
        price: Math.round(prod.price),
        originalPrice: prod.originalPrice ? Math.round(prod.originalPrice) : null,
        categoryId,
        subcategoryId: subcategoryId ?? null,
        tagsJson: JSON.stringify(prod.tags || []),
        rating: prod.rating,
        reviewsCount: prod.reviewsCount,
        description: prod.description,
        artisanStory: prod.artisanStory,
        careInstructionsJson: JSON.stringify(prod.careInstructions || []),
        stockStatus: prod.stockStatus,
        stockQuantity: prod.stockStatus === "Sold Out" ? 0 : 12,
        leadTime: prod.leadTime,
        colorHex: prod.colorHex,
        colorName: prod.colorName,
        availableColorsJson: JSON.stringify([prod.colorName]),
        occasion: prod.occasion,
        isBestseller: Boolean(prod.isBestseller),
        isNewArrival: Boolean(prod.isNewArrival),
        isFeatured: Boolean(prod.isBestseller || prod.isNewArrival),
        isCustomizable: Boolean(prod.isCustomizable),
        isPublished: true,
        specsJson: JSON.stringify(prod.specs || {}),
        sizeOptionsJson: JSON.stringify(prod.sizeOptions || []),
        reviewsJson: JSON.stringify(prod.reviews || []),
      },
      create: {
        id: prod.id,
        name: prod.name,
        slug: prod.slug,
        tagline: prod.tagline,
        price: Math.round(prod.price),
        originalPrice: prod.originalPrice ? Math.round(prod.originalPrice) : null,
        categoryId,
        subcategoryId: subcategoryId ?? null,
        tagsJson: JSON.stringify(prod.tags || []),
        rating: prod.rating,
        reviewsCount: prod.reviewsCount,
        description: prod.description,
        artisanStory: prod.artisanStory,
        careInstructionsJson: JSON.stringify(prod.careInstructions || []),
        stockStatus: prod.stockStatus,
        stockQuantity: prod.stockStatus === "Sold Out" ? 0 : 12,
        leadTime: prod.leadTime,
        colorHex: prod.colorHex,
        colorName: prod.colorName,
        availableColorsJson: JSON.stringify([prod.colorName]),
        occasion: prod.occasion,
        isBestseller: Boolean(prod.isBestseller),
        isNewArrival: Boolean(prod.isNewArrival),
        isFeatured: Boolean(prod.isBestseller || prod.isNewArrival),
        isCustomizable: Boolean(prod.isCustomizable),
        isPublished: true,
        specsJson: JSON.stringify(prod.specs || {}),
        sizeOptionsJson: JSON.stringify(prod.sizeOptions || []),
        reviewsJson: JSON.stringify(prod.reviews || []),
      },
    });

    // Replace product images idempotently based on product's curated images list
    await prisma.productImage.deleteMany({ where: { productId: savedProduct.id } });
    const imgList =
      prod.images && prod.images.length > 0
        ? prod.images
        : [{ id: `${prod.id}-main`, src: prod.primaryImage, alt: prod.name }];

    for (let idx = 0; idx < imgList.length; idx++) {
      const img = imgList[idx];
      await prisma.productImage.create({
        data: {
          productId: savedProduct.id,
          url: img.src,
          alt: img.alt,
          sortOrder: idx,
          isMain: idx === 0,
        },
      });
    }
  }

  // 3. Shipping Options
  for (let i = 0; i < SHIPPING_CITIES.length; i++) {
    const city = SHIPPING_CITIES[i];
    await prisma.shippingOption.upsert({
      where: { id: city.id },
      update: {
        city: city.city,
        fee: Math.round(city.fee),
        estimatedDays: city.estimatedDays,
        sortOrder: i,
        isActive: true,
      },
      create: {
        id: city.id,
        city: city.city,
        fee: Math.round(city.fee),
        estimatedDays: city.estimatedDays,
        sortOrder: i,
        isActive: true,
      },
    });
  }

  // 4. Promo Codes
  for (const promo of PROMO_CODES) {
    await prisma.promoCode.upsert({
      where: { code: promo.code },
      update: {
        discountPercent: promo.discountPercent,
        minSpend: promo.minSpend,
        description: promo.description,
        isActive: true,
      },
      create: {
        code: promo.code,
        discountPercent: promo.discountPercent,
        minSpend: promo.minSpend,
        description: promo.description,
        isActive: true,
      },
    });
  }

  // 5. Store Settings (singleton)
  await prisma.storeSettings.upsert({
    where: { id: "default" },
    update: {},
    create: {
      id: "default",
      storeName: "Resinelle Studio",
      contactPhone: "+92 300 1234567",
      contactEmail: "hello@resinelle.pk",
      whatsappNumber: "+92 300 1234567",
      easypaisaTitle: "PLACEHOLDER - Resinelle Studio",
      easypaisaNumber: "0300-0000000",
      jazzcashTitle: "PLACEHOLDER - Resinelle Studio",
      jazzcashNumber: "0300-0000000",
      bankName: "PLACEHOLDER - Bank Name",
      bankAccountTitle: "PLACEHOLDER - Resinelle Studio",
      bankAccountNumber: "00000000000000",
      bankIban: "PK00XXXX0000000000000000",
      bankBranch: "PLACEHOLDER - Karachi Branch",
      freeShippingThreshold: 4000,
    },
  });

  // 6. Media Assets from /public
  const publicDir = path.join(process.cwd(), "public");
  const assets = scanPublicImages(publicDir);
  for (const asset of assets) {
    await prisma.mediaAsset.upsert({
      where: { url: asset.url },
      update: {
        filename: asset.filename,
        folder: asset.folder,
        sizeBytes: asset.sizeBytes,
        mimeType: asset.mimeType,
      },
      create: asset,
    });
  }

  // 7. Admin User
  const adminEmail = (process.env.ADMIN_EMAIL || "admin@resinelle.pk").trim().toLowerCase();
  const adminName = process.env.ADMIN_NAME || "Studio Admin";
  const envHash = process.env.ADMIN_PASSWORD_HASH;
  const fallbackPassword = process.env.ADMIN_SEED_PASSWORD || "ResinelleAdmin2026!";
  const passwordHash =
    envHash && envHash.startsWith("$2")
      ? envHash
      : bcrypt.hashSync(fallbackPassword, 10);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { name: adminName },
    create: {
      email: adminEmail,
      name: adminName,
      passwordHash,
    },
  });

  console.log(
    `Seed complete: ${CATEGORY_DEFINITIONS.length} categories, ${SEED_PRODUCTS.length} products, ${assets.length} media assets, ${SHIPPING_CITIES.length} shipping cities, ${PROMO_CODES.length} promo codes.`
  );
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
