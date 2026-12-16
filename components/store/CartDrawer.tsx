"use client";
import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import { useCartWishlist } from "@/context/CartWishlistContext";
import { formatPKR } from "@/lib/pricing";
import Modal from "@/components/ui/Modal";
import ResinImage from "@/components/store/StoreResinImage";
import AnimatedPrice from "@/components/ui/AnimatedPrice";
import {
  HiOutlineShoppingBag,
  HiPlus,
  HiMinus,
  HiTrash,
  HiOutlineTruck,
  HiTag,
  HiCheckCircle,
  HiArrowRight,
} from "react-icons/hi";

export default function CartDrawer() {
  const {
    cart,
    cartWishlistLoaded,
    isCartOpen,
    setIsCartOpen,
    removeFromCart,
    updateQuantity,
    shippingCities,
    subtotal,
    discountAmount,
    shippingFee,
    freeShippingThreshold,
    remainingForFreeShipping,
    freeShippingProgress,
    isFreeShipping,
    total,
    appliedPromo,
    applyPromoCode,
    removePromoCode,
    selectedCityId,
    setSelectedCityId,
    selectedCity,
    setIsCheckoutOpen,
  } = useCartWishlist();

  const [promoInput, setPromoInput] = useState("");
  const [promoError, setPromoError] = useState("");
  const [promoSuccess, setPromoSuccess] = useState("");

  const totalCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  const handlePromoApply = (e?: React.FormEvent) => {
    e?.preventDefault();
    const result = applyPromoCode(promoInput);
    if (result.success) {
      setPromoSuccess(result.message);
      setPromoError("");
      setPromoInput("");
    } else {
      setPromoError(result.message);
      setPromoSuccess("");
    }
  };

  return (
    <Modal
      isOpen={isCartOpen}
      onClose={() => setIsCartOpen(false)}
      variant="drawer-right"
      title={!cartWishlistLoaded ? "Loading your cart" : totalCount > 0 ? `Your Cart (${totalCount})` : "Your Cart"}
    >
      <div className="flex flex-col h-full">
        {/* Free Shipping Progress Bar */}
        {cartWishlistLoaded && cart.length > 0 && (
          <div className="px-6 py-3 bg-[#1d4b47]/5 border-b border-[#c98f86]/10 shrink-0">
            <div className="flex justify-between text-xs text-[#736d65] mb-1.5">
              <span className="flex items-center gap-1.5 font-medium text-[#1d4b47]">
                <HiOutlineTruck className="w-3.5 h-3.5 text-[#1d4b47]" />
                {remainingForFreeShipping > 0
                  ? `${formatPKR(remainingForFreeShipping)} away from free shipping`
                  : "You have free shipping"}
              </span>
              <span className="text-[#87622c] font-semibold">
                {formatPKR(freeShippingThreshold)}
              </span>
            </div>
            <div className="h-1.5 bg-[#f6efe4] rounded-full overflow-hidden border border-[#c98f86]/20">
              <motion.div
                className="h-full bg-gradient-to-r from-[#1d4b47] to-[#a97f43] rounded-full"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: freeShippingProgress / 100 }}
                style={{ originX: 0 }}
                transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              />
            </div>
          </div>
        )}

        {/* Empty State */}
        {!cartWishlistLoaded ? (
          <div className="flex-1 space-y-4 p-6" aria-busy="true" aria-label="Loading cart">
            {["first", "second", "third"].map((item) => (
              <div key={`cart-skeleton-${item}`} className="flex animate-pulse gap-4">
                <div className="h-20 w-20 shrink-0 rounded-xl bg-[#1d4b47]/10" />
                <div className="flex-1 space-y-3 py-2">
                  <div className="h-4 w-3/4 rounded bg-[#1d4b47]/10" />
                  <div className="h-4 w-1/2 rounded bg-[#1d4b47]/10" />
                  <div className="h-4 w-1/3 rounded bg-[#1d4b47]/10" />
                </div>
              </div>
            ))}
          </div>
        ) : cart.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-5 p-8 text-center">
            <div className="w-20 h-20 rounded-full bg-[#f6efe4] border border-[#c98f86]/20 flex items-center justify-center">
              <HiOutlineShoppingBag className="w-9 h-9 text-[#c98f86]" />
            </div>
            <div>
              <h3 className="font-serif text-lg font-bold text-[#1d4b47] mb-2">
                Your cart is empty
              </h3>
              <p className="text-sm text-[#736d65]">
                Add some handcrafted pieces to get started.
              </p>
            </div>
            <Link
              data-autofocus
              href="/products"
              onClick={() => setIsCartOpen(false)}
              className="inline-flex items-center gap-2 bg-[#1d4b47] text-[#f6efe4] px-6 py-3 rounded-full text-sm font-semibold hover:bg-[#123330] active:scale-[0.98] transition-all cursor-pointer"
            >
              Shop Collection <HiArrowRight className="w-4 h-4" />
            </Link>
          </div>
        ) : (
          <>
            {/* Cart Items */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-4">
              <AnimatePresence initial={false}>
                {cart.map((item) => (
                  <motion.div
                    key={item.cartId}
                    layout
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    transition={{ duration: 0.25 }}
                    className="flex gap-4 bg-white rounded-2xl p-3 border border-[#c98f86]/15 shadow-sm"
                  >
                    <div className="w-20 h-20 rounded-xl overflow-hidden border border-[#dfbf83]/20 shrink-0">
                      <ResinImage
                        src={item.image}
                        alt={item.name}
                        sizes="80px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0 flex flex-col justify-between">
                      <div>
                        <h4 className="text-sm font-semibold text-[#1d4b47] line-clamp-2 leading-snug">
                          {item.name}
                        </h4>
                        {item.selectedSize && (
                          <p className="text-[11px] text-[#736d65] mt-0.5">
                            {item.selectedSize}
                          </p>
                        )}
                        {item.selectedColor && (
                          <p className="text-[11px] text-[#736d65] mt-0.5">
                            Colour: {item.selectedColor}
                          </p>
                        )}
                        {item.isCustomOrder && (
                          <span className="inline-block text-[10px] font-medium text-[#87622c] bg-[#dfbf83]/25 rounded px-1.5 py-0.5 mt-1">
                            Custom Order
                          </span>
                        )}
                      </div>

                      <div className="flex items-center justify-between mt-2">
                        <div className="flex items-center gap-1 border border-[#c98f86]/25 rounded-lg overflow-hidden">
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartId, Math.max(1, item.quantity - 1))}
                            aria-disabled={item.quantity <= 1}
                            aria-label={`Decrease quantity of ${item.name}`}
                            className="min-h-11 min-w-11 flex items-center justify-center text-[#736d65] hover:bg-[#f6efe4] aria-disabled:opacity-40 transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1d4b47]"
                          >
                            <HiMinus className="w-3 h-3" />
                          </button>
                          <span className="min-w-8 text-center text-sm font-semibold text-[#1d4b47]">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQuantity(item.cartId, item.quantity + 1)}
                            aria-label={`Increase quantity of ${item.name}`}
                            className="min-h-11 min-w-11 flex items-center justify-center text-[#736d65] hover:bg-[#f6efe4] transition-colors cursor-pointer focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#1d4b47]"
                          >
                            <HiPlus className="w-3 h-3" />
                          </button>
                        </div>

                        <div className="flex items-center gap-2">
                          <span className="text-sm font-bold text-[#1d4b47]">
                            {formatPKR(item.price * item.quantity)}
                          </span>
                          <button
                            type="button"
                            onClick={() => removeFromCart(item.cartId)}
                            className="min-h-11 min-w-11 text-[#736d65] hover:text-red-700 transition-colors p-1 cursor-pointer rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47]"
                            aria-label={`Remove ${item.name} from cart`}
                          >
                            <HiTrash className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* Footer */}
            <div className="border-t border-[#c98f86]/20 px-6 py-5 shrink-0 flex flex-col gap-4 bg-white">
              {/* Shipping City */}
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-3">
                  <label
                    htmlFor="cart-shipping-city"
                    className="text-xs font-medium text-[#736d65] whitespace-nowrap flex items-center gap-1"
                  >
                    <HiOutlineTruck className="w-4 h-4 text-[#1d4b47]" />
                    City:
                  </label>
                  <select
                    id="cart-shipping-city"
                    value={selectedCityId}
                    onChange={(e) => setSelectedCityId(e.target.value)}
                    aria-describedby={!selectedCity ? "cart-city-hint" : undefined}
                    className="flex-1 text-xs border border-[#c98f86]/35 rounded-lg px-2.5 py-2 bg-[#fdfaf6] text-[#232220] cursor-pointer"
                  >
                    <option value="" disabled>
                      Select your city
                    </option>
                    {shippingCities.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.city} (+{formatPKR(c.fee)}) · {c.estimatedDays}
                      </option>
                    ))}
                  </select>
                </div>
                {!selectedCity && (
                  <p id="cart-city-hint" className="text-[11px] text-[#87622c] font-medium pl-1">
                    Please select your delivery city to calculate shipping and proceed.
                  </p>
                )}
              </div>

              {/* Promo Code */}
              {!appliedPromo ? (
                <form onSubmit={handlePromoApply} className="flex flex-col gap-1">
                  <div className="flex gap-2">
                    <label htmlFor="cart-promo-input" className="sr-only">
                      Promo code
                    </label>
                    <input
                      id="cart-promo-input"
                      type="text"
                      value={promoInput}
                      onChange={(e) => {
                        setPromoInput(e.target.value.toUpperCase());
                        setPromoError("");
                        setPromoSuccess("");
                      }}
                      placeholder="Promo code (WELCOME10)"
                      className="flex-1 text-xs border border-[#c98f86]/30 rounded-lg px-3 py-2 bg-[#fdfaf6] text-[#232220] placeholder-[#736d65]/70"
                    />
                    <button
                      type="submit"
                      className="flex items-center gap-1 px-3 py-2 bg-[#1d4b47] text-[#f6efe4] text-xs font-semibold rounded-lg hover:bg-[#123330] active:scale-[0.98] transition-all whitespace-nowrap cursor-pointer"
                    >
                      <HiTag className="w-3.5 h-3.5" /> Apply
                    </button>
                  </div>
                  {promoError && (
                    <p role="alert" className="text-[11px] text-red-600 font-medium">
                      {promoError}
                    </p>
                  )}
                  {promoSuccess && (
                    <p className="text-[11px] text-[#1d4b47] font-semibold">
                      {promoSuccess}
                    </p>
                  )}
                </form>
              ) : (
                <div className="flex items-center justify-between bg-[#1d4b47]/8 rounded-xl px-3 py-2 border border-[#1d4b47]/15">
                  <div className="flex items-center gap-2 text-sm">
                    <HiCheckCircle className="w-4 h-4 text-[#1d4b47]" />
                    <span className="font-semibold text-[#1d4b47]">
                      {appliedPromo.code}
                    </span>
                    <span className="text-[#736d65] text-xs">
                      — {appliedPromo.discountPercent}% OFF
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      removePromoCode();
                      setPromoSuccess("");
                      setPromoError("");
                    }}
                    className="text-[11px] text-red-600 hover:text-red-700 font-medium transition-colors cursor-pointer"
                  >
                    Remove
                  </button>
                </div>
              )}

              {/* Price Summary */}
              <div className="space-y-1.5 text-sm">
                <div className="flex justify-between text-[#736d65]">
                  <span>Subtotal</span>
                  <AnimatedPrice amount={subtotal} className="font-medium text-[#232220]" />
                </div>
                {discountAmount > 0 && appliedPromo && (
                  <div className="flex justify-between text-[#1d4b47] font-medium">
                    <span>
                      Discount ({appliedPromo.code} · {appliedPromo.discountPercent}%)
                    </span>
                    <span>−{formatPKR(discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#736d65]">
                  <span>
                    {selectedCity ? `Shipping (${selectedCity.city})` : "Shipping"}
                  </span>
                  <span className="font-medium text-[#232220]">
                    {!selectedCity
                      ? "Calculated at next step"
                      : isFreeShipping
                      ? "FREE"
                      : formatPKR(shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-[#1d4b47] text-base pt-2 border-t border-[#c98f86]/15">
                  <span className="font-serif">Total</span>
                  <AnimatedPrice amount={total} />
                </div>
              </div>

              {/* Checkout Button */}
              <button
                type="button"
                data-autofocus
                disabled={!selectedCity || cart.length === 0}
                onClick={() => {
                  setIsCartOpen(false);
                  setIsCheckoutOpen(true);
                }}
                className="resin-primary resin-ripple w-full py-4 bg-[#1d4b47] text-[#f6efe4] rounded-2xl font-bold text-sm tracking-wide hover:bg-[#123330] active:scale-[0.99] disabled:opacity-45 disabled:cursor-not-allowed disabled:hover:bg-[#1d4b47] transition-all duration-200 shadow-lg flex items-center justify-center gap-2 cursor-pointer"
              >
                Proceed to Checkout · {formatPKR(total)}
                <HiArrowRight className="w-4 h-4" />
              </button>
            </div>
          </>
        )}
      </div>
    </Modal>
  );
}
