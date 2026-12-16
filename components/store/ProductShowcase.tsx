"use client";
import React, { useState, useMemo } from "react";
import Link from "next/link";
import { CategoryFilter, CategoryItem, Product } from "@/lib/types";
import ProductCard from "./ProductCard";
import { motion, AnimatePresence } from "framer-motion";
import { HiArrowRight } from "react-icons/hi";

export default function ProductShowcase({
  products: initialProducts,
  categories,
}: {
  products: Product[];
  categories: CategoryItem[];
}) {
  const [activeTab, setActiveTab] = useState<CategoryFilter>("all");
  const tabs = useMemo(
    () => [
      { slug: "all", label: "All" },
      ...categories.map((c) => ({ slug: c.slug, label: c.name })),
    ],
    [categories]
  );

  const visibleProducts = useMemo(
    () =>
      initialProducts
        .filter((p) => (activeTab === "all" ? true : p.category === activeTab))
        .slice(0, 12),
    [initialProducts, activeTab]
  );

  return (
    <section className="py-24 bg-[#f6efe4]" id="collection">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12">
        <div className="mb-10">
          <p className="text-xs uppercase tracking-[0.25em] font-semibold text-[#87622c] mb-3">
            Handcrafted Collection
          </p>
          <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
            <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#1d4b47] leading-tight">
              {initialProducts.length} pieces, each
              <br className="hidden sm:block" /> poured once.
            </h2>
            <p className="text-[#736d65] text-sm max-w-xs leading-relaxed">
              Every piece leaves this studio exactly once — poured, polished, and packaged by hand.
            </p>
          </div>
        </div>

        {/* Dynamic DB Category Tab pills */}
        <div className="flex gap-2 mb-10 overflow-x-auto pb-1 sm:flex-wrap">
          {tabs.map((tab) => (
            <button
              key={tab.slug}
              type="button"
              onClick={() => setActiveTab(tab.slug)}
              className={`px-5 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all duration-200 border cursor-pointer ${
                activeTab === tab.slug
                  ? "bg-[#1d4b47] text-[#f6efe4] border-[#1d4b47] shadow-sm"
                  : "bg-white text-[#736d65] border-[#c98f86]/25 hover:border-[#1d4b47]/30 hover:text-[#1d4b47]"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Products grid */}
        <motion.div
          layout
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5"
        >
          <AnimatePresence mode="popLayout" initial={false}>
            {visibleProducts.map((product, i) => (
              <motion.div
                key={product.id}
                layout
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                viewport={{ once: true, amount: 0.15 }}
                transition={{
                  duration: 0.35,
                  delay: Math.min(i * 0.04, 0.24),
                  ease: [0.22, 1, 0.36, 1],
                }}
              >
                <ProductCard product={product} />
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        <div className="mt-12 text-center">
          <Link
            href="/products"
            className="inline-flex items-center gap-2 text-sm font-semibold text-[#1d4b47] border border-[#1d4b47]/30 bg-white px-7 py-3.5 rounded-full hover:bg-[#1d4b47] hover:text-[#f6efe4] transition-all duration-200 shadow-sm cursor-pointer"
          >
            View full collection
            <HiArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>
    </section>
  );
}
