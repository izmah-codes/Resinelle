"use client";

import React, { useId } from "react";
import { motion, useScroll, useTransform } from "framer-motion";

export default function ScrollPath() {
  const gradientId = `scroll-path-${useId().replace(/:/g, "")}`;
  const { scrollYProgress } = useScroll();
  const verticalTop = useTransform(scrollYProgress, [0, 1], ["15vh", "85vh"]);
  const horizontalLeft = useTransform(scrollYProgress, [0, 1], ["2%", "98%"]);

  return (
    <div className="store-scroll-path" aria-hidden="true">
      <motion.svg className="store-scroll-path__vertical" viewBox="0 0 32 1000" preserveAspectRatio="none">
        <defs>
          <linearGradient id={gradientId} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="#1d4b47" />
            <stop offset="100%" stopColor="#a97f43" />
          </linearGradient>
        </defs>
        <path d="M16 0 C4 130 28 210 16 330 C4 450 28 530 16 660 C4 790 28 870 16 1000" className="store-scroll-path__track" />
        <motion.path
          d="M16 0 C4 130 28 210 16 330 C4 450 28 530 16 660 C4 790 28 870 16 1000"
          className="store-scroll-path__progress"
          stroke={`url(#${gradientId})`}
          style={{ pathLength: scrollYProgress }}
        />
      </motion.svg>
      <motion.span className="store-scroll-path__drop store-scroll-path__drop--vertical" style={{ top: verticalTop }}>
        <DropEmblem />
      </motion.span>
      <motion.svg className="store-scroll-path__horizontal" viewBox="0 0 1000 18" preserveAspectRatio="none">
        <defs>
          <linearGradient id={`${gradientId}-mobile`} x1="0" x2="1" y1="0" y2="0">
            <stop offset="0%" stopColor="#1d4b47" />
            <stop offset="100%" stopColor="#a97f43" />
          </linearGradient>
        </defs>
        <path d="M0 9 C125 2 200 16 330 9 C460 2 540 16 670 9 C800 2 875 16 1000 9" className="store-scroll-path__track" />
        <motion.path
          d="M0 9 C125 2 200 16 330 9 C460 2 540 16 670 9 C800 2 875 16 1000 9"
          className="store-scroll-path__progress"
          stroke={`url(#${gradientId}-mobile)`}
          style={{ pathLength: scrollYProgress }}
        />
      </motion.svg>
      <motion.span className="store-scroll-path__drop store-scroll-path__drop--horizontal" style={{ left: horizontalLeft }}>
        <DropEmblem />
      </motion.span>
    </div>
  );
}

function DropEmblem() {
  return (
    <svg viewBox="0 0 24 30" fill="none">
      <path d="M12 1C9.3 6 3.5 12.5 3.5 18a8.5 8.5 0 0 0 17 0C20.5 12.5 14.7 6 12 1Z" fill="#1d4b47" stroke="#dfbf83" strokeWidth="1.5" />
      <path d="M8 18c0-2.5 2-5 4-7.5 2 2.5 4 5 4 7.5a4 4 0 0 1-8 0Z" fill="#dfbf83" />
    </svg>
  );
}
