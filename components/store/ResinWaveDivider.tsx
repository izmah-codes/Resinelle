"use client";

import React from "react";
import { motion, useReducedMotion } from "framer-motion";

export default function ResinWaveDivider({
  className = "",
  fillColor = "#fdfaf6",
}: {
  className?: string;
  fillColor?: string;
}) {
  const reduceMotion = useReducedMotion();
  const waveMotion = reduceMotion
    ? {}
    : {
        animate: { x: [0, 8, 0], opacity: [0.55, 0.8, 0.55] },
        transition: { duration: 5, repeat: Infinity, ease: "easeInOut" as const },
      };

  return (
    <div className={`resin-wave-divider ${className}`} aria-hidden="true">
      <svg viewBox="0 0 1440 72" preserveAspectRatio="none">
        <path d="M0 30 C180 70 320 0 500 28 C680 56 800 72 980 34 C1160 -2 1300 0 1440 30 V72 H0Z" fill={fillColor} />
        <motion.path
          d="M-20 27 C170 65 330 3 510 29 C690 55 810 70 990 35 C1170 0 1315 2 1460 31"
          fill="none"
          stroke="#1d4b47"
          strokeOpacity="0.22"
          strokeWidth="2"
          {...waveMotion}
        />
        <motion.path
          d="M-20 36 C170 73 330 12 510 38 C690 64 810 78 990 44 C1170 9 1315 11 1460 40"
          fill="none"
          stroke="#a97f43"
          strokeOpacity="0.42"
          strokeWidth="1.5"
          {...waveMotion}
        />
      </svg>
    </div>
  );
}
