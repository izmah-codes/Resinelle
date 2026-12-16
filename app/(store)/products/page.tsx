import { Suspense } from "react";
import ProductListingClient from "./ProductListingClient";
import { getPublishedProducts, getStoreCategories } from "@/lib/catalog-repo";

export const dynamic = "force-dynamic";

export const metadata = {
  title: "Shop Collection — Resinelle Studio",
  description:
    "Browse our full collection of handcrafted resin art — trays, coasters, botanical keepsakes, wall clocks, and jewelry. Ships across Pakistan.",
};

export default async function ProductsPage() {
  const [products, categories] = await Promise.all([
    getPublishedProducts(),
    getStoreCategories(false),
  ]);

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#fdfaf6]">
          <div className="text-center">
            <div className="w-12 h-12 border-2 border-[#1d4b47] border-t-transparent rounded-full animate-spin mx-auto mb-4" />
            <p className="text-[#736d65] text-sm">Loading collection...</p>
          </div>
        </div>
      }
    >
      <ProductListingClient products={products} categories={categories} />
    </Suspense>
  );
}
