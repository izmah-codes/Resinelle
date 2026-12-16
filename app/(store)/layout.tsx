import React from "react";
import { MotionConfig } from "framer-motion";
import { CartWishlistProvider } from "@/context/CartWishlistContext";
import Navbar from "@/components/store/Navbar";
import CartDrawer from "@/components/store/CartDrawer";
import QuickViewModal from "@/components/store/QuickViewModal";
import BackToTopButton from "@/components/store/BackToTopButton";
import Footer from "@/components/store/Footer";
import CartFlightOverlay from "@/components/store/CartFlightOverlay";
import CursorGlow from "@/components/store/CursorGlow";
import ScrollPath from "@/components/store/ScrollPath";
import "./storefront-animations.css";
import AIAssistantWidget from "@/components/store/AIAssistantWidget";

export default function StoreLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <MotionConfig reducedMotion="user">
      <CartWishlistProvider>
        <div className="storefront-root">
          <a
            href="#main-content"
            className="visually-hidden fixed top-3 left-3 z-50 bg-[#1d4b47] text-[#f6efe4] px-4 py-2 rounded-full text-xs font-semibold shadow-lg"
          >
            Skip to main content
          </a>
          <Navbar />
          <ScrollPath />
          <CursorGlow />
          <main id="main-content" tabIndex={-1}>
            {children}
          </main>
          <AIAssistantWidget />
          <Footer />
          <CartDrawer />
          <QuickViewModal />
          <BackToTopButton />
          <CartFlightOverlay />
        </div>
      </CartWishlistProvider>
    </MotionConfig>
  );
}
