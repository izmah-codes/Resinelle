"use client";

import React, { useRef } from "react";
import Link from "next/link";
import { motion, useScroll, useTransform } from "framer-motion";
import { HiArrowRight, HiSparkles } from "react-icons/hi";
import ResinImage from "@/components/store/StoreResinImage";

const HERO_EASE = [0.22, 1, 0.36, 1] as const;
const HERO_PARTICLES = [
  { id: "gold-left", left: "14%", top: "18%", kind: "gold", delay: 0, duration: 9 },
  { id: "petal-mid", left: "42%", top: "10%", kind: "petal", delay: 1.4, duration: 11 },
  { id: "gold-right", left: "72%", top: "20%", kind: "gold", delay: 2.2, duration: 8 },
  { id: "petal-low", left: "84%", top: "38%", kind: "petal", delay: 0.8, duration: 10 },
  { id: "gold-low", left: "28%", top: "55%", kind: "gold", delay: 3, duration: 12 },
];

export default function HeroSection() {
  const sectionRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end start"],
  });
  const backgroundY = useTransform(scrollYProgress, [0, 1], [0, 18]);

  return (
    <section ref={sectionRef} className="relative flex min-h-[92vh] items-center overflow-hidden bg-[#1d4b47]">
      {HERO_PARTICLES.map((particle) => (
        <motion.span
          key={particle.id}
          aria-hidden="true"
          className={`store-hero-particle ${particle.kind === "petal" ? "store-hero-particle--petal" : ""}`}
          style={{ left: particle.left, top: particle.top }}
          initial={{ opacity: 0, y: -8, x: 0, rotate: 0 }}
          animate={{ opacity: [0, 0.85, 0.45, 0], y: [-8, 70, 170, 270], x: [0, 12, -8, 10], rotate: [0, 28, 62, 100] }}
          transition={{ duration: particle.duration, delay: particle.delay, repeat: Infinity, ease: "linear" }}
        />
      ))}

      {/* Full-bleed background image with subtle scroll parallax */}
      <motion.div
        className="store-hero-background absolute inset-0 z-0 scale-[1.04]"
        style={{ y: backgroundY }}
      >
        <ResinImage
          src="/trays/image.png"
          alt="Resinelle handcrafted emerald ocean resin serving tray with gold handles, roses, and candlelight"
          sizes="100vw"
          priority
          className="object-cover object-center"
        />
        {/* Editorial gradient overlays for depth and legibility */}
        <div className="absolute inset-0 bg-gradient-to-r from-black/80 via-black/50 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/30" />
      </motion.div>

      {/* Hero Content */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-28 w-full">
        <div className="max-w-2xl">
          {/* Top Pill Badge */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.42, ease: HERO_EASE }}
            className="inline-flex items-center gap-2 bg-white/15 backdrop-blur-md border border-white/25 px-4.5 py-1.5 rounded-full text-white text-xs font-semibold tracking-widest uppercase mb-8 shadow-sm"
          >
            <HiSparkles className="w-3.5 h-3.5 text-[#dfbf83]" />
            <span>HANDCRAFTED RESIN STUDIO</span>
          </motion.div>

          {/* Heading */}
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.1, ease: HERO_EASE }}
            className="font-serif text-5xl sm:text-6xl lg:text-7xl font-bold text-white leading-[1.05] tracking-tight mb-6 drop-shadow-sm"
          >
            Made by hand.
            <span className="block text-white/90">Made to last.</span>
          </motion.h1>

          {/* Subtitle */}
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.48, delay: 0.2, ease: HERO_EASE }}
            className="text-white/90 text-base sm:text-lg leading-relaxed mb-10 max-w-xl font-sans drop-shadow-xs"
          >
            Handcrafted resin art with real botanicals, 24K gold leaf &amp; geode crystals. Each piece is a permanent keepsake — made with care in Pakistan.
          </motion.p>

          {/* Action Buttons */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.3, ease: HERO_EASE }}
            className="flex flex-wrap items-center gap-4"
          >
            <Link
              href="/products"
              className="resin-primary resin-ripple inline-flex items-center gap-2 bg-[#f6efe4] text-[#1d4b47] px-8 py-4 rounded-full font-bold text-sm tracking-wide hover:bg-white active:scale-[0.98] transition-all duration-200 shadow-xl cursor-pointer"
            >
              Browse the collection
              <HiArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/customize"
              className="resin-ripple inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm text-white border border-white/40 px-8 py-4 rounded-full font-bold text-sm tracking-wide hover:bg-white/20 active:scale-[0.98] transition-all duration-200 cursor-pointer"
            >
              Custom Studio
            </Link>
          </motion.div>
        </div>
      </div>

      {/* Smooth gradient transition blending into the page background below */}
      <div className="absolute bottom-0 left-0 right-0 h-28 bg-gradient-to-t from-[#fdfaf6] via-[#fdfaf6]/40 to-transparent z-10 pointer-events-none" />
    </section>
  );
}
