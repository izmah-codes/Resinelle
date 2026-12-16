"use client";
import React from "react";
import Link from "next/link";
import { HiOutlinePhone, HiOutlineLocationMarker, HiSparkles } from "react-icons/hi";

export default function Footer() {
  return (
    <footer className="bg-[#1d4b47] text-[#f6efe4]">
      <div className="max-w-7xl mx-auto px-6 sm:px-8 lg:px-12 py-16">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-10">

          {/* Brand */}
          <div className="col-span-2 sm:col-span-3 lg:col-span-2 flex flex-col gap-4">
            <Link href="/" className="flex flex-col w-fit">
              <span className="font-serif text-2xl font-bold tracking-widest text-[#f6efe4]">Resinelle</span>
              <span className="text-[10px] uppercase tracking-[0.25em] text-[#dfbf83] font-medium -mt-0.5">
                Artisanal Resin & Botanicals
              </span>
            </Link>
            <p className="text-sm text-[#f6efe4]/80 leading-relaxed max-w-xs">
              Hand-poured resin art with real preserved botanicals, 24K gold leaf, and raw geode crystals. Made in Karachi, Pakistan.
            </p>
            <p className="text-xs text-[#dfbf83]">hello@resinelle.pk</p>
          </div>

          {/* Shop */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#dfbf83] mb-5">Shop</h4>
            <ul className="space-y-3">
              {[
                { name: "All Products", href: "/products" },
                { name: "Trays", href: "/products?category=trays" },
                { name: "Coasters", href: "/products?category=coasters" },
                { name: "Botanicals", href: "/products?category=botanicals" },
                { name: "Clocks & Art", href: "/products?category=clocks-art" },
                { name: "Jewelry", href: "/products?category=jewelry" },
              ].map((l) => (
                <li key={l.name}>
                  <Link href={l.href} className="text-sm text-[#f6efe4]/80 hover:text-[#dfbf83] transition-colors">
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Studio */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#dfbf83] mb-5">Studio</h4>
            <ul className="space-y-3">
              {[
                { name: "Custom Studio", href: "/customize" },
                { name: "Our Story", href: "/about" },
                { name: "Wishlist", href: "/wishlist" },
                { name: "Admin Concierge", href: "/admin" },
              ].map((l) => (
                <li key={l.name}>
                  <Link href={l.href} className="text-sm text-[#f6efe4]/80 hover:text-[#dfbf83] transition-colors">
                    {l.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-[0.2em] text-[#dfbf83] mb-5">Get in Touch</h4>
            <ul className="space-y-3 text-sm text-[#f6efe4]/80">
              <li className="flex items-center gap-2">
                <HiOutlinePhone className="w-4 h-4 text-[#dfbf83]" /> WhatsApp
              </li>
              <li>+92 300 1234567</li>
              <li className="flex items-center gap-2 pt-1">
                <HiOutlineLocationMarker className="w-4 h-4 text-[#dfbf83]" /> Karachi, Pakistan
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom */}
        <div className="mt-14 pt-8 border-t border-[#f6efe4]/15 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#f6efe4]/75">
          <p>© {new Date().getFullYear()} Resinelle Studio. All rights reserved.</p>
          <p className="flex items-center gap-1">
            Handcrafted with <HiSparkles className="w-3.5 h-3.5 text-[#dfbf83]" /> in Pakistan.
          </p>
        </div>
      </div>
    </footer>
  );
}
