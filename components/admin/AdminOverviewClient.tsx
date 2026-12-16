"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { formatPKR } from "@/lib/pricing";
import {
  HiOutlineExclamation,
  HiOutlineShoppingBag,
  HiOutlineCurrencyRupee,
  HiOutlineClock,
  HiOutlineExclamationCircle,
  HiOutlineSparkles,
  HiOutlineArrowRight,
} from "react-icons/hi";

export interface OverviewData {
  metrics: {
    ordersToday: number;
    totalRevenue: number;
    awaitingVerificationCount: number;
    lowStockCount: number;
    pendingCustomRequests: number;
  };
  lowStockProducts: {
    id: string;
    name: string;
    stockQuantity: number;
    stockStatus: string;
  }[];
  recentOrders: {
    id: string;
    orderNumber: string;
    customerName: string;
    shippingCityName: string;
    total: number;
    status: string;
    paymentMethod: string;
    paymentStatus: string;
    createdAt: string;
  }[];
  hasPlaceholderPayments: boolean;
}

export default function AdminOverviewClient({
  initialData,
}: {
  initialData?: OverviewData;
}) {
  const [data, setData] = useState<OverviewData | null>(initialData || null);
  const [error, setError] = useState("");

  useEffect(() => {
    if (initialData) return;
    fetch("/api/admin/overview", { cache: "no-store" })
      .then(async (response) => {
        const result = (await response.json()) as OverviewData & { error?: string };
        if (!response.ok) throw new Error(result.error || "Could not load overview.");
        setData(result);
      })
      .catch((loadError: unknown) => {
        setError(
          loadError instanceof Error ? loadError.message : "Could not load overview."
        );
      });
  }, [initialData]);

  if (error) {
    return (
      <p role="alert" className="rounded-2xl border border-red-200 bg-red-50 p-5 text-sm text-red-800">
        {error}
      </p>
    );
  }
  if (!data) {
    return <p className="rounded-2xl bg-white p-6 text-sm text-[#6e6a64]">Loading overview...</p>;
  }

  const cards = [
    {
      label: "Orders Today",
      value: String(data.metrics.ordersToday),
      icon: HiOutlineShoppingBag,
      href: "/admin/orders",
      accent: "bg-[#1d4b47]/10 text-[#1d4b47]",
    },
    {
      label: "Total Revenue",
      value: formatPKR(data.metrics.totalRevenue),
      icon: HiOutlineCurrencyRupee,
      href: "/admin/orders",
      accent: "bg-[#dfbf83]/25 text-[#8a6530]",
    },
    {
      label: "Awaiting Verification",
      value: String(data.metrics.awaitingVerificationCount),
      icon: HiOutlineClock,
      href: "/admin/orders?status=Awaiting+payment+verification",
      accent:
        data.metrics.awaitingVerificationCount > 0
          ? "bg-amber-100 text-amber-900"
          : "bg-[#1d4b47]/10 text-[#1d4b47]",
    },
    {
      label: "Low Stock Pieces",
      value: String(data.metrics.lowStockCount),
      icon: HiOutlineExclamationCircle,
      href: "/admin/products",
      accent:
        data.metrics.lowStockCount > 0
          ? "bg-[#c98f86]/20 text-[#9c5247]"
          : "bg-[#1d4b47]/10 text-[#1d4b47]",
    },
  ];

  return (
    <div className="space-y-6">
      {data.hasPlaceholderPayments && (
        <div
          role="alert"
          className="rounded-2xl border border-amber-300 bg-amber-50 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
        >
          <div className="flex items-start gap-3">
            <HiOutlineExclamation className="w-5 h-5 text-amber-800 shrink-0 mt-0.5" />
            <div>
              <p className="text-sm font-semibold text-amber-950">
                Payment accounts are still using placeholder details
              </p>
              <p className="text-xs text-amber-900 mt-0.5">
                Customers choosing Easypaisa, JazzCash or Bank Transfer currently see placeholder
                account details. Update them in Settings before taking live prepaid orders.
              </p>
            </div>
          </div>
          <Link
            href="/admin/settings"
            className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-amber-900 text-white text-xs font-semibold hover:bg-amber-950 transition-colors shrink-0 min-h-[44px]"
          >
            Update Settings
            <HiOutlineArrowRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* KPI Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon;
          return (
            <Link
              key={card.label}
              href={card.href}
              className="bg-white border border-[#e2d9cd] rounded-2xl p-5 hover:shadow-md hover:border-[#a97f43]/50 transition-all cursor-pointer"
            >
              <div className="flex items-center justify-between mb-3">
                <span className="text-xs uppercase tracking-wider font-semibold text-[#6e6a64]">
                  {card.label}
                </span>
                <span className={`p-2 rounded-xl ${card.accent}`}>
                  <Icon className="w-5 h-5" />
                </span>
              </div>
              <p className="font-serif text-2xl sm:text-3xl font-bold text-[#1d4b47]">
                {card.value}
              </p>
            </Link>
          );
        })}
      </div>

      {/* Pending custom requests banner */}
      {data.metrics.pendingCustomRequests > 0 && (
        <div className="bg-white border border-[#e2d9cd] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="p-2.5 rounded-xl bg-[#c98f86]/15 text-[#9c5247]">
              <HiOutlineSparkles className="w-5 h-5" />
            </span>
            <div>
              <p className="text-sm font-semibold text-[#1d4b47]">
                {data.metrics.pendingCustomRequests} new bespoke custom request
                {data.metrics.pendingCustomRequests === 1 ? "" : "s"} waiting for review
              </p>
              <p className="text-xs text-[#6e6a64]">
                Review requested colours, extras and send quotes in Custom Requests.
              </p>
            </div>
          </div>
          <Link
            href="/admin/custom-requests"
            className="inline-flex items-center justify-center px-4 py-2.5 rounded-xl border border-[#1d4b47] text-[#1d4b47] text-xs font-semibold hover:bg-[#1d4b47] hover:text-white transition-colors min-h-[44px]"
          >
            Review Custom Requests
          </Link>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Orders */}
        <div className="lg:col-span-2 bg-white border border-[#e2d9cd] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#eee6d9] flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-[#1d4b47]">Recent Orders</h2>
            <Link
              href="/admin/orders"
              className="text-xs font-semibold text-[#a97f43] hover:text-[#1d4b47] transition-colors"
            >
              View all orders
            </Link>
          </div>
          {data.recentOrders.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#6e6a64]">
              No customer orders have been placed yet.
            </div>
          ) : (
            <div className="divide-y divide-[#eee6d9]">
              {data.recentOrders.map((order) => (
                <Link
                  key={order.id}
                  href={`/admin/orders?order=${encodeURIComponent(order.orderNumber)}`}
                  className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 hover:bg-[#fdfaf6] transition-colors"
                >
                  <div>
                    <p className="text-sm font-semibold text-[#1d4b47]">
                      {order.orderNumber} · {order.customerName}
                    </p>
                    <p className="text-xs text-[#6e6a64]">
                      {order.shippingCityName} · {order.paymentMethod} ·{" "}
                      {new Date(order.createdAt).toLocaleDateString("en-PK", {
                        day: "numeric",
                        month: "short",
                      })}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 self-start sm:self-center">
                    <span
                      className={`text-[11px] font-semibold px-2.5 py-1 rounded-full ${
                        order.status === "Awaiting payment verification"
                          ? "bg-amber-100 text-amber-900"
                          : order.status === "Paid" || order.status === "Delivered"
                          ? "bg-green-100 text-green-800"
                          : order.status === "Cancelled"
                          ? "bg-red-100 text-red-800"
                          : "bg-[#f6efe4] text-[#1d4b47]"
                      }`}
                    >
                      {order.status}
                    </span>
                    <span className="text-sm font-bold text-[#1d4b47]">
                      {formatPKR(order.total)}
                    </span>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Low stock */}
        <div className="bg-white border border-[#e2d9cd] rounded-2xl overflow-hidden">
          <div className="px-5 py-4 border-b border-[#eee6d9] flex items-center justify-between">
            <h2 className="font-serif text-lg font-bold text-[#1d4b47]">Low Stock Watch</h2>
            <Link
              href="/admin/products"
              className="text-xs font-semibold text-[#a97f43] hover:text-[#1d4b47]"
            >
              Manage
            </Link>
          </div>
          {data.lowStockProducts.length === 0 ? (
            <div className="p-8 text-center text-sm text-[#6e6a64]">
              All pieces are well stocked.
            </div>
          ) : (
            <div className="divide-y divide-[#eee6d9]">
              {data.lowStockProducts.map((p) => (
                <div key={p.id} className="px-5 py-3 flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-[#1d4b47] truncate">{p.name}</p>
                    <p className="text-xs text-[#6e6a64]">{p.stockStatus}</p>
                  </div>
                  <span
                    className={`text-xs font-bold px-2.5 py-1 rounded-full shrink-0 ${
                      p.stockQuantity === 0
                        ? "bg-red-100 text-red-800"
                        : "bg-amber-100 text-amber-900"
                    }`}
                  >
                    {p.stockQuantity} left
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
