import { CartItem, PromoCode, ShippingOption } from "./types";

export const FREE_SHIPPING_THRESHOLD = 4000;

export function toSafeNumber(value: unknown, fallback = 0): number {
  if (typeof value === "number") {
    return Number.isFinite(value) ? value : fallback;
  }
  if (typeof value === "string") {
    const cleaned = value.replace(/[^0-9.-]/g, "");
    if (!cleaned) return fallback;
    const parsed = Number(cleaned);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
}

export function formatPKR(amount: unknown): string {
  const safe = toSafeNumber(amount, 0);
  const rounded = Math.round(safe);
  return `Rs. ${rounded.toLocaleString("en-US")}`;
}

export interface CartTotals {
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  freeShippingThreshold: number;
  remainingForFreeShipping: number;
  freeShippingProgress: number;
  isFreeShipping: boolean;
  total: number;
}

export function calculateCartTotals({
  items,
  promo,
  selectedCity,
  freeShippingThreshold = FREE_SHIPPING_THRESHOLD,
}: {
  items: CartItem[];
  promo: PromoCode | null;
  selectedCity: ShippingOption | null;
  freeShippingThreshold?: number;
}): CartTotals {
  const safeThreshold = Math.max(1, toSafeNumber(freeShippingThreshold, FREE_SHIPPING_THRESHOLD));

  const subtotal = items.reduce((acc, item) => {
    const price = Math.max(0, toSafeNumber(item?.price, 0));
    const quantity = Math.max(0, Math.floor(toSafeNumber(item?.quantity, 0)));
    return acc + price * quantity;
  }, 0);

  const promoPercent = promo ? Math.max(0, Math.min(100, toSafeNumber(promo.discountPercent, 0))) : 0;
  const promoMinSpend = promo ? Math.max(0, toSafeNumber(promo.minSpend, 0)) : 0;
  const isPromoApplicable = Boolean(promo && subtotal > 0 && subtotal >= promoMinSpend);
  const discountAmount = isPromoApplicable ? Math.round((subtotal * promoPercent) / 100) : 0;

  const isFreeShipping = subtotal >= safeThreshold;
  const remainingForFreeShipping = Math.max(0, safeThreshold - subtotal);
  const freeShippingProgress = Math.min(100, Math.max(0, (subtotal / safeThreshold) * 100));

  const cityFee = selectedCity ? Math.max(0, toSafeNumber(selectedCity.fee, 0)) : 0;
  const shippingFee = items.length === 0 ? 0 : isFreeShipping ? 0 : cityFee;

  const total = Math.max(0, subtotal - discountAmount + shippingFee);

  return {
    subtotal,
    discountAmount,
    shippingFee,
    freeShippingThreshold: safeThreshold,
    remainingForFreeShipping,
    freeShippingProgress,
    isFreeShipping,
    total,
  };
}
