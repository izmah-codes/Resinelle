"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { HiOutlineEye, HiOutlineEyeOff, HiOutlineLockClosed } from "react-icons/hi";

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [rememberMe, setRememberMe] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      const res = await fetch("/api/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, rememberMe }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Incorrect email or password.");
      } else {
        router.push("/admin");
        router.refresh();
      }
    } catch {
      setError("Unable to sign in right now. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#f6efe4] flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl p-8 border border-[#c98f86]/25 shadow-xl">
        <div className="text-center mb-8">
          <div className="w-12 h-12 rounded-2xl bg-[#1d4b47]/10 border border-[#1d4b47]/20 flex items-center justify-center mx-auto mb-4">
            <HiOutlineLockClosed className="w-6 h-6 text-[#1d4b47]" />
          </div>
          <span className="font-serif text-3xl font-bold tracking-wider text-[#1d4b47] block">
            RESINELLE
          </span>
          <span className="text-[11px] uppercase tracking-[0.24em] text-[#87622c] font-semibold">
            Atelier Admin Sign In
          </span>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-email" className="block text-xs font-semibold text-[#1d4b47] mb-1">
              Admin Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@resinelle.pk"
              className="w-full px-4 py-3 rounded-xl border border-[#c98f86]/35 bg-[#fdfaf6] text-sm text-[#232220] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4b47]"
            />
          </div>

          <div>
            <label htmlFor="admin-password" className="block text-xs font-semibold text-[#1d4b47] mb-1">
              Password
            </label>
            <div className="relative">
              <input
                id="admin-password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                className="w-full px-4 py-3 pr-11 rounded-xl border border-[#c98f86]/35 bg-[#fdfaf6] text-sm text-[#232220] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#1d4b47]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((v) => !v)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#736d65] hover:text-[#1d4b47] p-1 cursor-pointer"
              >
                {showPassword ? (
                  <HiOutlineEyeOff className="w-5 h-5" />
                ) : (
                  <HiOutlineEye className="w-5 h-5" />
                )}
              </button>
            </div>
          </div>

          <label className="flex items-center gap-2 text-xs text-[#645e56] cursor-pointer select-none">
            <input
              type="checkbox"
              checked={rememberMe}
              onChange={(e) => setRememberMe(e.target.checked)}
              className="rounded border-[#c98f86] accent-[#1d4b47]"
            />
            <span>Keep me signed in for 30 days</span>
          </label>

          {error && (
            <p role="alert" className="text-xs font-medium text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2.5">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-[#1d4b47] text-[#f6efe4] text-sm font-bold hover:bg-[#123330] active:scale-[0.99] transition-all cursor-pointer disabled:opacity-55"
          >
            {loading ? "Signing in..." : "Sign In to Dashboard"}
          </button>
        </form>
      </div>
    </div>
  );
}
