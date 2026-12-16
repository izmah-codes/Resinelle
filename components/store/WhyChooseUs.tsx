"use client";
import React from "react";
import { motion } from "framer-motion";
import {
  HiOutlineSparkles,
  HiOutlineEye,
  HiOutlineGift,
  HiOutlineHome,
  HiOutlineTruck,
} from "react-icons/hi";
import { PiLeafBold } from "react-icons/pi";

const WHY_ITEMS = [
  {
    icon: PiLeafBold,
    title: "Real Botanicals Only",
    desc: "We never use artificial or silk flowers. Every petal, leaf, and stem is hand-foraged or ethically sourced, then dried for 21 days in our climate-controlled press.",
  },
  {
    icon: HiOutlineSparkles,
    title: "24K Italian Gold Leaf",
    desc: "Our gold leaf is imported from Florence, Italy — genuine 24K, applied by hand with a gilders' tip, layer by ultra-thin layer. It will never tarnish or fade.",
  },
  {
    icon: HiOutlineEye,
    title: "Optical-Grade Clarity",
    desc: "We use a commercial double de-airing process and six-step polish to achieve museum-grade, bubble-free crystal clarity that magnifies botanicals from within.",
  },
  {
    icon: HiOutlineGift,
    title: "Luxury Gift Packaging",
    desc: "Every piece ships in a matte-black embossed gift box with satin ribbon, tissue, a handwritten wax-sealed note card, and care instruction booklet.",
  },
  {
    icon: HiOutlineHome,
    title: "Made to Order Option",
    desc: "Many of our pieces are offered as bespoke custom orders — you choose the colors, botanicals, monogram, and size. No two pieces are ever alike.",
  },
  {
    icon: HiOutlineTruck,
    title: "Nationwide Express Delivery",
    desc: "Free express delivery to Karachi, Lahore, and Islamabad on orders over Rs. 4,000. Insured secure packaging to protect every piece.",
  },
];

export default function WhyChooseUs() {
  return (
    <section className="py-24 bg-[#f6efe4]">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <span className="text-xs uppercase tracking-[0.25em] text-[#a97f43] font-semibold">The Resinelle Difference</span>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#1d4b47] mt-3 mb-4">
            Why Collectors Choose Us
          </h2>
          <p className="text-[#736d65] max-w-xl mx-auto">
            We hold ourselves to the standard of a luxury atelier, not a craft store.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {WHY_ITEMS.map((item, i) => {
            const Icon = item.icon;
            return (
              <motion.div
                key={item.title}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
                className="bg-white rounded-2xl p-6 sm:p-8 border border-[#c98f86]/15 shadow-sm hover:shadow-md transition-shadow group"
              >
                <div className="w-12 h-12 rounded-2xl bg-[#1d4b47]/10 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-[#1d4b47]" />
                </div>
                <h3 className="font-serif text-lg font-bold text-[#1d4b47] mb-3 group-hover:text-[#a97f43] transition-colors">
                  {item.title}
                </h3>
                <p className="text-sm text-[#736d65] leading-relaxed">{item.desc}</p>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
