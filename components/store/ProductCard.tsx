"use client";
import React, { useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Product } from "@/lib/types";
import { useCartWishlist } from "@/context/CartWishlistContext";
import { formatPKR } from "@/lib/pricing";
import ResinImage from "@/components/store/StoreResinImage";
import {
  HiOutlineHeart,
  HiHeart,
  HiStar,
  HiOutlineShoppingBag,
  HiCheck,
  HiOutlineEye,
} from "react-icons/hi";

interface ProductCardProps {
  product: Product;
}

const HEART_PETALS = [
  { id: "northwest", x: -13, y: -14, rotate: -35 },
  { id: "northeast", x: 13, y: -14, rotate: 35 },
  { id: "south", x: 0, y: 17, rotate: 0 },
];

export default function ProductCard({ product }: ProductCardProps) {
  const { toggleWishlist, isInWishlist, addToCart, setQuickViewProduct } =
    useCartWishlist();
  const reduceMotion = useReducedMotion();
  const [adding, setAdding] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const [petalBurst, setPetalBurst] = useState(0);
  const addLock = React.useRef(false);
  const isWished = isInWishlist(product.id);
  const heroImage = product.images?.[0] || {
    src: product.primaryImage,
    alt: product.name,
  };

  const handleQuickAdd = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (product.stockStatus === "Sold Out" || addLock.current) return;
    addLock.current = true;
    setAdding(true);
    const sourceImage = e.currentTarget.closest("article")?.querySelector("img");
    const origin = sourceImage instanceof HTMLElement ? sourceImage : e.currentTarget;
    window.setTimeout(() => {
      addToCart(product, 1, undefined, undefined, undefined, origin);
      setAdding(false);
      setJustAdded(true);
      window.setTimeout(() => {
        setJustAdded(false);
        addLock.current = false;
      }, 1500);
    }, 180);
  };

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-[#ede5d8] bg-white shadow-sm transition-transform duration-300 hover:-translate-y-1">
      {/* Image */}
      <div className="product-card-image relative aspect-square overflow-hidden bg-[#f6efe4]">
        <Link
          href={`/products/${product.id}`}
          className="block w-full h-full cursor-pointer"
          aria-label={`View ${product.name}`}
        >
          <ResinImage
            src={heroImage.src}
            alt={heroImage.alt}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover group-hover:scale-[1.04] transition-transform duration-500 ease-out"
          />
        </Link>

        {/* Wishlist button */}
        <motion.button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            if (!isWished) setPetalBurst((value) => value + 1);
            toggleWishlist(product.id);
          }}
          whileTap={{ scale: 0.9 }}
          animate={{ scale: isWished ? [1, 1.24, 1] : 1 }}
          transition={{ duration: 0.28 }}
          className="absolute top-3 right-3 min-h-11 min-w-11 rounded-full bg-white/95 flex items-center justify-center shadow-sm hover:bg-white transition-colors cursor-pointer z-10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47]"
          aria-label={isWished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          aria-pressed={isWished}
        >
          {isWished ? (
            <HiHeart className="w-4 h-4 text-[#a86c63] fill-current" />
          ) : (
            <HiOutlineHeart className="w-4 h-4 text-[#5e5850]" />
          )}
          <AnimatePresence>
            {petalBurst > 0 && !reduceMotion && (
              <motion.span
                key={petalBurst}
                className="resin-petal-burst"
                initial={{ opacity: 1 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.42 }}
                aria-hidden="true"
              >
                {HEART_PETALS.map((petal) => (
                  <motion.span
                    key={petal.id}
                    className="product-card-petal"
                    initial={{ opacity: 0, x: 0, y: 0, scale: 0.4 }}
                    animate={{ opacity: [0, 1, 0], x: petal.x, y: petal.y, scale: [0.4, 1, 0.7], rotate: petal.rotate }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.38, ease: [0.22, 1, 0.36, 1] }}
                  />
                ))}
              </motion.span>
            )}
          </AnimatePresence>
        </motion.button>

        {/* Quick View + Add to Cart Bar (always visible on mobile/touch, hover/focus reveal on desktop) */}
        <div className="absolute bottom-3 left-3 right-3 flex items-center gap-2 opacity-100 translate-y-0 md:opacity-0 md:translate-y-2 md:group-hover:opacity-100 md:group-hover:translate-y-0 md:group-focus-within:opacity-100 md:group-focus-within:translate-y-0 transition-all duration-200 z-10">
          <button
            type="button"
            onClick={(e) => {
              e.preventDefault();
              e.stopPropagation();
              setQuickViewProduct(product);
            }}
            aria-label={`Quick view ${product.name}`}
            className="min-h-11 min-w-11 shrink-0 rounded-xl bg-white/95 text-[#1d4b47] border border-[#c98f86]/25 flex items-center justify-center shadow-sm hover:bg-white active:scale-95 transition-all cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47]"
          >
            <HiOutlineEye className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={handleQuickAdd}
            disabled={product.stockStatus === "Sold Out" || adding || justAdded}
            className={`resin-primary resin-ripple flex-1 rounded-xl px-3 py-2.5 text-xs font-semibold shadow-sm transition-all duration-200 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              justAdded
                ? "bg-[#2c6863] text-white"
                : "bg-[#1d4b47] text-[#f6efe4] hover:bg-[#123330]"
            }`}
          >
            {adding ? (
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#dfbf83]" aria-label="Adding to cart" />
            ) : justAdded ? (
              <>
                <HiCheck className="w-3.5 h-3.5" />
                Added
              </>
            ) : (
              <>
                <HiOutlineShoppingBag className="w-3.5 h-3.5" />
                Add to Cart
              </>
            )}
          </button>
        </div>
      </div>

      {/* Info */}
      <div className="p-4 flex flex-col gap-2 flex-1">
        {/* Subcategory / Type */}
        <span className="text-[11px] uppercase tracking-[0.16em] text-[#87622c] font-semibold">
          {product.subcategory}
        </span>

        {/* Name */}
        <Link href={`/products/${product.id}`} className="cursor-pointer">
          <h3 className="font-serif text-sm font-bold text-[#1d4b47] leading-snug line-clamp-2 hover:text-[#87622c] transition-colors">
            {product.name}
          </h3>
        </Link>

        {/* Tagline */}
        <p className="text-xs text-[#645e56] line-clamp-1 leading-relaxed">
          {product.tagline}
        </p>

        {/* Footer row */}
        <div className="flex items-center justify-between mt-auto pt-2 border-t border-[#f0e8dc]">
          {/* Price */}
          <div className="flex items-baseline gap-1.5">
            <span className="font-bold text-[#1d4b47] text-sm">
              {formatPKR(product.price)}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-[#645e56] line-through">
                {formatPKR(product.originalPrice)}
              </span>
            )}
          </div>

          {/* Rating */}
          <div className="flex items-center gap-0.5 text-xs text-[#5e5850]">
            <HiStar className="w-3.5 h-3.5 text-[#a97f43] fill-current" />
            <span className="font-medium">{product.rating.toFixed(1)}</span>
          </div>
        </div>

        {/* Badge */}
        {(product.isBestseller || product.isNewArrival || product.stockStatus === "Made to Order") && (
          <div className="pt-1 flex flex-wrap gap-1.5">
            {product.isBestseller && (
              <span className="text-[11px] font-semibold text-[#1d4b47] bg-[#1d4b47]/10 px-2.5 py-0.5 rounded-full">
                Bestseller
              </span>
            )}
            {product.isNewArrival && (
              <span className="text-[11px] font-semibold text-[#87622c] bg-[#dfbf83]/25 px-2.5 py-0.5 rounded-full">
                New
              </span>
            )}
            {!product.isBestseller && !product.isNewArrival && product.stockStatus === "Made to Order" && (
              <span className="text-[11px] font-semibold text-[#8c5249] bg-[#c98f86]/15 px-2.5 py-0.5 rounded-full">
                Made to Order
              </span>
            )}
          </div>
        )}
      </div>
    </article>
  );
}
