import { Suspense } from "react";
import { notFound } from "next/navigation";
import ProductDetailClient from "./ProductDetailClient";
import { getProductByIdOrSlug, getPublishedProducts } from "@/lib/catalog-repo";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductByIdOrSlug(id);
  if (!product || product.isPublished === false) {
    return { title: "Product Not Found — Resinelle" };
  }
  return {
    title: `${product.name} — Resinelle Studio`,
    description: product.tagline,
  };
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const product = await getProductByIdOrSlug(id);
  if (!product || product.isPublished === false) notFound();

  const allPublished = await getPublishedProducts();
  const related = allPublished
    .filter(
      (p) =>
        p.id !== product.id &&
        (p.category === product.category || p.occasion === product.occasion)
    )
    .slice(0, 4);

  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-[#fdfaf6]">
          <div className="w-10 h-10 border-2 border-[#1d4b47] border-t-transparent rounded-full animate-spin" />
        </div>
      }
    >
      <ProductDetailClient key={product.id} product={product} related={related} />
    </Suspense>
  );
}
