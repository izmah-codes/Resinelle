"use client";
import React from "react";
import { motion } from "framer-motion";
import ResinImage from "@/components/store/StoreResinImage";

const STATS = [
  { value: "100%", label: "Handcrafted, no printing" },
  { value: "4+ yrs", label: "Studio experience" },
  { value: "500+", label: "Happy customers" },
];

export default function AboutSection() {
  return (
    <section className="py-24 bg-[#fdfaf6]" id="story">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 grid grid-cols-1 lg:grid-cols-2 gap-16 lg:gap-24 items-center">

        {/* LEFT — Text */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col gap-7"
        >
          <p className="text-xs uppercase tracking-[0.25em] font-semibold text-[#87622c]">Our Story</p>

          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#1d4b47] leading-tight">
            Every piece starts with something real, not a print.
          </h2>

          <p className="text-[#736d65] text-base leading-relaxed">
            We press and dry every botanical for 21 days before a single drop of resin is poured. Genuine 24K Italian gold leaf is applied by hand, one gossamer sheet at a time. No shortcuts. No imitations.
          </p>
          <p className="text-[#736d65] text-base leading-relaxed">
            Resinelle started in a Karachi kitchen in 2022 — born from a love of flowers and the desire to preserve them forever. Today we craft from a dedicated studio in DHA, shipping handcrafted keepsakes to collectors across Pakistan.
          </p>

          {/* Stats row */}
          <div className="flex gap-10 pt-4 border-t border-[#c98f86]/20">
            {STATS.map((s) => (
              <div key={s.label} className="flex flex-col gap-1">
                <span className="font-serif text-2xl font-bold text-[#1d4b47]">{s.value}</span>
                <span className="text-xs text-[#736d65] leading-tight max-w-[90px]">{s.label}</span>
              </div>
            ))}
          </div>
        </motion.div>

        {/* RIGHT — Image */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-80px" }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1], delay: 0.12 }}
          className="grid grid-cols-2 gap-4"
        >
          {/* Tall left image */}
          <div className="row-span-2 rounded-2xl overflow-hidden shadow-md border border-[#dfbf83]/20 min-h-[260px]">
            <ResinImage
              src="/keychain/image copy 2.png"
              alt="Pressed pink daisy and baby's breath botanical bookmark in clear resin"
              sizes="(max-width: 1024px) 50vw, 25vw"
              className="object-cover"
            />
          </div>
          {/* Two stacked right images */}
          <div className="rounded-2xl overflow-hidden shadow-md border border-[#dfbf83]/20 aspect-square">
            <ResinImage
              src="/keychain/image copy 4.png"
              alt="White floral petal and gold leaf puffy heart resin keychains"
              sizes="(max-width: 1024px) 50vw, 25vw"
              className="object-cover"
            />
          </div>
          <div className="rounded-2xl overflow-hidden shadow-md border border-[#dfbf83]/20 aspect-square">
            <ResinImage
              src="/keychain/image copy 5.png"
              alt="Rose and ivory marbled resin medallion keychains with gold butterfly inlay"
              sizes="(max-width: 1024px) 50vw, 25vw"
              className="object-cover"
            />
          </div>
        </motion.div>
      </div>
    </section>
  );
}
