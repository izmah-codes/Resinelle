"use client";
import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";

export default function CTABanner() {
  return (
    <section className="py-28 bg-[#1d4b47] relative overflow-hidden">
      {/* Subtle texture overlay */}
      <div className="absolute inset-0 opacity-[0.04]"
        style={{ backgroundImage: "radial-gradient(circle at 20% 50%, #dfbf83 0%, transparent 50%), radial-gradient(circle at 80% 50%, #c98f86 0%, transparent 50%)" }}
      />

      <div className="relative z-10 max-w-2xl mx-auto px-6 text-center">
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.65, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center gap-6"
        >
          <h2 className="font-serif text-4xl sm:text-5xl lg:text-6xl font-bold text-[#f6efe4] leading-tight">
            Want something no one else will own?
          </h2>
          <p className="text-[#f6efe4]/60 text-base leading-relaxed max-w-lg">
            Design a bespoke piece in our Custom Studio — choose your shape, botanicals, base colour, and add a monogram. Crafted exclusively for you.
          </p>
          <Link
            href="/customize"
            className="inline-flex items-center gap-2 mt-2 bg-[#f6efe4] text-[#1d4b47] px-8 py-4 rounded-full font-bold text-sm tracking-wide hover:bg-white transition-all duration-200 shadow-md hover:shadow-lg"
          >
            Design your piece
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
