"use client";

import React, { useState } from "react";
import { motion } from "framer-motion";
import { HiMail, HiCheckCircle } from "react-icons/hi";

export default function NewsletterSection() {
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [emailError, setEmailError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const validateEmail = (value: string) => {
    const trimmed = value.trim();
    if (!trimmed) return "Please enter your email address.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      return "Please enter a valid email address (e.g. name@example.com).";
    }
    return "";
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const err = validateEmail(email);
    if (err) {
      setEmailError(err);
      return;
    }
    setLoading(true);
    await new Promise((r) => setTimeout(r, 700));
    setSubmitted(true);
    setLoading(false);
  };

  return (
    <section className="py-24 bg-[#f7f4ee] border-t border-[#e8dfd1] relative overflow-hidden">
      <div className="max-w-2xl mx-auto px-6 sm:px-8 text-center relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-center"
        >
          {/* Circular Mail Icon Badge */}
          <div className="w-16 h-16 rounded-full bg-[#1d4b47]/10 flex items-center justify-center border border-[#1d4b47]/20 mb-6 shadow-xs">
            <HiMail className="w-7 h-7 text-[#1d4b47]" />
          </div>

          <span className="text-xs uppercase tracking-[0.25em] text-[#87622c] font-semibold mb-3">
            Join the Studio
          </span>

          <h2 className="font-serif text-3xl sm:text-4xl lg:text-5xl font-bold text-[#1d4b47] tracking-tight mb-4">
            Get 10% Off Your First Order
          </h2>

          <p className="text-[#5e5850] text-base leading-relaxed max-w-xl mx-auto mb-8 font-sans">
            Subscribe to receive early access to new designs, behind-the-scenes studio stories, and exclusive subscriber-only discounts.
          </p>

          {submitted ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              className="bg-white rounded-3xl p-8 border border-[#e8dfd1] shadow-sm flex flex-col items-center gap-3 max-w-md w-full"
            >
              <HiCheckCircle className="w-12 h-12 text-[#1d4b47]" />
              <h3 className="font-serif text-xl font-bold text-[#1d4b47]">
                Welcome to the Studio
              </h3>
              <p className="text-sm text-[#5e5850]">
                Check your inbox for your 10% discount code. Use{" "}
                <strong className="text-[#1d4b47]">WELCOME10</strong> at checkout.
              </p>
            </motion.div>
          ) : (
            <form
              onSubmit={handleSubmit}
              noValidate
              className="w-full max-w-lg flex flex-col gap-3 text-left"
            >
              <div>
                <label
                  htmlFor="newsletter-name"
                  className="block text-xs font-semibold text-[#1d4b47] mb-1 pl-1"
                >
                  First name (optional)
                </label>
                <input
                  id="newsletter-name"
                  name="given-name"
                  type="text"
                  autoComplete="given-name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Amina"
                  className="w-full bg-white border border-[#c98f86]/30 rounded-2xl px-5 py-3.5 text-sm text-[#232220] placeholder-[#736d65]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4b47] shadow-xs transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="newsletter-email"
                  className="block text-xs font-semibold text-[#1d4b47] mb-1 pl-1"
                >
                  Email address *
                </label>
                <div className="flex flex-col sm:flex-row gap-3">
                  <input
                    id="newsletter-email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (emailError) setEmailError("");
                    }}
                    onBlur={() => {
                      if (email.trim()) setEmailError(validateEmail(email));
                    }}
                    aria-invalid={Boolean(emailError)}
                    aria-describedby={emailError ? "newsletter-email-error" : undefined}
                    placeholder="you@example.com"
                    className="flex-1 bg-white border border-[#c98f86]/30 rounded-2xl px-5 py-3.5 text-sm text-[#232220] placeholder-[#736d65]/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4b47] shadow-xs transition-all"
                  />
                  <button
                    type="submit"
                    disabled={loading}
                    className="bg-[#1d4b47] hover:bg-[#123330] text-[#f6efe4] font-bold text-sm px-8 py-3.5 rounded-2xl transition-all duration-200 shadow-md active:scale-[0.98] disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {loading ? "Subscribing..." : "Get 10% Off"}
                  </button>
                </div>
                {emailError && (
                  <p id="newsletter-email-error" role="alert" className="text-xs text-red-600 mt-1.5 pl-1">
                    {emailError}
                  </p>
                )}
              </div>

              <p className="text-xs text-[#645e56] text-center mt-2">
                No spam, ever. Unsubscribe with one click at any time.
              </p>
            </form>
          )}
        </motion.div>
      </div>
    </section>
  );
}
