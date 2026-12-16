"use client";

import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useMemo,
  useCallback,
  useRef,
  ReactNode,
} from "react";
import { signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import {
  CartItem,
  Product,
  PromoCode,
  ShippingOption,
  StoreSettingsDTO,
} from "@/lib/types";
import { useToast } from "@/components/ui/ToastContext";
import GuestFavouritesPrompt from "@/components/store/GuestFavouritesPrompt";
import {
  FREE_SHIPPING_THRESHOLD,
  calculateCartTotals,
  formatPKR,
  toSafeNumber,
} from "@/lib/pricing";

export interface CustomerProfile {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  defaultCityId?: string | null;
  defaultAddress?: string | null;
}

export interface CartFlightAnimation {
  id: number;
  src: string;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface CartWishlistContextType {
  cart: CartItem[];
  wishlist: string[];
  cartWishlistLoaded: boolean;
  addToCart: (
    product: Product,
    quantity?: number,
    selectedSize?: string,
    customDetails?: CartItem["customDetails"],
    selectedColor?: string,
    originElement?: HTMLElement | null
  ) => void;
  removeFromCart: (cartId: string) => void;
  updateQuantity: (cartId: string, quantity: number) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string) => void;
  isInWishlist: (productId: string) => boolean;

  // Store DB config
  shippingCities: ShippingOption[];
  promoCodes: PromoCode[];
  storeSettings: StoreSettingsDTO | null;
  catalogProducts: Product[];

  // Customer session & guest prompt
  customer: CustomerProfile | null;
  customerLoaded: boolean;
  refreshCustomer: () => Promise<void>;
  signOutCustomer: () => Promise<void>;
  guestFavPromptOpen: boolean;
  dismissGuestFavPrompt: () => void;

  // Drawer & Modals
  isCartOpen: boolean;
  setIsCartOpen: (open: boolean) => void;
  quickViewProduct: Product | null;
  setQuickViewProduct: (product: Product | null) => void;
  isSizeGuideOpen: boolean;
  setIsSizeGuideOpen: (open: boolean) => void;
  isCheckoutOpen: boolean;
  setIsCheckoutOpen: (open: boolean) => void;

  // Promo & Shipping
  appliedPromo: PromoCode | null;
  applyPromoCode: (code: string) => { success: boolean; message: string };
  removePromoCode: () => void;
  selectedCityId: string;
  setSelectedCityId: (cityId: string) => void;
  selectedCity: ShippingOption | null;

  // Calculated figures
  subtotal: number;
  discountAmount: number;
  shippingFee: number;
  freeShippingThreshold: number;
  remainingForFreeShipping: number;
  freeShippingProgress: number;
  isFreeShipping: boolean;
  total: number;

  // Accessibility & UI cues
  liveAnnouncement: string;
  cartBumpCount: number;
  cartFlight: CartFlightAnimation | null;
  completeCartFlight: (id: number) => void;
  showToast: (message: string, type?: "success" | "info" | "error") => void;

  // Recently Viewed
  recentlyViewed: Product[];
  addRecentlyViewed: (productId: string) => void;
}

const CartWishlistContext = createContext<CartWishlistContextType | undefined>(undefined);

function sanitizeStoredCartItem(raw: unknown, products: Product[]): CartItem | null {
  if (!raw || typeof raw !== "object") return null;
  const obj = raw as Record<string, unknown>;
  const name = typeof obj.name === "string" ? obj.name.trim() : "";
  if (!name) return null;

  const productId = typeof obj.productId === "string" && obj.productId.trim() ? obj.productId : "";
  const matchedProduct = products.find((p) => p.id === productId);

  const parsedPrice = toSafeNumber(obj.price, matchedProduct ? matchedProduct.price : 0);
  if (!Number.isFinite(parsedPrice) || parsedPrice <= 0) return null;

  const parsedQty = Math.floor(toSafeNumber(obj.quantity, 1));
  const quantity = Math.min(20, Math.max(1, parsedQty));

  const rawImage = typeof obj.image === "string" ? obj.image.trim() : "";
  const safeImage =
    matchedProduct?.primaryImage ||
    (rawImage.startsWith("/") && !rawImage.startsWith("/image") ? rawImage : "/trays/image.png");

  const selectedSize = typeof obj.selectedSize === "string" ? obj.selectedSize : undefined;
  const selectedColor = typeof obj.selectedColor === "string" ? obj.selectedColor : undefined;
  const cartId =
    typeof obj.cartId === "string" && obj.cartId.trim()
      ? obj.cartId
      : `${productId || name}-${selectedSize || "default"}-${selectedColor || "default"}`;

  return {
    cartId,
    productId: productId || `item-${cartId}`,
    name,
    price: Math.round(parsedPrice),
    image: safeImage,
    quantity,
    selectedSize,
    selectedColor,
    isCustomOrder: Boolean(obj.isCustomOrder),
    customDetails:
      obj.customDetails && typeof obj.customDetails === "object"
        ? (obj.customDetails as CartItem["customDetails"])
        : undefined,
  };
}

const GUEST_CART_KEY = "resinelle:guest:cart";
const GUEST_FAVOURITES_KEY = "resinelle:guest:favourites";

function readGuestWishlist(includeLegacy = false): string[] {
  try {
    const saved =
      localStorage.getItem(GUEST_FAVOURITES_KEY) ??
      (includeLegacy ? localStorage.getItem("resinelle_wishlist") : null);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return Array.from(new Set(parsed.filter((id): id is string => typeof id === "string")));
  } catch (error) {
    console.error("Could not read guest favourites:", error);
    return [];
  }
}

function readGuestCart(products: Product[], includeLegacy = false): CartItem[] {
  try {
    const saved =
      localStorage.getItem(GUEST_CART_KEY) ??
      (includeLegacy ? localStorage.getItem("resinelle_cart") : null);
    if (!saved) return [];
    const parsed: unknown = JSON.parse(saved);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .map((item) => sanitizeStoredCartItem(item, products))
      .filter((item): item is CartItem => item !== null);
  } catch (error) {
    console.error("Could not read guest cart:", error);
    return [];
  }
}

function clearGuestCartAndFavourites() {
  localStorage.removeItem(GUEST_CART_KEY);
  localStorage.removeItem(GUEST_FAVOURITES_KEY);
  localStorage.removeItem("resinelle_cart");
  localStorage.removeItem("resinelle_wishlist");
}

function clearLegacySharedCartAndFavourites() {
  localStorage.removeItem("resinelle_cart");
  localStorage.removeItem("resinelle_wishlist");
}

function clearGuestCart() {
  localStorage.removeItem(GUEST_CART_KEY);
  localStorage.removeItem("resinelle_cart");
}

function writeGuestCart(items: CartItem[]) {
  if (items.length > 0) {
    localStorage.setItem(GUEST_CART_KEY, JSON.stringify(items));
  } else {
    clearGuestCart();
  }
}

function clearGuestFavourites() {
  localStorage.removeItem(GUEST_FAVOURITES_KEY);
  localStorage.removeItem("resinelle_wishlist");
}

function clearAllResinelleStorage() {
  for (let index = localStorage.length - 1; index >= 0; index -= 1) {
    const key = localStorage.key(index);
    if (key?.startsWith("resinelle:") || key?.startsWith("resinelle_")) {
      localStorage.removeItem(key);
    }
  }
  for (let index = sessionStorage.length - 1; index >= 0; index -= 1) {
    const key = sessionStorage.key(index);
    if (key?.startsWith("resinelle:") || key?.startsWith("resinelle_")) {
      sessionStorage.removeItem(key);
    }
  }
}

function cartApiOptions(item: CartItem) {
  return {
    ...(item.selectedSize ? { selectedSize: item.selectedSize } : {}),
    ...(item.selectedColor ? { selectedColor: item.selectedColor } : {}),
    ...(item.customDetails ? { customDetails: item.customDetails } : {}),
  };
}

export function CartWishlistProvider({ children }: { children: ReactNode }) {
  const router = useRouter();
  const { showToast: pushToast } = useToast();
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [shippingCities, setShippingCities] = useState<ShippingOption[]>([]);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [storeSettings, setStoreSettings] = useState<StoreSettingsDTO | null>(null);
  const [catalogProducts, setCatalogProducts] = useState<Product[]>([]);
  const [storeBootstrapLoaded, setStoreBootstrapLoaded] = useState(false);

  const [customer, setCustomer] = useState<CustomerProfile | null>(null);
  const [customerLoaded, setCustomerLoaded] = useState(false);
  const [cartWishlistLoaded, setCartWishlistLoaded] = useState(false);
  const [customerSessionKnown, setCustomerSessionKnown] = useState(false);
  const [guestFavPromptOpen, setGuestFavPromptOpen] = useState(false);
  const [guestPromptDismissed, setGuestPromptDismissed] = useState(false);

  const [isCartOpen, setIsCartOpen] = useState(false);
  const [quickViewProduct, setQuickViewProduct] = useState<Product | null>(null);
  const [isSizeGuideOpen, setIsSizeGuideOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);

  const [appliedPromo, setAppliedPromo] = useState<PromoCode | null>(null);
  const [selectedCityId, setSelectedCityIdState] = useState<string>("");
  const [recentlyViewedIds, setRecentlyViewedIds] = useState<string[]>([]);
  const [isHydrated, setIsHydrated] = useState(false);
  const [liveAnnouncement, setLiveAnnouncement] = useState("");
  const [cartBumpCount, setCartBumpCount] = useState(0);
  const [cartFlight, setCartFlight] = useState<CartFlightAnimation | null>(null);
  const cartFlightId = useRef(0);
  const refreshGeneration = useRef(0);
  const refreshInProgress = useRef(false);
  const refreshQueued = useRef(false);
  const profileRefreshFailed = useRef(false);
  const profileFailureToastShown = useRef(false);
  const didInitialCustomerRefresh = useRef(false);
  const completeCartFlight = useCallback((id: number) => {
    setCartFlight((current) => current?.id === id ? null : current);
  }, []);

  const selectedCity = useMemo(
    () => shippingCities.find((c) => c.id === selectedCityId) ?? null,
    [shippingCities, selectedCityId]
  );

  const setSelectedCityId = useCallback(
    (cityId: string) => {
      const valid = shippingCities.find((c) => c.id === cityId);
      setSelectedCityIdState(valid ? valid.id : "");
    },
    [shippingCities]
  );

  const showToast = useCallback(
    (message: string, type: "success" | "info" | "error" = "success") => {
      setLiveAnnouncement(message);
      pushToast(message, type);
    },
    [pushToast]
  );

  const refreshCustomer = useCallback(async () => {
    const generation = ++refreshGeneration.current;
    setCartWishlistLoaded(false);
    setCustomerLoaded(false);
    setCustomerSessionKnown(false);
    setCustomer(null);
    setCart([]);
    setWishlist([]);
    if (refreshInProgress.current) {
      refreshQueued.current = true;
      return;
    }
    refreshInProgress.current = true;
    const guestCart = readGuestCart(catalogProducts);
    const guestWishlist = readGuestWishlist();

    try {
      const profileRes = await fetch("/api/account/profile", { cache: "no-store" });
      if (profileRes.status === 401 || profileRes.status === 404) {
        setCustomerSessionKnown(true);
        const loggedOutCart = readGuestCart(catalogProducts, true);
        const loggedOutWishlist = readGuestWishlist(true);
        clearLegacySharedCartAndFavourites();
        setCart(loggedOutCart);
        setWishlist(loggedOutWishlist);
        setCustomer(null);
        profileRefreshFailed.current = false;
        profileFailureToastShown.current = false;
        setCartWishlistLoaded(true);
        setCustomerLoaded(true);
        return;
      }
      if (!profileRes.ok) {
        throw new Error("Could not load your customer profile.");
      }

      const profileData = (await profileRes.json()) as { user: CustomerProfile | null };
      if (generation !== refreshGeneration.current) return;
      setCustomerSessionKnown(true);
      profileRefreshFailed.current = false;
      profileFailureToastShown.current = false;
      if (!profileData.user) {
        const loggedOutCart = readGuestCart(catalogProducts, true);
        const loggedOutWishlist = readGuestWishlist(true);
        clearLegacySharedCartAndFavourites();
        setCart(loggedOutCart);
        setWishlist(loggedOutWishlist);
        setCustomer(null);
        setCartWishlistLoaded(true);
        setCustomerLoaded(true);
        return;
      }

      const profile = profileData.user;
      setCustomer(profile);
      clearLegacySharedCartAndFavourites();

      for (let offset = 0; offset < guestWishlist.length; offset += 200) {
        const mergeFavourites = await fetch("/api/favourites", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productIds: guestWishlist.slice(offset, offset + 200) }),
        });
        if (!mergeFavourites.ok) {
          throw new Error("Could not merge your guest favourites.");
        }
      }
      if (guestWishlist.length > 0) clearGuestFavourites();

      for (let offset = 0; offset < guestCart.length; offset += 200) {
        const cartBatch = guestCart.slice(offset, offset + 200);
        const mergeCart = await fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            items: cartBatch.map((item) => ({
              productId: item.productId,
              quantity: item.quantity,
              ...cartApiOptions(item),
            })),
          }),
        });
        if (!mergeCart.ok) {
          throw new Error("Could not merge your guest cart.");
        }
        writeGuestCart(guestCart.slice(offset + cartBatch.length));
      }

      const [favouritesRes, cartRes] = await Promise.all([
        fetch("/api/favourites", { cache: "no-store" }),
        fetch("/api/cart", { cache: "no-store" }),
      ]);
      if (!favouritesRes.ok || !cartRes.ok) {
        throw new Error("Could not load your saved cart and favourites.");
      }
      const favouritesData = (await favouritesRes.json()) as { favouriteIds: string[] };
      const cartData = (await cartRes.json()) as { items: CartItem[] };
      if (generation !== refreshGeneration.current) return;

      if (profile.defaultCityId) {
        let hasSavedCity = false;
        try {
          hasSavedCity = Boolean(localStorage.getItem("resinelle_city_id"));
        } catch (error) {
          console.error("Could not read the saved shipping city:", error);
        }
        const defaultCity = shippingCities.find((city) => city.id === profile.defaultCityId);
        if (!hasSavedCity && defaultCity) setSelectedCityIdState(defaultCity.id);
      }

      setCustomer(profile);
      setWishlist(favouritesData.favouriteIds);
      setCart(cartData.items);
      clearGuestCartAndFavourites();
    } catch {
      if (generation === refreshGeneration.current) {
        setCustomer(null);
        setCustomerSessionKnown(true);
        setCart(guestCart);
        setWishlist(guestWishlist);
        profileRefreshFailed.current = true;
        if (!profileFailureToastShown.current) {
          profileFailureToastShown.current = true;
          showToast("We could not load your account. You can keep shopping.", "info");
        }
      }
    } finally {
      if (generation === refreshGeneration.current) {
        setCartWishlistLoaded(true);
        setCustomerLoaded(true);
      }
      refreshInProgress.current = false;
      if (refreshQueued.current && !profileRefreshFailed.current) {
        refreshQueued.current = false;
        void refreshCustomerRef.current();
      } else {
        refreshQueued.current = false;
      }
    }
  }, [catalogProducts, showToast, shippingCities]);
  const refreshCustomerRef = useRef(refreshCustomer);
  useEffect(() => {
    refreshCustomerRef.current = refreshCustomer;
  }, [refreshCustomer]);

  // Load store data from the database
  useEffect(() => {
    let cancelled = false;
    const loadStoreData = async () => {
      try {
        const response = await fetch("/api/store/bootstrap", { cache: "no-store" });
        if (!response.ok) {
          throw new Error("Store data request failed.");
        }
        const data = await response.json();
        if (cancelled) return;
        setShippingCities(Array.isArray(data.shippingOptions) ? data.shippingOptions : []);
        setPromoCodes(Array.isArray(data.promoCodes) ? data.promoCodes : []);
        setStoreSettings(data.settings ?? null);
        setCatalogProducts(Array.isArray(data.products) ? data.products : []);
      } catch (error) {
        if (!cancelled) {
          console.error("Store data could not be loaded:", error);
          pushToast("Store data could not be loaded. Please refresh the page.", "error");
        }
      } finally {
        if (!cancelled) setStoreBootstrapLoaded(true);
      }
    };
    void loadStoreData();
    return () => {
      cancelled = true;
    };
  }, [pushToast]);

  // Hydrate non-account storefront preferences. Cart ownership is resolved separately.
  useEffect(() => {
    if (!storeBootstrapLoaded || didInitialCustomerRefresh.current) return;
    const timer = setTimeout(() => {
      if (didInitialCustomerRefresh.current) return;
      didInitialCustomerRefresh.current = true;
      try {
        const savedRecent = localStorage.getItem("resinelle_recent");
        if (savedRecent) {
          const parsedRecent = JSON.parse(savedRecent);
          if (Array.isArray(parsedRecent)) {
            setRecentlyViewedIds(
              parsedRecent.filter((id): id is string => typeof id === "string")
            );
          } else {
            localStorage.removeItem("resinelle_recent");
          }
        }

        const savedCityId = localStorage.getItem("resinelle_city_id");
        if (savedCityId && shippingCities.some((c) => c.id === savedCityId)) {
          setSelectedCityIdState(savedCityId);
        } else if (savedCityId) {
          localStorage.removeItem("resinelle_city_id");
        }

        const savedPromoCode = localStorage.getItem("resinelle_promo_code");
        if (savedPromoCode) {
          const foundPromo = promoCodes.find((p) => p.code === savedPromoCode);
          if (foundPromo) {
            setAppliedPromo(foundPromo);
          } else {
            localStorage.removeItem("resinelle_promo_code");
          }
        }

        if (sessionStorage.getItem("resinelle_guest_fav_dismissed") === "1") {
          setGuestPromptDismissed(true);
        }
      } catch {
        localStorage.removeItem("resinelle_recent");
        localStorage.removeItem("resinelle_city_id");
        localStorage.removeItem("resinelle_promo_code");
      }
      setIsHydrated(true);
      void refreshCustomerRef.current();
    }, 0);

    return () => clearTimeout(timer);
  }, [storeBootstrapLoaded, promoCodes, shippingCities]);

  useEffect(() => {
    if (!isHydrated) return;
    const refreshOnReturn = () => {
      if (
        document.visibilityState === "visible" &&
        !profileRefreshFailed.current
      ) {
        void refreshCustomerRef.current();
      }
    };
    window.addEventListener("focus", refreshOnReturn);
    document.addEventListener("visibilitychange", refreshOnReturn);
    return () => {
      window.removeEventListener("focus", refreshOnReturn);
      document.removeEventListener("visibilitychange", refreshOnReturn);
    };
  }, [isHydrated]);

  useEffect(() => {
    if (!isHydrated || !cartWishlistLoaded || !customerSessionKnown || customer) return;
    try {
      if (cart.length > 0) {
        localStorage.setItem(GUEST_CART_KEY, JSON.stringify(cart));
      } else {
        localStorage.removeItem(GUEST_CART_KEY);
      }
    } catch (error) {
      console.error("Could not save guest cart:", error);
      pushToast("Could not save your guest cart on this device.", "error");
    }
  }, [cart, cartWishlistLoaded, customer, customerSessionKnown, isHydrated, pushToast]);

  useEffect(() => {
    if (!isHydrated || !cartWishlistLoaded || !customerSessionKnown || customer) return;
    try {
      if (wishlist.length > 0) {
        localStorage.setItem(GUEST_FAVOURITES_KEY, JSON.stringify(wishlist));
      } else {
        localStorage.removeItem(GUEST_FAVOURITES_KEY);
      }
    } catch (error) {
      console.error("Could not save guest favourites:", error);
      pushToast("Could not save your guest favourites on this device.", "error");
    }
  }, [wishlist, cartWishlistLoaded, customer, customerSessionKnown, isHydrated, pushToast]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      if (recentlyViewedIds.length > 0) {
        localStorage.setItem("resinelle_recent", JSON.stringify(recentlyViewedIds));
      } else {
        localStorage.removeItem("resinelle_recent");
      }
    } catch {
      // ignore storage errors
    }
  }, [recentlyViewedIds, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      if (selectedCityId) {
        localStorage.setItem("resinelle_city_id", selectedCityId);
      } else {
        localStorage.removeItem("resinelle_city_id");
      }
    } catch {
      // ignore storage errors
    }
  }, [selectedCityId, isHydrated]);

  useEffect(() => {
    if (!isHydrated) return;
    try {
      if (appliedPromo) {
        localStorage.setItem("resinelle_promo_code", appliedPromo.code);
      } else {
        localStorage.removeItem("resinelle_promo_code");
      }
    } catch {
      // ignore storage errors
    }
  }, [appliedPromo, isHydrated]);

  const undoRemoveFromCart = useCallback(
    (item: CartItem) => {
      setCart((prev) => {
        if (prev.some((existing) => existing.cartId === item.cartId)) {
          return prev.map((existing) =>
            existing.cartId === item.cartId
              ? { ...existing, quantity: existing.quantity + item.quantity }
              : existing
          );
        }
        return [...prev, item];
      });
      setCartBumpCount((c) => c + 1);
      showToast(`Restored "${item.name}" to cart.`);
      if (customer) {
        void fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: item.productId,
            quantity: item.quantity,
            ...cartApiOptions(item),
          }),
        }).then((response) => {
          if (!response.ok) throw new Error("Cart restore failed.");
        }).catch((error: unknown) => {
          console.error("Could not restore the account cart item:", error);
          showToast("Could not sync that cart change to your account.", "error");
        });
      }
    },
    [customer, showToast]
  );

  const addToCart = useCallback(
    (
      product: Product,
      quantity = 1,
      selectedSize?: string,
      customDetails?: CartItem["customDetails"],
      selectedColor?: string,
      originElement?: HTMLElement | null
    ) => {
      if (!cartWishlistLoaded) {
        showToast("Your cart is still loading. Please try again.", "info");
        return;
      }
      if (originElement && typeof window !== "undefined" && !window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
        const target = document.querySelector<HTMLElement>("[data-cart-target]");
        const sourceRect = originElement.getBoundingClientRect();
        const targetRect = target?.getBoundingClientRect();
        if (targetRect && sourceRect.width > 0 && sourceRect.height > 0) {
          cartFlightId.current += 1;
          setCartFlight({
            id: cartFlightId.current,
            src: product.images?.[0]?.src || product.primaryImage,
            startX: sourceRect.left + sourceRect.width / 2 - 20,
            startY: sourceRect.top + sourceRect.height / 2 - 20,
            endX: targetRect.left + targetRect.width / 2 - 20,
            endY: targetRect.top + targetRect.height / 2 - 20,
          });
        }
      }

      const basePrice = toSafeNumber(product.price, 0);
      const safeBase = basePrice > 0 ? basePrice : 3500;
      let itemPrice = safeBase;

      if (selectedSize && product.sizeOptions) {
        const sizeOpt = product.sizeOptions.find((s) => s.name === selectedSize);
        if (sizeOpt) {
          itemPrice += toSafeNumber(sizeOpt.priceDelta, 0);
        }
      }

      const requestedQty = Math.min(20, Math.max(1, Math.floor(toSafeNumber(quantity, 1))));
      const options = {
        selectedSize: selectedSize ?? null,
        selectedColor: selectedColor ?? null,
        customDetails: customDetails ?? null,
      };
      const cartId = `${product.id}:${JSON.stringify(options)}`;
      const existingItem = cart.find((item) => item.cartId === cartId);
      const safeQty = Math.min(
        requestedQty,
        existingItem ? Math.max(0, 20 - existingItem.quantity) : 20
      );
      if (safeQty === 0) {
        showToast("You can add up to 20 of this item.", "info");
        return;
      }
      const cartItem: CartItem = {
        cartId,
        productId: product.id,
        name: product.name || "Handcrafted Resin Piece",
        price: Math.round(itemPrice),
        image: product.primaryImage || "/trays/image.png",
        quantity: safeQty,
        selectedSize,
        selectedColor,
        isCustomOrder: Boolean(customDetails),
        customDetails,
      };

      setCart((prev) => {
        if (prev.some((item) => item.cartId === cartId)) {
          return prev.map((item) =>
            item.cartId === cartId
              ? { ...item, quantity: Math.min(20, item.quantity + safeQty) }
              : item
          );
        }
        return [...prev, cartItem];
      });

      if (customer) {
        void fetch("/api/cart", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: product.id,
            quantity: safeQty,
            ...cartApiOptions(cartItem),
          }),
        }).then((response) => {
          if (!response.ok) throw new Error("Cart update failed.");
        }).catch((error: unknown) => {
          console.error("Could not update account cart:", error);
          setCart((current) => current.flatMap((item) => {
            if (item.cartId !== cartId) return [item];
            const remaining = item.quantity - safeQty;
            return remaining > 0 ? [{ ...item, quantity: remaining }] : [];
          }));
          showToast("Could not sync your cart. The change was rolled back.", "error");
        });
      }

      setCartBumpCount((c) => c + 1);
      const itemCount = cart.reduce((total, item) => total + item.quantity, 0) + safeQty;
      const msg = `${product.name || "Item"} added to cart. ${itemCount} ${itemCount === 1 ? "item" : "items"} in cart.`;
      setLiveAnnouncement(msg);
      pushToast(msg, "success", {
        label: "Undo",
        onClick: () => {
          setCart((current) =>
            current.flatMap((item) => {
              if (item.cartId !== cartId) return [item];
              const remaining = item.quantity - safeQty;
              return remaining > 0 ? [{ ...item, quantity: remaining }] : [];
            })
          );
          if (customer) {
            void fetch("/api/cart", {
              method: existingItem ? "PATCH" : "DELETE",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(existingItem
                ? {
                    productId: product.id,
                    quantity: existingItem.quantity,
                    ...cartApiOptions(cartItem),
                  }
                : { productId: product.id, ...cartApiOptions(cartItem) }),
            }).then((response) => {
              if (!response.ok) throw new Error("Cart undo failed.");
            }).catch((error: unknown) => {
              console.error("Could not undo account cart update:", error);
              showToast("Could not sync the undo to your account.", "error");
            });
          }
          setLiveAnnouncement(`Undid adding ${product.name || "item"} to cart.`);
        },
      }, 5000);
    },
    [cart, cartWishlistLoaded, customer, pushToast, showToast]
  );

  const removeFromCart = useCallback(
    (cartId: string) => {
      const itemToRemove = cart.find((i) => i.cartId === cartId);
      if (!itemToRemove) return;

      setCart((prev) => prev.filter((item) => item.cartId !== cartId));
      if (customer) {
        void fetch("/api/cart", {
          method: "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            productId: itemToRemove.productId,
            ...cartApiOptions(itemToRemove),
          }),
        }).then((response) => {
          if (!response.ok) throw new Error("Cart removal failed.");
        }).catch((error: unknown) => {
          console.error("Could not remove account cart item:", error);
          setCart((current) =>
            current.some((item) => item.cartId === cartId)
              ? current
              : [...current, itemToRemove]
          );
          showToast("Could not sync your cart. The item was restored.", "error");
        });
      }
      const msg = `Removed "${itemToRemove.name}" from cart`;
      setLiveAnnouncement(msg);
      pushToast(
        msg,
        "undo",
        {
          label: "Undo",
          onClick: () => undoRemoveFromCart(itemToRemove),
        },
        4500
      );

    },
    [cart, customer, pushToast, showToast, undoRemoveFromCart]
  );

  const updateQuantity = useCallback((cartId: string, quantity: number) => {
    if (!cartWishlistLoaded) return;
    const item = cart.find((entry) => entry.cartId === cartId);
    if (!item) return;
    const safeQty = Math.min(20, Math.max(1, Math.floor(toSafeNumber(quantity, 1))));
    setCart((prev) =>
      prev.map((item) => (item.cartId === cartId ? { ...item, quantity: safeQty } : item))
    );
    if (customer) {
      void fetch("/api/cart", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          productId: item.productId,
          quantity: safeQty,
          ...cartApiOptions(item),
        }),
      }).then((response) => {
        if (!response.ok) throw new Error("Cart quantity update failed.");
      }).catch((error: unknown) => {
        console.error("Could not update account cart quantity:", error);
        setCart((current) =>
          current.map((entry) =>
            entry.cartId === cartId && entry.quantity === safeQty
              ? { ...entry, quantity: item.quantity }
              : entry
          )
        );
        showToast("Could not sync your cart. The previous quantity was restored.", "error");
      });
    }
    setLiveAnnouncement("Updated item quantity in cart");
  }, [cart, cartWishlistLoaded, customer, showToast]);

  const clearCart = useCallback(() => {
    const previousCart = cart;
    setCart([]);
    setAppliedPromo(null);
    setLiveAnnouncement("Cart cleared");
    if (customer) {
      void fetch("/api/cart", { method: "DELETE" }).then((response) => {
        if (!response.ok) throw new Error("Cart clear failed.");
      }).catch((error: unknown) => {
        console.error("Could not clear account cart:", error);
        setCart(previousCart);
        showToast("Could not sync your cart. Your items were restored.", "error");
      });
    }
  }, [cart, customer, showToast]);

  const dismissGuestFavPrompt = useCallback(() => {
    setGuestFavPromptOpen(false);
    setGuestPromptDismissed(true);
    try {
      sessionStorage.setItem("resinelle_guest_fav_dismissed", "1");
    } catch {
      // ignore
    }
  }, []);

  const toggleWishlist = useCallback(
    (productId: string) => {
      if (!cartWishlistLoaded) {
        showToast("Your favourites are still loading. Please try again.", "info");
        return;
      }
      const prod = catalogProducts.find((p) => p.id === productId);
      const exists = wishlist.includes(productId);
      const nextWishlist = exists
        ? wishlist.filter((id) => id !== productId)
        : [...wishlist, productId];

      setWishlist(nextWishlist);

      if (exists) {
        showToast("Removed from favourites", "info");
      } else {
        showToast(`Saved "${prod?.name || "piece"}" to favourites.`, "success");
        if (!customer && customerLoaded && !guestPromptDismissed) {
          setGuestFavPromptOpen(true);
        }
      }

      if (customer) {
        fetch("/api/favourites", {
          method: exists ? "DELETE" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ productId }),
        })
          .then((response) => {
            if (!response.ok) throw new Error("Favourite update failed.");
          })
          .catch((error: unknown) => {
            console.error("Could not update account favourites:", error);
            setWishlist((current) =>
              exists
                ? current.includes(productId)
                  ? current
                  : [...current, productId]
                : current.filter((id) => id !== productId)
            );
            showToast("Could not update your account favourites. The change was rolled back.", "error");
          });
      }
    },
    [catalogProducts, wishlist, customer, customerLoaded, cartWishlistLoaded, guestPromptDismissed, showToast]
  );

  const isInWishlist = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const signOutCustomer = useCallback(async () => {
    clearAllResinelleStorage();
    setCart([]);
    setWishlist([]);
    setCustomer(null);
    setCustomerSessionKnown(true);
    setCartWishlistLoaded(true);
    setCustomerLoaded(true);
    setAppliedPromo(null);
    setRecentlyViewedIds([]);
    setGuestPromptDismissed(false);
    setGuestFavPromptOpen(false);
    setSelectedCityIdState("");
    setIsCartOpen(false);
    try {
      await signOut({ redirect: false });
    } catch (error) {
      console.error("Customer sign-out failed:", error);
    } finally {
      router.replace("/");
      router.refresh();
    }
  }, [router]);

  const threshold = storeSettings?.freeShippingThreshold ?? FREE_SHIPPING_THRESHOLD;

  const totals = useMemo(
    () =>
      calculateCartTotals({
        items: cart,
        promo: appliedPromo,
        selectedCity,
        freeShippingThreshold: threshold,
      }),
    [cart, appliedPromo, selectedCity, threshold]
  );

  const activePromo = useMemo(() => {
    if (!appliedPromo) return null;
    if (totals.subtotal < appliedPromo.minSpend) return null;
    return appliedPromo;
  }, [appliedPromo, totals.subtotal]);

  const applyPromoCode = useCallback(
    (inputCode: string) => {
      const cleanCode = inputCode.trim().toUpperCase();
      if (!cleanCode) {
        return { success: false, message: "Please enter a promo code." };
      }

      const found = promoCodes.find((p) => p.code === cleanCode && p.isActive !== false);
      if (!found) {
        return {
          success: false,
          message: "Invalid promo code. Try WELCOME10 or RESINELLE.",
        };
      }

      if (totals.subtotal < found.minSpend) {
        return {
          success: false,
          message: `Code ${found.code} requires a minimum order of ${formatPKR(found.minSpend)}.`,
        };
      }

      setAppliedPromo(found);
      showToast(`Applied ${found.code}: ${found.discountPercent}% discount.`);
      return { success: true, message: `Promo applied: ${found.discountPercent}% OFF` };
    },
    [promoCodes, totals.subtotal, showToast]
  );

  const removePromoCode = useCallback(() => {
    setAppliedPromo(null);
    showToast("Promo code removed", "info");
  }, [showToast]);

  const addRecentlyViewed = useCallback((productId: string) => {
    setRecentlyViewedIds((prev) => {
      const filtered = prev.filter((id) => id !== productId);
      return [productId, ...filtered].slice(0, 8);
    });
  }, []);

  const recentlyViewed = useMemo(
    () =>
      recentlyViewedIds
        .map((id) => catalogProducts.find((p) => p.id === id))
        .filter((p): p is Product => p !== undefined),
    [recentlyViewedIds, catalogProducts]
  );

  return (
    <CartWishlistContext.Provider
      value={{
        cart,
        wishlist,
        cartWishlistLoaded,
        addToCart,
        removeFromCart,
        updateQuantity,
        clearCart,
        toggleWishlist,
        isInWishlist,
        shippingCities,
        promoCodes,
        storeSettings,
        catalogProducts,
        customer,
        customerLoaded,
        refreshCustomer,
        signOutCustomer,
        guestFavPromptOpen,
        dismissGuestFavPrompt,
        isCartOpen,
        setIsCartOpen,
        quickViewProduct,
        setQuickViewProduct,
        isSizeGuideOpen,
        setIsSizeGuideOpen,
        isCheckoutOpen,
        setIsCheckoutOpen,
        appliedPromo: activePromo,
        applyPromoCode,
        removePromoCode,
        selectedCityId,
        setSelectedCityId,
        selectedCity,
        subtotal: totals.subtotal,
        discountAmount: totals.discountAmount,
        shippingFee: totals.shippingFee,
        freeShippingThreshold: totals.freeShippingThreshold,
        remainingForFreeShipping: totals.remainingForFreeShipping,
        freeShippingProgress: totals.freeShippingProgress,
        isFreeShipping: totals.isFreeShipping,
        total: totals.total,
        liveAnnouncement,
        cartBumpCount,
        cartFlight,
        completeCartFlight,
        showToast,
        recentlyViewed,
        addRecentlyViewed,
      }}
    >
      {children}
      <div className="sr-only" aria-live="polite" aria-atomic="true">
        {liveAnnouncement}
      </div>
      <GuestFavouritesPrompt
        open={guestFavPromptOpen}
        onDismiss={dismissGuestFavPrompt}
      />
    </CartWishlistContext.Provider>
  );
}

export function useCartWishlist() {
  const context = useContext(CartWishlistContext);
  if (!context) {
    throw new Error("useCartWishlist must be used within a CartWishlistProvider");
  }
  return context;
}
