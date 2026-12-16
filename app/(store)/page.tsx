import HeroSection from "@/components/store/HeroSection";
import AboutSection from "@/components/store/AboutSection";
import ProductShowcase from "@/components/store/ProductShowcase";
import NewsletterSection from "@/components/store/NewsletterSection";
import CheckoutModal from "@/components/store/CheckoutModal";
import ResinWaveDivider from "@/components/store/ResinWaveDivider";
import StoreReveal from "@/components/store/StoreReveal";
import { getPublishedProducts, getStoreCategories } from "@/lib/catalog-repo";

export const dynamic = "force-dynamic";

export default async function Home() {
  const [products, categories] = await Promise.all([
    getPublishedProducts(),
    getStoreCategories(false),
  ]);

  return (
    <>
      <HeroSection />
      <ResinWaveDivider />
      <StoreReveal>
        <AboutSection />
      </StoreReveal>
      <ResinWaveDivider fillColor="#f6efe4" />
      <StoreReveal delay={0.06}>
        <ProductShowcase products={products} categories={categories} />
      </StoreReveal>
      <StoreReveal delay={0.1}>
        <NewsletterSection />
      </StoreReveal>
      <CheckoutModal />
    </>
  );
}
