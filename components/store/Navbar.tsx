"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCartWishlist } from "@/context/CartWishlistContext";
import { formatPKR } from "@/lib/pricing";
import { getCategoryLabel } from "@/lib/categories";
import { useFocusTrap } from "@/lib/useFocusTrap";
import ResinImage from "@/components/store/StoreResinImage";
import {
  HiOutlineShoppingBag,
  HiOutlineHeart,
  HiOutlineSearch,
  HiOutlineMenu,
  HiOutlineX,
  HiSparkles,
} from "react-icons/hi";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";

const ANNOUNCEMENTS = [
  "Free Nationwide Express Delivery over Rs. 4,000",
  "Real Foraged Botanicals & 24K Italian Gold Leaf",
  "Custom Studio: Personalize with Names & Dates",
  "Use Code WELCOME10 for 10% Off Your First Order"
];

export default function Navbar() {
  const pathname = usePathname();
  const reduceMotion = useReducedMotion();
  const {
    cart,
    wishlist,
    cartWishlistLoaded,
    setIsCartOpen,
    cartBumpCount,
    catalogProducts,
    customer,
    customerLoaded,
    signOutCustomer,
  } = useCartWishlist();

  const [announcementIndex, setAnnouncementIndex] = useState(0);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isAccountMenuOpen, setIsAccountMenuOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const mobileMenuRef = useRef<HTMLDivElement>(null);

  useFocusTrap(isMobileMenuOpen, mobileMenuRef, () => setIsMobileMenuOpen(false));

  // Shadow and blur on scroll
  useEffect(() => {
    const onScroll = () => setIsScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Rotate announcement bar every 4.5s
  useEffect(() => {
    if (reduceMotion) return;
    const timer = setInterval(() => {
      setAnnouncementIndex((prev) => (prev + 1) % ANNOUNCEMENTS.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [reduceMotion]);

  // Focus search input and support Escape close
  useEffect(() => {
    if (!isSearchOpen) return;
    searchInputRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsSearchOpen(false);
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [isSearchOpen]);

  const totalCartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  const searchResults = searchQuery.trim()
    ? catalogProducts.filter(
        (p) =>
          p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.subcategory.toLowerCase().includes(searchQuery.toLowerCase()) ||
          getCategoryLabel(p.category).toLowerCase().includes(searchQuery.toLowerCase()) ||
          p.tags.some((tag) => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      ).slice(0, 5)
    : [];

  const navLinks = [
    { name: "Home", href: "/" },
    { name: "Collection", href: "/products" },
    { name: "Custom Studio", href: "/customize", highlight: true },
    { name: "Our Story", href: "/about" }
  ];

  const accountLinks = [
    { name: "My favourites", href: "/favourites" },
    { name: "My orders", href: "/account/orders" },
    { name: "My custom requests", href: "/account/custom-requests" },
  ];

  return (
    <>
      {/* Top Announcement Bar */}
      <div className="bg-[#1d4b47] text-[#f6efe4] text-xs py-2 px-4 text-center font-medium tracking-wide relative overflow-hidden z-40 border-b border-[#dfbf83]/20">
        <AnimatePresence mode="wait">
          <motion.p
            key={announcementIndex}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.3 }}
            className="flex items-center justify-center gap-2"
          >
            {ANNOUNCEMENTS[announcementIndex]}
          </motion.p>
        </AnimatePresence>
      </div>

      {/* Main Navigation Bar */}
      <header
        className={`sticky top-0 z-40 border-b transition-all duration-300 ${
          isScrolled
            ? "bg-[#fdfaf6]/95 backdrop-blur-lg border-[#c98f86]/30 shadow-md"
            : "bg-transparent border-transparent shadow-none"
        }`}
      >
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-20 flex items-center justify-between gap-2 sm:gap-4">
          
          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(true)}
            className="lg:hidden w-11 h-11 p-0 flex items-center justify-center text-[#1d4b47] hover:text-[#87622c] transition-colors rounded-lg cursor-pointer"
            aria-label="Open menu"
          >
            <HiOutlineMenu className="w-6 h-6" />
          </button>

          {/* Brand Logo */}
          <Link href="/" className="flex flex-col items-center sm:items-start group">
            <span className="font-serif text-xl sm:text-3xl font-bold tracking-wider text-[#1d4b47] group-hover:text-[#a97f43] transition-colors">
              RESINELLE
            </span>
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#a97f43] font-medium -mt-1 hidden sm:block">
              Artisanal Resin & Botanicals
            </span>
          </Link>

          {/* Desktop Nav Links */}
          <nav className="hidden lg:flex items-center gap-8">
            {navLinks.map((link) => {
              const isActive = pathname === link.href;
              return (
                <Link
                  key={link.name}
                  href={link.href}
                  className={`text-sm font-medium tracking-wide transition-all relative py-1 flex items-center gap-1.5 ${
                    link.highlight
                      ? "text-[#1d4b47] bg-[#dfbf83]/20 px-3 py-1.5 rounded-full border border-[#a97f43]/40 hover:bg-[#dfbf83]/35"
                      : isActive
                      ? "text-[#1d4b47] font-semibold"
                      : "text-[#736d65] hover:text-[#1d4b47]"
                  }`}
                >
                  {link.highlight && <HiSparkles className="w-3.5 h-3.5 text-[#a97f43]" />}
                  {link.name}
                  {isActive && !link.highlight && (
                    <motion.div
                      layoutId="activeNavIndicator"
                      className="absolute bottom-0 left-0 right-0 h-0.5 bg-[#a97f43] rounded-full"
                    />
                  )}
                </Link>
              );
            })}
          </nav>

          {/* Action Icons */}
          <div className="flex items-center gap-1 sm:gap-4">
            {/* Search Trigger */}
            <button
              type="button"
              onClick={() => setIsSearchOpen(!isSearchOpen)}
              className="w-11 h-11 p-0 inline-flex items-center justify-center text-[#1d4b47] hover:text-[#87622c] hover:bg-[#f6efe4] rounded-full transition-all relative cursor-pointer"
              aria-label="Search collection"
              aria-expanded={isSearchOpen}
            >
              <HiOutlineSearch className="w-5 h-5" />
            </button>

            {/* Wishlist Icon */}
            <Link
              href="/favourites"
              className="w-11 h-11 p-0 inline-flex items-center justify-center text-[#1d4b47] hover:text-[#a86c63] hover:bg-[#f6efe4] rounded-full transition-all relative cursor-pointer"
              aria-label={cartWishlistLoaded ? `Wishlist (${wishlist.length} saved)` : "Wishlist loading"}
              aria-busy={!cartWishlistLoaded}
            >
              <HiOutlineHeart className="w-5 h-5" />
              {cartWishlistLoaded && wishlist.length > 0 && (
                <span className="absolute top-1 right-1 w-4 h-4 bg-[#c98f86] text-white text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm">
                  {wishlist.length}
                </span>
              )}
            </Link>

            {/* Cart Drawer Trigger */}
            <button
              type="button"
              onClick={() => setIsCartOpen(true)}
              data-cart-target
              className="resin-ripple w-11 h-11 p-0 inline-flex items-center justify-center text-[#1d4b47] hover:text-[#87622c] hover:bg-[#f6efe4] rounded-full transition-all relative cursor-pointer"
              aria-label={cartWishlistLoaded ? `Open cart (${totalCartCount} items)` : "Cart loading"}
              aria-busy={!cartWishlistLoaded}
            >
              <HiOutlineShoppingBag className="w-5 h-5" />
              {cartWishlistLoaded && totalCartCount > 0 && (
                <motion.span
                  key={`${totalCartCount}-${cartBumpCount}`}
                  initial={{ scale: 0.7 }}
                  animate={{ scale: [1, 1.3, 1] }}
                  transition={{ duration: 0.3 }}
                  className="absolute top-1 right-1 w-4 h-4 bg-[#1d4b47] text-[#f6efe4] text-[10px] font-bold rounded-full flex items-center justify-center shadow-sm"
                >
                  {totalCartCount}
                </motion.span>
              )}
            </button>

            {customerLoaded ? (
              customer ? (
                <div className="relative hidden lg:block">
                  <button
                    type="button"
                    onClick={() => setIsAccountMenuOpen((open) => !open)}
                    aria-expanded={isAccountMenuOpen}
                    className="rounded-full px-3 py-2 text-sm font-semibold text-[#1d4b47] hover:bg-[#f6efe4]"
                  >
                    {customer.name}
                  </button>
                  <AnimatePresence>
                    {isAccountMenuOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.2 }}
                        className="absolute right-0 top-full z-50 mt-2 w-52 rounded-2xl border border-[#c98f86]/20 bg-[#fdfaf6] p-2 shadow-lg"
                      >
                        {accountLinks.map((link) => (
                          <Link
                            key={link.href}
                            href={link.href}
                            onClick={() => setIsAccountMenuOpen(false)}
                            className="block rounded-xl px-3 py-2 text-sm text-[#1d4b47] hover:bg-[#f6efe4]"
                          >
                            {link.name}
                          </Link>
                        ))}
                        <button
                          type="button"
                          onClick={() => {
                            setIsAccountMenuOpen(false);
                            void signOutCustomer();
                          }}
                          className="block w-full rounded-xl px-3 py-2 text-left text-sm text-[#8c5249] hover:bg-[#f7ebe8]"
                        >
                          Sign out
                        </button>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <Link
                  href="/account/sign-in"
                  className="hidden lg:inline-flex rounded-full px-3 py-2 text-sm font-semibold text-[#1d4b47] hover:bg-[#f6efe4]"
                >
                  Sign in
                </Link>
              )
            ) : (
              <span className="hidden lg:inline-flex px-3 py-2 text-sm text-[#736d65]" aria-busy="true">
                Account
              </span>
            )}
          </div>
        </div>

        {/* Live Search Drawer / Popup */}
        <AnimatePresence>
          {isSearchOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="border-t border-[#c98f86]/20 bg-[#fdfaf6] shadow-lg overflow-hidden"
            >
              <div className="max-w-4xl mx-auto p-4 sm:p-6">
                <div className="relative flex items-center">
                  <HiOutlineSearch className="absolute left-4 w-5 h-5 text-[#a97f43]" />
                  <input
                    ref={searchInputRef}
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Search trays, coasters, clocks, botanical blocks..."
                    className="w-full pl-12 pr-10 py-3 bg-[#f6efe4]/60 border border-[#c98f86]/30 rounded-xl text-sm focus:outline-none focus:border-[#1d4b47] text-[#232220] placeholder-[#736d65]"
                  />
                  {searchQuery && (
                    <button
                      type="button"
                      aria-label="Clear search query"
                      onClick={() => setSearchQuery("")}
                      className="absolute right-4 text-[#736d65] hover:text-[#1d4b47] cursor-pointer"
                    >
                      <HiOutlineX className="w-4 h-4" />
                    </button>
                  )}
                </div>

                {/* Instant Search Results */}
                {searchQuery.trim() && (
                  <div className="mt-4 divide-y divide-[#c98f86]/10 max-h-80 overflow-y-auto">
                    {searchResults.length > 0 ? (
                      searchResults.map((product) => (
                        <Link
                          key={product.id}
                          href={`/products/${product.id}`}
                          onClick={() => {
                            setIsSearchOpen(false);
                            setSearchQuery("");
                          }}
                          className="flex items-center gap-4 py-3 px-2 rounded-lg hover:bg-[#f6efe4]/70 transition-colors group"
                        >
                          <div className="w-12 h-12 rounded-lg overflow-hidden border border-[#dfbf83]/30 shrink-0">
                            <ResinImage
                              src={product.primaryImage}
                              alt={product.images?.[0]?.alt || product.name}
                              sizes="48px"
                              className="object-cover"
                            />
                          </div>
                          <div className="flex-1 min-w-0">
                            <h4 className="text-sm font-semibold text-[#1d4b47] truncate group-hover:text-[#a97f43] transition-colors">
                              {product.name}
                            </h4>
                            <p className="text-xs text-[#736d65] truncate">{product.tagline}</p>
                          </div>
                          <div className="text-right shrink-0">
                            <span className="text-sm font-bold text-[#1d4b47]">
                              {formatPKR(product.price)}
                            </span>
                            <span className="block text-[10px] text-[#a97f43]">
                              {product.stockStatus}
                            </span>
                          </div>
                        </Link>
                      ))
                    ) : (
                      <div className="py-6 text-center text-sm text-[#736d65]">
                        No handcrafted pieces matching &quot;{searchQuery}&quot;. Try &quot;Coasters&quot;, &quot;Tray&quot;, or &quot;Rose&quot;.
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* Mobile Drawer Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            {/* Backdrop */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/40 backdrop-blur-sm"
            />

            {/* Menu Panel */}
            <motion.div
              ref={mobileMenuRef}
              tabIndex={-1}
              role="dialog"
              aria-modal="true"
              aria-label="Mobile navigation"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "tween", duration: 0.28 }}
              className="relative w-4/5 max-w-sm bg-[#fdfaf6] h-full shadow-2xl p-6 flex flex-col justify-between z-10 border-r border-[#c98f86]/20 overscroll-contain"
            >
              <div>
                <div className="flex items-center justify-between pb-6 border-b border-[#c98f86]/20">
                  <span className="font-serif text-2xl font-bold text-[#1d4b47]">
                    RESINELLE
                  </span>
                  <button
                    type="button"
                    aria-label="Close navigation menu"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="p-2 text-[#736d65] hover:text-[#1d4b47] cursor-pointer"
                  >
                    <HiOutlineX className="w-6 h-6" />
                  </button>
                </div>

                <div className="flex flex-col gap-4 mt-6">
                  {navLinks.map((link) => (
                    <Link
                      key={link.name}
                      href={link.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={`text-base font-medium py-2.5 px-3 rounded-xl transition-colors flex items-center justify-between ${
                        link.highlight
                          ? "bg-[#1d4b47] text-[#f6efe4] font-semibold"
                          : pathname === link.href
                          ? "bg-[#f6efe4] text-[#1d4b47] font-bold"
                          : "text-[#232220] hover:bg-[#f6efe4]"
                      }`}
                    >
                      <span>{link.name}</span>
                      {link.highlight && <HiSparkles className="w-4 h-4 text-[#dfbf83]" />}
                    </Link>
                  ))}
                  <Link
                    href="/favourites"
                    onClick={() => setIsMobileMenuOpen(false)}
                    className="flex items-center justify-between rounded-xl px-3 py-2.5 text-base font-medium text-[#232220] hover:bg-[#f6efe4]"
                  >
                    <span>My favourites</span>
                    {cartWishlistLoaded && wishlist.length > 0 && (
                      <span className="rounded-full bg-[#c98f86] px-2 py-0.5 text-xs font-bold text-white">
                        {wishlist.length}
                      </span>
                    )}
                  </Link>
                  {customerLoaded && customer ? (
                    <>
                      {accountLinks.slice(1).map((link) => (
                        <Link
                          key={link.href}
                          href={link.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className="rounded-xl px-3 py-2.5 text-base font-medium text-[#232220] hover:bg-[#f6efe4]"
                        >
                          {link.name}
                        </Link>
                      ))}
                      <button
                        type="button"
                        onClick={() => {
                          setIsMobileMenuOpen(false);
                          void signOutCustomer();
                        }}
                        className="rounded-xl px-3 py-2.5 text-left text-base font-medium text-[#8c5249] hover:bg-[#f7ebe8]"
                      >
                        Sign out
                      </button>
                    </>
                  ) : customerLoaded ? (
                    <Link
                      href="/account/sign-in"
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="rounded-xl bg-[#1d4b47] px-3 py-2.5 text-base font-semibold text-[#f6efe4]"
                    >
                      Sign in
                    </Link>
                  ) : null}
                </div>
              </div>

              <div className="pt-6 border-t border-[#c98f86]/20 text-xs text-[#736d65] flex flex-col gap-2">
                <p>Handcrafted Atelier in Pakistan</p>
                <p>WhatsApp Concierge: +92 300 1234567</p>
                <p className="text-[10px] text-[#a97f43] mt-2">© 2026 Resinelle Studio. All rights reserved.</p>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </>
  );
}
