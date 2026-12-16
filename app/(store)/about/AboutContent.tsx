"use client";
import React from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { HiArrowRight, HiSparkles, HiBadgeCheck, HiBeaker, HiRefresh } from "react-icons/hi";
import ResinImage from "@/components/store/StoreResinImage";

const TIMELINE = [
  { year: "2022", title: "The First Pour", desc: "Our founder hand-poured her first resin tray in a sunlit kitchen in Karachi, preserving a bouquet of wedding flowers from her sister's Nikkah." },
  { year: "2023", title: "First 100 Orders", desc: "Word spread via Instagram. We crossed 100 happy customers and moved into a dedicated studio space in DHA." },
  { year: "2024", title: "Custom Studio Launch", desc: "We introduced bespoke personalised orders — allowing customers to commission pieces with their own names, dates, and botanical choices." },
  { year: "2025", title: "Nationwide Recognition", desc: "Featured in three lifestyle publications and grew to serve customers across all major Pakistani cities with express delivery." },
  { year: "2026", title: "Artisan Collective", desc: "Training three new resin artists in our studio, expanding capacity while maintaining the same handcrafted quality standard." },
];

const VALUES = [
  { icon: HiSparkles, title: "Botanical Integrity", desc: "Every plant we use is real — ethically sourced, hand-pressed, and preserved to last a lifetime without fading." },
  { icon: HiBadgeCheck, title: "Gold Standard", desc: "We use only genuine 24K Italian gold leaf, never imitation. Applied by hand, one gossamer sheet at a time." },
  { icon: HiBeaker, title: "Scientific Precision", desc: "Our double de-airing process and 6-step polish achieve museum-grade optical clarity in every piece." },
  { icon: HiRefresh, title: "Conscious Crafting", desc: "We minimize waste through precise batch sizing and reuse all offcuts in abstract art experiments." },
];

