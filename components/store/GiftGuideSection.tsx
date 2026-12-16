"use client";
import React from "react";
import Link from "next/link";
import { formatPKR } from "@/lib/pricing";
import type { Product } from "@/lib/types";
import ResinImage from "@/components/store/StoreResinImage";
import { motion } from "framer-motion";
import { HiArrowRight, HiOutlineHeart, HiOutlineHome, HiOutlineCake, HiOutlineBriefcase } from "react-icons/hi";
import { IconType } from "react-icons";

const GIFT_OCCASIONS: { name: string; icon: IconType }[] = [
  { name: "Weddings & Nikkah", icon: HiOutlineHeart },
  { name: "Housewarming", icon: HiOutlineHome },
  { name: "Birthdays", icon: HiOutlineCake },
  { name: "Corporate Luxury", icon: HiOutlineBriefcase },
];

export default function GiftGuideSection({ products }: { products: Product[] }) {
  return (
    <section className="py-24 bg-[#fdfaf6]" id="gifts">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <span className="text-xs uppercase tracking-[0.25em] text-[#a97f43] font-semibold">Gift Curation</span>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#1d4b47] mt-3 mb-4">
            The Perfect Gift, Found
          </h2>
          <p className="text-[#736d65] max-w-xl mx-auto">
            Every Resinelle piece arrives gift-ready — beautifully boxed, with a wax-sealed note and care card.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {GIFT_OCCASIONS.map((occasion, i) => {
            const occasionProducts = products
              .filter((product) => product.occasion === occasion.name)
              .slice(0, 2);
            const Icon = occasion.icon;
            return (
              <motion.div
                key={occasion.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.45, delay: i * 0.1 }}
                className="group bg-white rounded-2xl border border-[#c98f86]/15 overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col"
              >
                {/* Images grid */}
                <div className="grid grid-cols-2 h-40">
                  {occasionProducts.map((p) => (
                    <div key={p.id} className="relative overflow-hidden">
                      <ResinImage
                        src={p.primaryImage}
                        alt={p.images?.[0]?.alt || p.name}
                        sizes="(max-width: 640px) 50vw, 15vw"
                        className="object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                  ))}
                </div>

                <div className="p-5 flex flex-col gap-3 flex-1">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-lg bg-[#1d4b47]/10 flex items-center justify-center shrink-0">
                      <Icon className="w-4 h-4 text-[#1d4b47]" />
                    </div>
                    <h3 className="font-serif text-base font-bold text-[#1d4b47]">{occasion.name}</h3>
                  </div>
                  <p className="text-xs text-[#736d65] leading-relaxed">
                    {occasionProducts.length} curated pieces starting from{" "}
                    {formatPKR(
                      occasionProducts.length
                        ? Math.min(...occasionProducts.map((product) => product.price))
                        : 0
                    )}
                  </p>
                  <Link
                    href={`/products?occasion=${encodeURIComponent(occasion.name)}`}
                    className="inline-flex items-center gap-1 text-xs font-semibold text-[#1d4b47] hover:text-[#a97f43] transition-colors mt-auto"
                  >
                    Shop gifts <HiArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              </motion.div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

