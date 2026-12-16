"use client";

import React, { useMemo, useSyncExternalStore } from "react";
import Link from "next/link";
import { useCartWishlist } from "@/context/CartWishlistContext";
import { Product } from "@/lib/types";
import ProductCard from "@/components/store/ProductCard";
import CheckoutModal from "@/components/store/CheckoutModal";
import {
  HiOutlineHeart,
  HiArrowRight,
  HiOutlineShoppingBag,
  HiTrash,
} from "react-icons/hi";
import { motion } from "framer-motion";

const emptySubscribe = () => () => {};

export default function WishlistClient({ products }: { products: Product[] }) {
  const { wishlist, toggleWishlist, addToCart, cartWishlistLoaded } = useCartWishlist();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const wishedProducts = useMemo(() => {
    return wishlist
      .map((id) => products.find((p) => p.id === id || p.slug === id))
      .filter((p): p is Product => p !== undefined);
  }, [wishlist, products]);

  if (!mounted || !cartWishlistLoaded) {
    return (
      <div className="min-h-screen bg-[#fdfaf6] px-4 py-16" aria-busy="true" aria-label="Loading favourites">
        <div className="mx-auto max-w-7xl animate-pulse space-y-8">
          <div className="mx-auto h-10 w-64 rounded-full bg-[#1d4b47]/10" />
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {["first", "second", "third", "fourth"].map((skeleton) => (
              <div key={`favourites-skeleton-${skeleton}`} className="space-y-3">
                <div className="aspect-square rounded-2xl bg-[#1d4b47]/10" />
                <div className="h-4 w-3/4 rounded bg-[#1d4b47]/10" />
                <div className="h-4 w-1/2 rounded bg-[#1d4b47]/10" />
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-screen bg-[#fdfaf6]">
        <div className="bg-gradient-to-b from-[#f6efe4] to-[#fdfaf6] py-14 px-4 sm:px-6 text-center">
          <span className="text-xs uppercase tracking-[0.25em] text-[#87622c] font-semibold">
            Your Curation
          </span>
          <h1 className="font-serif text-4xl sm:text-5xl font-bold text-[#1d4b47] mt-2 mb-2 flex items-center justify-center gap-3">
            <HiOutlineHeart className="w-9 h-9 text-[#c98f86]" />
            My Favourites
          </h1>
          <p className="text-[#736d65] text-sm">
            {wishedProducts.length === 0
              ? "Your favourites list is empty — start saving pieces you love."
              : `${wishedProducts.length} piece${wishedProducts.length > 1 ? "s" : ""} saved`}
          </p>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-24">
          {wishedProducts.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 gap-6 text-center">
              <div className="w-24 h-24 rounded-full bg-[#f6efe4] border border-[#c98f86]/20 flex items-center justify-center">
                <HiOutlineHeart className="w-10 h-10 text-[#c98f86]" />
              </div>
              <div>
                <h2 className="font-serif text-2xl font-bold text-[#1d4b47] mb-2">
                  Nothing saved yet
                </h2>
                <p className="text-sm text-[#736d65]">
                  Tap the heart icon on any piece to save it here.
                </p>
              </div>
              <Link
                href="/products"
                className="inline-flex items-center gap-2 bg-[#1d4b47] text-[#f6efe4] px-7 py-3.5 rounded-full font-semibold text-sm hover:bg-[#123330] transition-colors shadow-md cursor-pointer"
              >
                Shop Collection <HiArrowRight className="w-4 h-4" />
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {wishedProducts.map((product, i) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.05 }}
                  className="flex flex-col gap-2"
                >
                  <ProductCard product={product} />
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        addToCart(product, 1);
                        toggleWishlist(product.id);
                      }}
                      className="flex-1 py-2.5 px-3 rounded-xl bg-[#1d4b47] text-[#f6efe4] text-xs font-semibold hover:bg-[#123330] transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <HiOutlineShoppingBag className="w-3.5 h-3.5" />
                      Move to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      aria-label={`Remove ${product.name} from favourites`}
                      className="px-3 py-2.5 rounded-xl border border-[#c98f86]/35 text-[#8c5249] hover:bg-[#f7ebe8] text-xs font-semibold flex items-center gap-1 cursor-pointer"
                    >
                      <HiTrash className="w-3.5 h-3.5" />
                      Remove
                    </button>
                  </div>
                </motion.div>
              ))}
            </div>
          )}
        </div>
      </div>
      <CheckoutModal />
    </>
  );
}
