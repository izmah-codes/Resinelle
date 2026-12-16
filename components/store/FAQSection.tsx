"use client";
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { HiChevronDown } from "react-icons/hi";

const FAQS = [
  {
    q: "How long does each piece take to make?",
    a: "Most ready-made pieces are dispatched within 24 hours. Made-to-Order pieces require 4-6 business days for crafting. Our Custom Studio orders take 5-7 business days from confirmation.",
  },
  {
    q: "Are the botanicals real or artificial?",
    a: "100% real. We only use wild-foraged or ethically sourced florals — dried dahlias, hydrangeas, larkspur, ferns, eucalyptus, and more. We never use artificial or silk flowers in any of our pieces.",
  },
  {
    q: "Is the resin food-safe?",
    a: "Our trays and charcuterie boards use food-safe certified epoxy on the wooden/functional surface. The resin decorative body is not intended for direct food contact. All food boards are treated with organic beeswax.",
  },
  {
    q: "Can I add a custom name, date, or monogram?",
    a: "Absolutely. You can personalize through our Custom Studio — choose your monogram letter, full name, Nikkah date, or short phrase. Lettering is precision-cut and embedded between resin layers so it never fades.",
  },
  {
    q: "Do you ship across Pakistan?",
    a: "Yes — we offer express nationwide delivery. Free shipping on orders above Rs. 4,000 to Karachi, Lahore, and Islamabad. Other cities are Rs. 300-350 with 3-5 day delivery.",
  },
  {
    q: "What is your return/replacement policy?",
    a: "All pieces are photographed before dispatch. If your item arrives damaged in transit, contact us within 48 hours with photos and we'll replace it at no charge. Personalized/custom orders are non-refundable.",
  },
  {
    q: "How should I care for my resin piece?",
    a: "Wipe clean with a soft damp cloth. Avoid abrasive cleaners, dishwashers, and prolonged harsh sunlight. Resin pieces are heat-resistant up to 75-85°C. Store away from sharp objects to preserve the polished surface.",
  },
];

function FAQItem({ q, a, index }: { q: string; a: string; index: number }) {
  const [open, setOpen] = useState(false);
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.4, delay: index * 0.05 }}
      className="border border-[#c98f86]/20 rounded-2xl overflow-hidden bg-white"
    >
      <button
        type="button"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-5 text-left gap-4 hover:bg-[#f6efe4]/50 transition-colors cursor-pointer"
      >
        <span className="font-semibold text-[#1d4b47] text-sm sm:text-base">{q}</span>
        <motion.span animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }} className="shrink-0">
          <HiChevronDown className="w-5 h-5 text-[#a97f43]" />
        </motion.span>
      </button>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div
            key="content"
            initial={{ opacity: 0, y: -6 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
          >
            <p className="px-6 pb-5 text-sm text-[#645e56] leading-relaxed border-t border-[#c98f86]/10 pt-4">
              {a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

export default function FAQSection() {
  return (
    <section className="py-24 bg-[#f6efe4]" id="faq">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-12">
          <span className="text-xs uppercase tracking-[0.25em] text-[#a97f43] font-semibold">Frequently Asked</span>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#1d4b47] mt-3 mb-4">
            Common Questions
          </h2>
        </div>
        <div className="flex flex-col gap-3">
          {FAQS.map((faq, i) => (
            <FAQItem key={faq.q} q={faq.q} a={faq.a} index={i} />
          ))}
        </div>
      </div>
    </section>
  );
}
