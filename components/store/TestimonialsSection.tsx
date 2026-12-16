"use client";
import React from "react";
import { motion } from "framer-motion";
import { HiStar } from "react-icons/hi";
import ResinImage from "@/components/store/StoreResinImage";

const TESTIMONIALS = [
  {
    id: 1,
    author: "Mahnoor Tariq",
    location: "Karachi, Clifton",
    rating: 5,
    comment:
      "The hydrangea tray is breathtaking in person — the gold leaf reflects morning light so beautifully on my vanity. It came in the most exquisite ribboned gift box. Worth every rupee!",
    product: "Aethelgard Botanical Vanity Platter",
    image: "/coasters/image.png",
    avatar: "M",
  },
  {
    id: 2,
    author: "Dr. Shahmeer Khan",
    location: "Islamabad, E-11",
    rating: 5,
    comment:
      "Bought the obsidian geode wall clock for our newly renovated lounge. Hands down the most impressive art piece we own. The silent mechanism is a genius touch — zero noise.",
    product: "Nocturne Obsidian & Gold Geode Wall Clock",
    image: "/clocks/geode-clock.jpg",
    avatar: "S",
  },
  {
    id: 3,
    author: "Anum Jawad",
    location: "Karachi, DHA Phase 8",
    rating: 5,
    comment:
      "Ordered the gilded vanity vessel with tray. The ivory marbling was flawless and the botanicals looked pristine. We keep it on our bedroom side table now. Absolute perfection.",
    product: "Aurelia Gilded Ivory Vanity Vessel & Tray",
    image: "/trays/image copy 9.png",
    avatar: "A",
  },
  {
    id: 4,
    author: "Rabia Jahangir",
    location: "Lahore, Cantt",
    rating: 5,
    comment:
      "The ocean agate coasters are a conversation starter every time we host. Served drinks on them during Eid dinner and my guests genuinely thought I had brought them from abroad!",
    product: "Celeste Ocean Agate Geode Coaster Set",
    image: "/coasters/ocean-coasters.jpg",
    avatar: "R",
  },
];

export default function TestimonialsSection() {
  return (
    <section className="py-24 bg-[#1d4b47] relative overflow-hidden">
      {/* Decorative glows */}
      <div className="absolute top-0 right-0 w-96 h-96 rounded-full bg-[#dfbf83]/8 blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-64 h-64 rounded-full bg-[#c98f86]/10 blur-3xl pointer-events-none" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-14">
          <span className="text-xs uppercase tracking-[0.25em] text-[#dfbf83] font-semibold">
            What Our Clients Say
          </span>
          <h2 className="font-serif text-4xl sm:text-5xl font-bold text-[#f6efe4] mt-3 mb-4">
            Loved Across Pakistan
          </h2>
          <p className="text-[#f6efe4]/60 max-w-xl mx-auto">
            Real reviews from verified buyers who brought a piece of Resinelle home.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {TESTIMONIALS.map((t, i) => (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className="glass-panel-dark rounded-2xl p-6 flex flex-col gap-4 border border-[#dfbf83]/15"
            >
              {/* Product image thumbnail */}
              <div className="relative aspect-video rounded-xl overflow-hidden border border-[#dfbf83]/20">
                <ResinImage
                  src={t.image}
                  alt={t.product}
                  sizes="(max-width: 768px) 100vw, 25vw"
                  className="object-cover"
                />
              </div>

              {/* Stars */}
              <div className="flex items-center gap-0.5">
                {Array.from({ length: t.rating }).map((_, si) => (
                  <HiStar key={si} className="w-4 h-4 text-[#dfbf83] fill-current" />
                ))}
              </div>

              {/* Comment */}
              <p className="text-[#f6efe4]/85 text-sm leading-relaxed flex-1 italic">
                &ldquo;{t.comment}&rdquo;
              </p>

              {/* Author */}
              <div className="flex items-center gap-3 pt-2 border-t border-[#dfbf83]/15">
                <div className="w-9 h-9 rounded-full bg-[#a97f43] text-[#1d4b47] font-bold text-sm flex items-center justify-center shrink-0">
                  {t.avatar}
                </div>
                <div>
                  <p className="text-sm font-semibold text-[#f6efe4]">{t.author}</p>
                  <p className="text-[11px] text-[#dfbf83]">{t.location}</p>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
