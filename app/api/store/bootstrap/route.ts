import { NextResponse } from "next/server";
import {
  getActivePromoCodes,
  getActiveShippingOptions,
  getPublishedProducts,
  getStoreCategories,
  getStoreSettings,
} from "@/lib/catalog-repo";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const [categories, shippingOptions, promoCodes, settings, products] =
      await Promise.all([
        getStoreCategories(false),
        getActiveShippingOptions(),
        getActivePromoCodes(),
        getStoreSettings(),
        getPublishedProducts(),
      ]);

    return NextResponse.json({
      categories,
      shippingOptions,
      promoCodes,
      settings,
      products,
    });
  } catch (err) {
    console.error("Store bootstrap error:", err);
    return NextResponse.json(
      { error: "Failed to load store configuration." },
      { status: 500 }
    );
  }
}
