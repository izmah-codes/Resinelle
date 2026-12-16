"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useCartWishlist } from "@/context/CartWishlistContext";
import { Product } from "@/lib/types";
import { getCategoryLabel } from "@/lib/categories";
import { formatPKR } from "@/lib/pricing";
import Modal from "@/components/ui/Modal";
import ResinImage from "@/components/store/StoreResinImage";
import {
  HiOutlineShoppingBag,
  HiCheck,
  HiOutlineHeart,
  HiHeart,
  HiArrowRight,
  HiPlus,
  HiMinus,
  HiChevronLeft,
  HiChevronRight,
} from "react-icons/hi";

function QuickViewContent({
  product,
  onClose,
}: {
  product: Product;
  onClose: () => void;
}) {
  const { addToCart, toggleWishlist, isInWishlist } = useCartWishlist();
  const [selectedSize, setSelectedSize] = useState(
    product.sizeOptions?.[0]?.name || ""
  );
  const [selectedColor, setSelectedColor] = useState(product.availableColors?.[0] || "");
  const [quantity, setQuantity] = useState(1);
  const [activeImageIndex, setActiveImageIndex] = useState(0);
  const [adding, setAdding] = useState(false);
  const [added, setAdded] = useState(false);
  const addLock = React.useRef(false);

  const isWished = isInWishlist(product.id);
  const priceDelta =
    product.sizeOptions?.find((s) => s.name === selectedSize)?.priceDelta || 0;
  const activePrice = product.price + priceDelta;
  const gallery = product.images?.length ? product.images : [{
    id: `${product.id}-primary`,
    src: product.primaryImage,
    alt: product.name,
  }];
  const heroImage = gallery[activeImageIndex] || gallery[0];

  const handleAdd = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (addLock.current || product.stockStatus === "Sold Out") return;
    addLock.current = true;
    setAdding(true);
    const origin = event.currentTarget.closest('[role="dialog"]')?.querySelector("img") ?? event.currentTarget;
    window.setTimeout(() => {
      addToCart(product, quantity, selectedSize || undefined, undefined, selectedColor || undefined, origin);
      setAdding(false);
      setAdded(true);
      window.setTimeout(() => {
        setAdded(false);
        addLock.current = false;
      }, 1500);
    }, 180);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2">
      <div>
        <div className="relative h-[30dvh] min-h-[180px] max-h-[260px] bg-[#f6efe4] md:aspect-auto md:h-[70vh] md:max-h-[600px] md:min-h-[380px]">
          <ResinImage
            src={heroImage.src}
            alt={heroImage.alt}
            sizes="(max-width: 768px) 100vw, 384px"
            className="object-cover"
          />
          {gallery.length > 1 && (
            <>
              <button type="button" onClick={() => setActiveImageIndex((index) => (index - 1 + gallery.length) % gallery.length)} aria-label="Previous image" className="absolute left-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#1d4b47] shadow hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47]">
                <HiChevronLeft className="h-5 w-5" />
              </button>
              <button type="button" onClick={() => setActiveImageIndex((index) => (index + 1) % gallery.length)} aria-label="Next image" className="absolute right-3 top-1/2 flex h-11 w-11 -translate-y-1/2 items-center justify-center rounded-full bg-white/95 text-[#1d4b47] shadow hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47]">
                <HiChevronRight className="h-5 w-5" />
              </button>
            </>
          )}
        </div>
        {gallery.length > 1 && (
          <div className="grid grid-cols-5 gap-2 p-3">
            {gallery.map((image, index) => (
              <button key={image.id} type="button" onClick={() => setActiveImageIndex(index)} aria-label={`View ${image.alt}`} aria-pressed={activeImageIndex === index} className={`relative aspect-square overflow-hidden rounded-lg border-2 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47] ${activeImageIndex === index ? "border-[#1d4b47]" : "border-transparent opacity-70 hover:opacity-100"}`}>
                <ResinImage src={image.src} alt={image.alt} sizes="90px" className="object-cover" />
              </button>
            ))}
          </div>
        )}
      </div>

      <div className="flex flex-col gap-4 p-5 sm:p-7">
        <div className="flex items-center justify-between gap-2">
          <span className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#87622c]">
            {product.categoryName || getCategoryLabel(product.category)} · {product.subcategory}
          </span>
        </div>

        <div>
          <h3 className="font-serif text-2xl font-bold text-[#1d4b47] leading-snug">
            {product.name}
          </h3>
          <p className="text-xs text-[#736d65] mt-1.5 leading-relaxed">
            {product.tagline}
          </p>
        </div>

        <div className="flex items-baseline gap-2.5">
          <span className="font-serif text-2xl font-bold text-[#1d4b47]">
            {formatPKR(activePrice)}
          </span>
          {product.originalPrice && (
            <span className="text-sm text-[#736d65] line-through">
              {formatPKR(product.originalPrice + priceDelta)}
            </span>
          )}
        </div>

        <div className="text-xs text-[#736d65]">
          <span className="font-semibold text-[#1d4b47]">{product.stockStatus}</span> ·{" "}
          {product.leadTime}
        </div>

        {product.sizeOptions && product.sizeOptions.length > 0 && (
          <div className="flex flex-col gap-1.5">
            <span className="text-xs font-semibold text-[#1d4b47]">Size</span>
            <div className="flex flex-col gap-1.5">
              {product.sizeOptions.map((opt) => (
                <button
                  key={opt.name}
                  type="button"
                  onClick={() => setSelectedSize(opt.name)}
                  className={`flex items-center justify-between px-3 py-2 rounded-xl border text-xs transition-all cursor-pointer ${
                    selectedSize === opt.name
                      ? "border-[#1d4b47] bg-[#1d4b47]/8 text-[#1d4b47] font-semibold"
                      : "border-[#c98f86]/25 text-[#736d65] hover:border-[#1d4b47]/40"
                  }`}
                >
                  <span>{opt.name}</span>
                  {opt.priceDelta > 0 && (
                    <span className="text-[#87622c] font-semibold">
                      +{formatPKR(opt.priceDelta)}
                    </span>
                  )}
                </button>
              ))}
            </div>
          </div>
        )}

        {product.availableColors && product.availableColors.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-semibold text-[#1d4b47]">Colour</p>
            <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a colour">
              {product.availableColors.map((colour) => (
                <button key={colour} type="button" aria-pressed={selectedColor === colour} onClick={() => setSelectedColor(colour)} className={`min-h-11 rounded-full border px-4 text-xs font-semibold transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47] ${selectedColor === colour ? "border-[#1d4b47] bg-[#1d4b47] text-white" : "border-[#c7b9a5] text-[#1d4b47] hover:border-[#1d4b47]"}`}>
                  {colour}
                </button>
              ))}
            </div>
          </div>
        )}

        <div className="flex items-center justify-between gap-3">
          <label htmlFor="quick-view-quantity" className="text-xs font-semibold text-[#1d4b47]">Quantity</label>
          <div className="flex items-center rounded-xl border border-[#c7b9a5]">
            <button type="button" onClick={() => setQuantity((value) => Math.max(1, value - 1))} disabled={quantity <= 1} aria-label="Decrease quantity" className="min-h-11 min-w-11 rounded-l-xl text-[#1d4b47] hover:bg-[#f6efe4] disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1d4b47]"><HiMinus className="mx-auto h-4 w-4" /></button>
            <input id="quick-view-quantity" type="number" min={1} max={99} inputMode="numeric" value={quantity} onChange={(event) => setQuantity(Math.max(1, Math.min(99, Number(event.target.value) || 1)))} className="w-12 border-0 bg-transparent text-center text-sm font-semibold text-[#1d4b47] focus:outline-none" />
            <button type="button" onClick={() => setQuantity((value) => Math.min(99, value + 1))} aria-label="Increase quantity" className="min-h-11 min-w-11 rounded-r-xl text-[#1d4b47] hover:bg-[#f6efe4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#1d4b47]"><HiPlus className="mx-auto h-4 w-4" /></button>
          </div>
        </div>

        <div className="mt-auto flex gap-2.5 pt-3">
          <button
            type="button"
            data-autofocus
            onClick={handleAdd}
            disabled={product.stockStatus === "Sold Out" || adding || added}
            className={`resin-primary resin-ripple flex-1 py-3 px-4 rounded-xl text-xs font-bold flex items-center justify-center gap-2 transition-all active:scale-[0.98] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
              added
                ? "bg-[#2c6863] text-white"
                : "bg-[#1d4b47] text-[#f6efe4] hover:bg-[#123330]"
            }`}
          >
            {adding ? (
              <span className="h-2 w-2 animate-pulse rounded-full bg-[#dfbf83]" aria-label="Adding to cart" />
            ) : added ? (
              <>
                <HiCheck className="w-4 h-4" /> Added to Cart
              </>
            ) : (
              <>
                <HiOutlineShoppingBag className="w-4 h-4" /> Add to Cart
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => toggleWishlist(product.id)}
            aria-label={isWished ? "Remove from favourites" : "Add to favourites"}
            className={`w-11 h-11 rounded-xl border flex items-center justify-center transition-all cursor-pointer ${
              isWished
                ? "bg-[#c98f86]/15 border-[#c98f86] text-[#a86c63]"
                : "border-[#c98f86]/30 text-[#736d65] hover:text-[#a86c63]"
            }`}
          >
            {isWished ? (
              <HiHeart className="w-5 h-5 fill-current" />
            ) : (
              <HiOutlineHeart className="w-5 h-5" />
            )}
          </button>
        </div>

        <Link
          href={`/products/${product.id}`}
          onClick={onClose}
          className="inline-flex min-h-11 items-center justify-center gap-1.5 rounded-lg text-xs font-semibold text-[#1d4b47] hover:text-[#654719] transition-colors pt-1 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47]"
        >
          View full piece details <HiArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

export default function QuickViewModal() {
  const { quickViewProduct, setQuickViewProduct } = useCartWishlist();

  return (
    <Modal
      isOpen={Boolean(quickViewProduct)}
      onClose={() => setQuickViewProduct(null)}
      ariaLabel={`Quick view for ${quickViewProduct?.name || "product"}`}
      maxWidthClass="sm:max-w-3xl"
      mobileCompact
    >
      {quickViewProduct && (
        <QuickViewContent
          key={quickViewProduct.id}
          product={quickViewProduct}
          onClose={() => setQuickViewProduct(null)}
        />
      )}
    </Modal>
  );
}
