"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import Modal from "@/components/ui/Modal";
import {
  HiOutlineViewGrid,
  HiOutlineShoppingBag,
  HiOutlineCube,
  HiOutlineTag,
  HiOutlinePhotograph,
  HiOutlineSparkles,
  HiOutlineUsers,
  HiOutlineCog,
  HiOutlineMenu,
  HiOutlineExternalLink,
  HiOutlineLogout,
} from "react-icons/hi";

const NAV_ITEMS = [
  { href: "/admin", label: "Overview", icon: HiOutlineViewGrid, exact: true },
  { href: "/admin/orders", label: "Orders", icon: HiOutlineShoppingBag },
  { href: "/admin/products", label: "Products", icon: HiOutlineCube },
  { href: "/admin/categories", label: "Categories", icon: HiOutlineTag },
  { href: "/admin/media", label: "Media Library", icon: HiOutlinePhotograph },
  { href: "/admin/custom-requests", label: "Custom Requests", icon: HiOutlineSparkles },
  { href: "/admin/customers", label: "Customers", icon: HiOutlineUsers },
  { href: "/admin/settings", label: "Settings", icon: HiOutlineCog },
];

export default function AdminShell({
  children,
  adminName = "Studio Admin",
}: {
  children: React.ReactNode;
  adminName?: string;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [loggingOut, setLoggingOut] = useState(false);

  // Bare layout for /admin/login
  if (pathname === "/admin/login") {
    return <>{children}</>;
  }

  const activeItem =
    NAV_ITEMS.find((item) =>
      item.exact ? pathname === item.href : pathname.startsWith(item.href)
    ) || NAV_ITEMS[0];

  const handleLogout = async () => {
    setLoggingOut(true);
    try {
      await fetch("/api/admin/auth/logout", { method: "POST" });
    } catch {
      // Redirect even if network fails
    }
    router.push("/admin/login");
    router.refresh();
  };

  const renderSidebarContent = (onNavigate?: () => void) => (
    <div className="flex flex-col h-full bg-[#1d4b47] text-[#f6efe4]">
      <div className="px-6 py-5 border-b border-[#dfbf83]/20">
        <Link href="/admin" onClick={onNavigate} className="flex flex-col">
          <span className="font-serif text-2xl font-bold tracking-wider text-[#f6efe4]">
            RESINELLE
          </span>
          <span className="text-[10px] uppercase tracking-[0.24em] text-[#dfbf83] font-semibold">
            Studio Back Office
          </span>
        </Link>
      </div>

      <nav aria-label="Admin navigation" className="flex-1 px-3 py-5 space-y-1 overflow-y-auto">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const isActive = item.exact
            ? pathname === item.href
            : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition-colors cursor-pointer ${
                isActive
                  ? "bg-[#f6efe4] text-[#1d4b47] font-semibold shadow-sm"
                  : "text-[#f6efe4]/80 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon className="w-5 h-5 shrink-0" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-[#dfbf83]/20">
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold text-[#dfbf83] hover:bg-white/10 transition-colors cursor-pointer"
        >
          <span>View storefront</span>
          <HiOutlineExternalLink className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#f7f4ee] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-64 shrink-0 sticky top-0 h-screen">
        {renderSidebarContent()}
      </aside>

      {/* Mobile Sidebar Drawer */}
      <Modal
        isOpen={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        variant="drawer-left"
        ariaLabel="Admin menu"
        hideCloseButton
      >
        {renderSidebarContent(() => setMobileNavOpen(false))}
      </Modal>

      {/* Main Content Area */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-[#e8dfd1] px-4 sm:px-6 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open admin menu"
              className="lg:hidden p-2 rounded-lg text-[#1d4b47] hover:bg-[#f6efe4] transition-colors cursor-pointer"
            >
              <HiOutlineMenu className="w-6 h-6" />
            </button>
            <h1 className="font-serif text-lg sm:text-xl font-bold text-[#1d4b47] truncate">
              {activeItem.label}
            </h1>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-[10px] sm:text-xs font-semibold text-[#1d4b47] border border-[#1d4b47]/25 px-2.5 sm:px-3 py-1.5 rounded-full hover:bg-[#f6efe4] transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>View storefront</span>
              <HiOutlineExternalLink className="w-3.5 h-3.5" />
            </Link>
            <span className="max-w-16 sm:max-w-28 truncate text-[10px] sm:text-xs font-medium text-[#6e685f]">
              {adminName}
            </span>
            <button
              type="button"
              onClick={handleLogout}
              disabled={loggingOut}
              className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8c5249] hover:text-[#1d4b47] px-3 py-1.5 rounded-full border border-[#c98f86]/35 hover:bg-[#f6efe4] transition-colors cursor-pointer disabled:opacity-50"
            >
              <HiOutlineLogout className="w-4 h-4" />
              <span>{loggingOut ? "Signing out..." : "Logout"}</span>
            </button>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