export default function AboutContent() {
  return (
    <div className="min-h-screen bg-[#fdfaf6]">
      {/* Hero */}
      <div className="relative bg-gradient-to-br from-[#1d4b47] via-[#2c6863] to-[#123330] py-28 px-4 sm:px-6 text-center overflow-hidden">
        <div className="absolute inset-0 opacity-[0.07]" style={{ backgroundImage: "radial-gradient(circle at 30% 50%, #dfbf83 0%, transparent 60%), radial-gradient(circle at 70% 80%, #c98f86 0%, transparent 50%)" }} />
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10"
        >
          <span className="text-xs uppercase tracking-[0.25em] text-[#dfbf83] font-semibold">About Resinelle</span>
          <h1 className="font-serif text-5xl sm:text-6xl font-bold text-[#f6efe4] mt-3 mb-4">
            Born from Flowers & Light
          </h1>
          <p className="text-[#f6efe4]/70 max-w-2xl mx-auto text-lg leading-relaxed">
            We started Resinelle with a single belief: that nature&apos;s most fleeting beauty — a flower in bloom, a crystal catching light — deserves to be preserved forever.
          </p>
        </motion.div>
      </div>

      {/* Story Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.42 }}
        >
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2 relative rounded-2xl overflow-hidden aspect-video shadow-lg border border-[#dfbf83]/25">
              <ResinImage src="/trays/image copy 9.png" alt="Aurelia champagne ivory fluted resin vessel and scalloped tray" sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover" />
            </div>
            <div className="relative rounded-xl overflow-hidden aspect-square shadow border border-[#dfbf83]/20">
              <ResinImage src="/keychain/image copy 4.png" alt="White floral petal and gold leaf heart resin charms" sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover" />
            </div>
            <div className="relative rounded-xl overflow-hidden aspect-square shadow border border-[#dfbf83]/20">
              <ResinImage src="/keychain/image copy 2.png" alt="Seraphina pressed pink floral bookmark in crystal resin" sizes="(max-width: 1024px) 50vw, 25vw" className="object-cover" />
            </div>
          </div>
        </motion.div>
        <motion.div
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.42, delay: 0.1 }}
          className="flex flex-col gap-5"
        >
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1d4b47]">The Story Behind Every Piece</h2>
          <p className="text-[#736d65] leading-relaxed">
            Resinelle was born in 2022 in a Karachi kitchen, where our founder — a botanist and art graduate — preserved her sister&apos;s Nikkah flowers in resin for the very first time. The results were breathtaking. Friends asked for pieces. Instagram discovered us.
          </p>
          <p className="text-[#736d65] leading-relaxed">
            Today we operate out of a dedicated studio in DHA, Karachi, with a small team of trained resin artists. Every pour is still done by hand. Every floral is still real. Every piece still carries that original intention — to capture beauty that would otherwise be lost to time.
          </p>
          <p className="text-[#736d65] leading-relaxed">
            We import our gold leaf from Florence, Italy. We press our botanicals for 21 days. We double de-air every cast for bubble-free optical clarity. We believe that if you&apos;re going to make something, you make it right.
          </p>
        </motion.div>
      </section>

      {/* Timeline */}
      <section className="py-20 bg-[#f6efe4] px-4 sm:px-6 lg:px-8">
        <div className="max-w-4xl mx-auto">
          <div className="text-center mb-14">
            <span className="text-xs uppercase tracking-[0.25em] text-[#a97f43] font-semibold">Our Journey</span>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1d4b47] mt-3">From Kitchen to Studio</h2>
          </div>
          <div className="relative flex flex-col gap-0">
            <div className="absolute left-[27px] top-4 bottom-4 w-0.5 bg-gradient-to-b from-[#c98f86] to-[#1d4b47]/20" />
            {TIMELINE.map((item, i) => (
              <motion.div
                key={item.year}
                initial={{ opacity: 0, y: 12 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="flex gap-6 items-start pb-10 last:pb-0"
              >
                <div className="w-14 h-14 rounded-full bg-[#1d4b47] text-[#f6efe4] font-serif font-bold text-sm flex items-center justify-center shrink-0 shadow-md z-10">
                  {item.year.slice(2)}
                </div>
                <div className="pt-3">
                  <h3 className="font-serif font-bold text-lg text-[#1d4b47] mb-1">{item.title}</h3>
                  <p className="text-sm text-[#736d65] leading-relaxed">{item.desc}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Values */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 max-w-6xl mx-auto">
        <div className="text-center mb-14">
          <span className="text-xs uppercase tracking-[0.25em] text-[#a97f43] font-semibold">What We Stand For</span>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#1d4b47] mt-3">Our Values</h2>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {VALUES.map((v, i) => {
            const Icon = v.icon;
            return (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.08 }}
                className="bg-white rounded-2xl p-6 border border-[#c98f86]/15 shadow-sm text-center flex flex-col items-center"
              >
                <Icon className="w-8 h-8 text-[#1d4b47] mb-3" />
                <h3 className="font-serif font-bold text-[#1d4b47] mb-2">{v.title}</h3>
                <p className="text-xs text-[#736d65] leading-relaxed">{v.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </section>

      {/* CTA */}
      <section className="py-16 bg-[#1d4b47] text-center px-4">
        <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[#f6efe4] mb-4">Experience the Craft</h2>
        <p className="text-[#f6efe4]/70 mb-8 max-w-lg mx-auto">Visit our collection or design something exclusively yours in the Custom Studio.</p>
        <div className="flex flex-wrap gap-4 justify-center">
          <Link href="/products" className="inline-flex items-center gap-2 bg-[#dfbf83] text-[#1d4b47] px-7 py-3.5 rounded-full font-bold text-sm hover:bg-[#f6efe4] transition-colors shadow-md">
            Shop Collection <HiArrowRight className="w-4 h-4" />
          </Link>
          <Link href="/customize" className="inline-flex items-center gap-2 border border-[#f6efe4]/40 text-[#f6efe4] px-7 py-3.5 rounded-full font-semibold text-sm hover:bg-white/10 transition-colors">
            Custom Studio
          </Link>
        </div>
      </section>
    </div>
  );
}
