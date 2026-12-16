"use client";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { Product } from "@/lib/types";
import { useCartWishlist } from "@/context/CartWishlistContext";
import { formatPKR } from "@/lib/pricing";
import { getCategoryLabel } from "@/lib/categories";
import ResinImage from "@/components/store/StoreResinImage";
import AnimatedPrice from "@/components/ui/AnimatedPrice";
import ProductCard from "@/components/store/ProductCard";
import CheckoutModal from "@/components/store/CheckoutModal";
import {
  HiOutlineHeart, HiHeart, HiStar, HiOutlineShoppingBag,
  HiCheck, HiArrowLeft, HiOutlineTruck, HiOutlineShieldCheck,
  HiChevronLeft, HiChevronRight
} from "react-icons/hi";
import { motion, AnimatePresence } from "framer-motion";

interface Props {
  product: Product;
  related: Product[];
}

export default function ProductDetailClient({ product, related }: Props) {
  const { addToCart, toggleWishlist, isInWishlist, addRecentlyViewed } = useCartWishlist();

  const gallery = React.useMemo(() => {
    if (product.images && product.images.length > 0) {
      return product.images;
    }
    return [
      {
        id: `${product.id}-primary`,
        src: product.primaryImage,
        alt: `${product.name} — ${product.tagline}`,
      },
    ];
  }, [product]);

  const [selectedImageId, setSelectedImageId] = useState<string>(gallery[0]?.id ?? "");
  const [selectedSize, setSelectedSize] = useState(product.sizeOptions?.[0]?.name || "");
  const [quantity, setQuantity] = useState(1);
  const [added, setAdded] = useState(false);
  const [adding, setAdding] = useState(false);
  const [showMobileSticky, setShowMobileSticky] = useState(false);
  const touchStartX = React.useRef<number | null>(null);
  const mainAddButtonRef = useRef<HTMLButtonElement>(null);
  const addLock = useRef(false);

  const isWished = isInWishlist(product.id);
  const activeIndex = Math.max(
    0,
    gallery.findIndex((img) => img.id === selectedImageId)
  );
  const activeImage = gallery[activeIndex] ?? gallery[0];

  const currentPrice = product.price + (product.sizeOptions?.find(s => s.name === selectedSize)?.priceDelta || 0);

  useEffect(() => {
    addRecentlyViewed(product.id);
  }, [product.id, addRecentlyViewed]);

  useEffect(() => {
    const button = mainAddButtonRef.current;
    if (!button || typeof IntersectionObserver === "undefined") return;
    let wasVisible = false;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          wasVisible = true;
          setShowMobileSticky(false);
          return;
        }
        if (wasVisible) setShowMobileSticky(true);
      },
      { threshold: 0.15 }
    );
    observer.observe(button);
    return () => observer.disconnect();
  }, []);

  const handleAddToCart = (event: React.MouseEvent<HTMLButtonElement>) => {
    if (addLock.current || product.stockStatus === "Sold Out") return;
    addLock.current = true;
    setAdding(true);
    const origin = event.currentTarget;
    window.setTimeout(() => {
      addToCart(product, quantity, selectedSize || undefined, undefined, undefined, origin);
      setAdding(false);
      setAdded(true);
      window.setTimeout(() => {
        setAdded(false);
        addLock.current = false;
      }, 1500);
    }, 180);
  };

  const prevImg = () => {
    if (gallery.length <= 1) return;
    const prevIdx = (activeIndex - 1 + gallery.length) % gallery.length;
    setSelectedImageId(gallery[prevIdx].id);
  };

  const nextImg = () => {
    if (gallery.length <= 1) return;
    const nextIdx = (activeIndex + 1) % gallery.length;
    setSelectedImageId(gallery[nextIdx].id);
  };

  const handleGalleryKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (gallery.length <= 1) return;
    if (e.key === "ArrowLeft") {
      e.preventDefault();
      prevImg();
    } else if (e.key === "ArrowRight") {
      e.preventDefault();
      nextImg();
    }
  };

  const handleTouchStart = (e: React.TouchEvent<HTMLDivElement>) => {
    if (gallery.length <= 1) return;
    touchStartX.current = e.touches[0]?.clientX ?? null;
  };

  const handleTouchEnd = (e: React.TouchEvent<HTMLDivElement>) => {
    if (gallery.length <= 1 || touchStartX.current === null) return;
    const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
    const delta = endX - touchStartX.current;
    touchStartX.current = null;
    if (Math.abs(delta) >= 40) {
      if (delta > 0) prevImg();
      else nextImg();
    }
  };

  return (
    <>
      <div className="min-h-screen bg-[#fdfaf6]">
        {/* Breadcrumb */}
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-2">
          <div className="flex items-center gap-2 text-xs text-[#736d65]">
            <Link href="/" className="hover:text-[#1d4b47] transition-colors">Home</Link>
            <span>/</span>
            <Link href="/products" className="hover:text-[#1d4b47] transition-colors">Collection</Link>
            <span>/</span>
            <span className="text-[#1d4b47] font-medium truncate max-w-[200px]">{product.name}</span>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16">
            {/* LEFT — Image Gallery */}
            <div
              className="flex flex-col gap-4 focus:outline-none"
              tabIndex={gallery.length > 1 ? 0 : undefined}
              onKeyDown={handleGalleryKeyDown}
              aria-label={`${product.name} image gallery`}
            >
              {/* Main Image */}
              <div
                onTouchStart={handleTouchStart}
                onTouchEnd={handleTouchEnd}
                className="relative aspect-square rounded-3xl overflow-hidden bg-[#f6efe4] border border-[#dfbf83]/30 shadow-lg touch-pan-y"
              >
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeImage.id}
                    className="w-full h-full"
                    initial={{ opacity: 0, scale: 1.02 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.3 }}
                  >
                    <ResinImage
                      src={activeImage.src}
                      alt={activeImage.alt}
                      sizes="(max-width: 1024px) 100vw, 50vw"
                      priority
                      className="object-cover"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Nav Arrows — hidden when only 1 image */}
                {gallery.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={prevImg}
                      aria-label="Previous product image"
                      className="absolute left-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 shadow flex items-center justify-center text-[#1d4b47] hover:bg-white transition-colors cursor-pointer"
                    >
                      <HiChevronLeft className="w-5 h-5" />
                    </button>
                    <button
                      type="button"
                      onClick={nextImg}
                      aria-label="Next product image"
                      className="absolute right-3 top-1/2 -translate-y-1/2 w-9 h-9 rounded-full bg-white/90 shadow flex items-center justify-center text-[#1d4b47] hover:bg-white transition-colors cursor-pointer"
                    >
                      <HiChevronRight className="w-5 h-5" />
                    </button>
                  </>
                )}

                {/* Badges */}
                <div className="absolute top-4 left-4 flex flex-col gap-1.5">
                  {product.isBestseller && (
                    <span className="px-3 py-1 bg-[#1d4b47] text-[#f6efe4] text-xs font-semibold tracking-wide uppercase rounded-full">Best Seller</span>
                  )}
                  {product.isNewArrival && (
                    <span className="px-3 py-1 bg-[#a97f43] text-white text-xs font-semibold tracking-wide uppercase rounded-full">New Arrival</span>
                  )}
                </div>
              </div>

              {/* Thumbnails — hidden when only 1 image */}
              {gallery.length > 1 && (
                <div className="grid grid-cols-5 gap-2">
                  {gallery.map((img) => (
                    <button
                      key={img.id}
                      type="button"
                      onClick={() => setSelectedImageId(img.id)}
                      aria-label={`View ${img.alt}`}
                      aria-pressed={activeImage.id === img.id}
                      className={`aspect-square rounded-xl overflow-hidden border-2 transition-all cursor-pointer ${
                        activeImage.id === img.id
                          ? "border-[#a97f43] shadow-md scale-[1.04]"
                          : "border-transparent opacity-60 hover:opacity-90"
                      }`}
                    >
                      <ResinImage
                        src={img.src}
                        alt={img.alt}
                        sizes="120px"
                        className="object-cover"
                      />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* RIGHT — Product Info */}
            <div className="flex flex-col gap-6">
              {/* Category & Rating */}
              <div className="flex items-center justify-between gap-4 flex-wrap">
                <div className="flex items-center gap-2 text-xs uppercase tracking-[0.2em] font-semibold text-[#a97f43]">
                  <Link href={`/products?category=${product.category}`} className="hover:text-[#1d4b47] transition-colors">
                    {getCategoryLabel(product.category)}
                  </Link>
                  <span aria-hidden="true">/</span>
                  <span>{product.subcategory}</span>
                </div>
                <div className="flex items-center gap-1.5 text-sm">
                  <div className="flex items-center gap-0.5">
                    {[1,2,3,4,5].map(s => (
                      <HiStar key={s} className={`w-4 h-4 ${s <= Math.round(product.rating) ? "text-[#a97f43] fill-current" : "text-[#736d65]/30"}`} />
                    ))}
                  </div>
                  <span className="font-semibold text-[#1d4b47]">{product.rating.toFixed(2)}</span>
                  <span className="text-[#736d65]">({product.reviewsCount} reviews)</span>
                </div>
              </div>

              {/* Title */}
              <div>
                <h1 className="font-serif text-3xl sm:text-4xl font-bold text-[#1d4b47] leading-tight mb-2">
                  {product.name}
                </h1>
                <p className="text-[#736d65] leading-relaxed text-sm">{product.tagline}</p>
              </div>

              {/* Price */}
              <div className="flex items-baseline gap-3">
                <AnimatedPrice
                  amount={currentPrice}
                  className="font-serif text-3xl font-bold text-[#1d4b47]"
                />
                {product.originalPrice && (
                  <span className="text-base text-[#736d65] line-through">
                    {formatPKR(product.originalPrice + (product.sizeOptions?.find(s=>s.name===selectedSize)?.priceDelta||0))}
                  </span>
                )}
                {product.originalPrice && (
                  <span className="text-xs font-semibold text-white bg-[#c98f86] px-2 py-1 rounded-full">
                    {Math.round((1 - product.price / product.originalPrice) * 100)}% OFF
                  </span>
                )}
              </div>

              {/* Stock Status */}
              <div className="flex items-center gap-2">
                <span className={`w-2.5 h-2.5 rounded-full ${
                  product.stockStatus === "In Stock" ? "bg-green-500" :
                  product.stockStatus === "Made to Order" ? "bg-[#a97f43]" : "bg-red-400"
                }`} />
                <span className={`text-sm font-semibold ${
                  product.stockStatus === "In Stock" ? "text-green-700" :
                  product.stockStatus === "Made to Order" ? "text-[#a97f43]" : "text-red-500"
                }`}>{product.stockStatus}</span>
                <span className="text-xs text-[#736d65]">· {product.leadTime}</span>
              </div>

              {/* Size Options */}
              {product.sizeOptions && product.sizeOptions.length > 0 && (
                <div>
                  <h4 className="text-sm font-semibold text-[#1d4b47] mb-2">Size</h4>
                  <div className="flex flex-col gap-2">
                    {product.sizeOptions.map((opt) => (
                      <button
                        key={opt.name}
                        onClick={() => setSelectedSize(opt.name)}
                        className={`flex items-center justify-between px-4 py-3 rounded-xl border text-sm transition-all ${
                          selectedSize === opt.name
                            ? "border-[#1d4b47] bg-[#1d4b47]/5 text-[#1d4b47] font-semibold"
                            : "border-[#c98f86]/25 text-[#736d65] hover:border-[#1d4b47]/40"
                        }`}
                      >
                        <div className="text-left">
                          <span className="font-medium">{opt.name}</span>
                          <span className="text-[#736d65] text-xs ml-2">{opt.dimension}</span>
                        </div>
                        {opt.priceDelta > 0 && (
                          <span className="text-xs font-semibold text-[#a97f43]">+{formatPKR(opt.priceDelta)}</span>
                        )}
                        {selectedSize === opt.name && <HiCheck className="w-4 h-4 text-[#1d4b47] shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Quantity + Add to Cart */}
              <div className="flex gap-3">
                <div className="flex items-center border border-[#c98f86]/30 rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity(q => Math.max(1, q - 1))}
                    disabled={quantity <= 1}
                    aria-label="Decrease quantity"
                    className="w-11 h-12 flex items-center justify-center text-[#736d65] hover:bg-[#f6efe4] disabled:opacity-40 disabled:cursor-not-allowed transition-colors text-lg font-bold cursor-pointer"
                  >
                    −
                  </button>
                  <span className="w-10 text-center font-semibold text-[#1d4b47]">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity(q => q + 1)}
                    aria-label="Increase quantity"
                    className="w-11 h-12 flex items-center justify-center text-[#736d65] hover:bg-[#f6efe4] transition-colors text-lg font-bold cursor-pointer"
                  >
                    +
                  </button>
                </div>
                <button
                  ref={mainAddButtonRef}
                  type="button"
                  onClick={handleAddToCart}
                  disabled={product.stockStatus === "Sold Out" || adding || added}
                  className={`resin-primary resin-ripple flex-1 flex items-center justify-center gap-2 py-3.5 rounded-xl font-bold text-sm transition-all duration-300 shadow-md hover:shadow-lg active:scale-[0.99] cursor-pointer ${
                    added
                      ? "bg-[#2c6863] text-white"
                      : "bg-[#1d4b47] text-[#f6efe4] hover:bg-[#123330] resin-shimmer"
                  } disabled:opacity-40 disabled:cursor-not-allowed`}
                >
                  {adding ? (
                    <span className="h-2 w-2 animate-pulse rounded-full bg-[#dfbf83]" aria-label="Adding to cart" />
                  ) : added ? (
                    <><HiCheck className="w-5 h-5" /> Added to Cart</>
                  ) : (
                    <><HiOutlineShoppingBag className="w-5 h-5" /> Add to Cart · {formatPKR(currentPrice * quantity)}</>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => toggleWishlist(product.id)}
                  aria-label={isWished ? "Remove from wishlist" : "Add to wishlist"}
                  aria-pressed={isWished}
                  className={`w-12 h-12 rounded-xl border flex items-center justify-center transition-all active:scale-95 cursor-pointer ${
                    isWished
                      ? "bg-[#c98f86]/15 border-[#c98f86] text-[#a86c63]"
                      : "border-[#c98f86]/30 text-[#736d65] hover:text-[#a86c63] hover:border-[#c98f86]"
                  }`}
                >
                  {isWished ? <HiHeart className="w-5 h-5 fill-current" /> : <HiOutlineHeart className="w-5 h-5" />}
                </button>
              </div>

              {/* Trust Badges */}
              <div className="grid grid-cols-2 gap-3">
                {[
                  { icon: HiOutlineTruck, text: `Free shipping over Rs. 4,000 · ${product.leadTime}` },
                  { icon: HiOutlineShieldCheck, text: "Verified handcrafted quality guarantee" },
                ].map(({ icon: Icon, text }) => (
                  <div key={text} className="flex items-start gap-2 bg-[#f6efe4]/60 rounded-xl p-3 border border-[#c98f86]/15">
                    <Icon className="w-4 h-4 text-[#1d4b47] shrink-0 mt-0.5" />
                    <span className="text-xs text-[#736d65] leading-snug">{text}</span>
                  </div>
                ))}
              </div>

              {/* Description */}
              <div className="border-t border-[#c98f86]/15 pt-5">
                <h3 className="font-semibold text-[#1d4b47] mb-2 text-sm">About This Piece</h3>
                <p className="text-sm text-[#736d65] leading-relaxed">{product.description}</p>
              </div>

              {/* Artisan Story */}
              <div className="bg-[#1d4b47]/5 rounded-2xl p-4 border border-[#1d4b47]/10">
                <h4 className="text-xs font-semibold text-[#a97f43] uppercase tracking-wider mb-2">Artisan&apos;s Note</h4>
                <p className="text-sm text-[#736d65] leading-relaxed italic">&ldquo;{product.artisanStory}&rdquo;</p>
              </div>

              {/* Specs */}
              <div className="border-t border-[#c98f86]/15 pt-5">
                <h3 className="font-semibold text-[#1d4b47] mb-3 text-sm">Specifications</h3>
                <div className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm">
                  {Object.entries(product.specs).map(([key, val]) => (
                    <div key={key} className="flex flex-col">
                      <span className="text-[11px] uppercase tracking-wider text-[#a97f43] font-semibold">{key.replace(/([A-Z])/g, ' $1').trim()}</span>
                      <span className="text-[#232220] font-medium text-xs">{val}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Care Instructions */}
              <div className="border-t border-[#c98f86]/15 pt-5">
                <h3 className="font-semibold text-[#1d4b47] mb-2 text-sm">Care Instructions</h3>
                <ul className="space-y-1.5">
                  {product.careInstructions.map((inst) => (
                    <li key={inst} className="flex items-start gap-2 text-xs text-[#736d65]">
                      <span className="text-[#a97f43] font-bold mt-0.5">·</span>
                      {inst}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Reviews Section */}
          {product.reviews.length > 0 && (
            <div className="mt-20 border-t border-[#c98f86]/15 pt-12">
              <h2 className="font-serif text-3xl font-bold text-[#1d4b47] mb-8">
                Customer Reviews <span className="text-[#a97f43]">({product.reviewsCount})</span>
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {product.reviews.map((review) => (
                  <div key={review.id} className="bg-white rounded-2xl p-6 border border-[#c98f86]/15 shadow-sm">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-2">
                        <div className="w-9 h-9 rounded-full bg-[#1d4b47] text-[#f6efe4] font-bold text-sm flex items-center justify-center">
                          {review.author.charAt(0)}
                        </div>
                        <div>
                          <p className="font-semibold text-sm text-[#1d4b47]">{review.author}</p>
                          <p className="text-[11px] text-[#736d65]">{review.location}</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-0.5 justify-end">
                          {[1,2,3,4,5].map(s => (
                            <HiStar key={s} className={`w-3.5 h-3.5 ${s <= review.rating ? "text-[#a97f43] fill-current" : "text-[#736d65]/20"}`} />
                          ))}
                        </div>
                        <p className="text-[10px] text-[#736d65] mt-0.5">{review.date}</p>
                      </div>
                    </div>
                    {review.verifiedPurchase && (
                      <span className="inline-flex items-center gap-1 text-[10px] font-medium text-green-700 bg-green-50 px-2 py-0.5 rounded-full mb-2 border border-green-200">
                        <HiCheck className="w-3 h-3" /> Verified Purchase
                      </span>
                    )}
                    <p className="text-sm text-[#736d65] leading-relaxed italic">&ldquo;{review.comment}&rdquo;</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Related Products */}
          {related.length > 0 && (
            <div className="mt-20 border-t border-[#c98f86]/15 pt-12">
              <h2 className="font-serif text-3xl font-bold text-[#1d4b47] mb-8">You Might Also Love</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {related.map((p) => (
                  <ProductCard key={p.id} product={p} />
                ))}
              </div>
            </div>
          )}

          {/* Back Link */}
          <div className="mt-12 pb-20 lg:pb-0">
            <Link href="/products" className="inline-flex items-center gap-2 text-sm text-[#736d65] hover:text-[#1d4b47] transition-colors">
              <HiArrowLeft className="w-4 h-4" /> Back to Collection
            </Link>
          </div>
        </div>
      </div>

      {/* Mobile Sticky Add to Cart Bar */}
      {showMobileSticky && <div className="lg:hidden fixed bottom-0 inset-x-0 z-30 bg-[#fdfaf6]/95 backdrop-blur-md border-t border-[#c98f86]/25 px-4 pt-3 pb-[max(env(safe-area-inset-bottom),0.75rem)] flex items-center justify-between gap-3 shadow-lg">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[#1d4b47] truncate">{product.name}</p>
          <p className="text-sm font-bold text-[#87622c]">{formatPKR(currentPrice * quantity)}</p>
        </div>
        <button
          type="button"
          onClick={handleAddToCart}
          disabled={product.stockStatus === "Sold Out" || adding || added}
          className={`resin-primary resin-ripple px-5 py-3 rounded-xl font-bold text-xs flex items-center gap-1.5 shrink-0 shadow-md active:scale-[0.98] transition-all cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed ${
            added ? "bg-[#2c6863] text-white" : "bg-[#1d4b47] text-[#f6efe4]"
          }`}
        >
          {adding ? (
            <span className="h-2 w-2 animate-pulse rounded-full bg-[#dfbf83]" aria-label="Adding to cart" />
          ) : added ? (
            <>
              <HiCheck className="w-4 h-4" /> Added
            </>
          ) : (
            <>
              <HiOutlineShoppingBag className="w-4 h-4" /> Add to Cart
            </>
          )}
        </button>
      </div>}
      <CheckoutModal />
    </>
  );
}


