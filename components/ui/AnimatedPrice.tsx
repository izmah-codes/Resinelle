"use client";

import React from "react";
import { animate, motion, useMotionValue, useReducedMotion, useTransform } from "framer-motion";
import { useEffect } from "react";
import { formatPKR } from "@/lib/pricing";

export default function AnimatedPrice({
  amount,
  className = "",
}: {
  amount: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const safeAmount = Number.isFinite(amount) ? Math.max(0, amount) : 0;
  const price = useMotionValue(safeAmount);
  const displayPrice = useTransform(price, (value) => formatPKR(Math.max(0, Math.round(value))));

  useEffect(() => {
    if (reduceMotion) {
      price.set(safeAmount);
      return;
    }

    const controls = animate(price, safeAmount, {
      duration: 0.38,
      ease: [0.22, 1, 0.36, 1],
    });
    return () => controls.stop();
  }, [price, reduceMotion, safeAmount]);

  return (
    <motion.span className={`inline-block align-bottom ${className}`} aria-label={formatPKR(safeAmount)}>
      {displayPrice}
    </motion.span>
  );
}
