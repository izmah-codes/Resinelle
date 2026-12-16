"use client";

import React from "react";
import Image from "next/image";
import { motion, useReducedMotion } from "framer-motion";
import { useCartWishlist } from "@/context/CartWishlistContext";

export default function CartFlightOverlay() {
  const { cartFlight, completeCartFlight } = useCartWishlist();
  const reduceMotion = useReducedMotion();
  if (!cartFlight || reduceMotion) return null;

  const midX = (cartFlight.startX + cartFlight.endX) / 2;
  const midY = Math.min(cartFlight.startY, cartFlight.endY) - 72;

  return (
    <motion.div
      key={cartFlight.id}
      className="store-cart-flight"
      initial={{ x: cartFlight.startX, y: cartFlight.startY, scale: 1, opacity: 1 }}
      animate={{
        x: [cartFlight.startX, midX, cartFlight.endX],
        y: [cartFlight.startY, midY, cartFlight.endY],
        scale: [1, 0.82, 0.22],
        opacity: [1, 0.92, 0],
      }}
      transition={{ duration: 0.54, ease: [0.22, 1, 0.36, 1] }}
      onAnimationComplete={() => completeCartFlight(cartFlight.id)}
    >
      <Image src={cartFlight.src} alt="" fill sizes="40px" className="object-cover" />
    </motion.div>
  );
}
