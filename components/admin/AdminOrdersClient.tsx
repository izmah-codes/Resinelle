"use client";

import React, { useEffect, useState, useMemo } from "react";
import Modal from "@/components/ui/Modal";
import ResinImage from "@/components/ui/ResinImage";
import { useToast } from "@/components/ui/ToastContext";
import { formatPKR } from "@/lib/pricing";
import { Order, OrderStatus } from "@/lib/types";
import { HiOutlineCheckCircle, HiOutlineSearch, HiOutlineEye } from "react-icons/hi";

const ALL_STATUSES: ("All" | OrderStatus)[] = [
  "All",
  "New",
  "Awaiting payment verification",
  "Paid",
  "In production",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const WORKFLOW_STATUSES: OrderStatus[] = [
  "New",
  "Awaiting payment verification",
  "Paid",
  "In production",
  "Shipped",
  "Delivered",
  "Cancelled",
];

function getStatusBadgeClass(status: string) {
  switch (status) {
    case "Awaiting payment verification":
      return "bg-amber-100 text-amber-900 border-amber-200";
    case "Paid":
    case "Delivered":
      return "bg-green-100 text-green-800 border-green-200";
    case "Cancelled":
      return "bg-red-100 text-red-800 border-red-200";
    case "Shipped":
    case "In production":
      return "bg-blue-100 text-blue-900 border-blue-200";
    default:
      return "bg-[#f6efe4] text-[#1d4b47] border-[#e2d9cd]";
  }
}

export default function AdminOrdersClient({
  initialOrders,
  initialStatusFilter = "All",
  initialSelectedOrderNumber,
}: {
  initialOrders: Order[];
  initialStatusFilter?: string;
  initialSelectedOrderNumber?: string;
}) {
  const { showToast } = useToast();
  const [orders, setOrders] = useState<Order[]>(initialOrders);
  const [statusFilter, setStatusFilter] = useState<string>(
    ALL_STATUSES.includes(initialStatusFilter as "All" | OrderStatus)
      ? initialStatusFilter
      : "All"
  );
  const [search, setSearch] = useState("");
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(() => {
    if (!initialSelectedOrderNumber) return null;
    return (
      initialOrders.find((o) => o.orderNumber === initialSelectedOrderNumber) || null
    );
  });
  const [savingId, setSavingId] = useState<string | null>(null);
  const [loading, setLoading] = useState(initialOrders.length === 0);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    if (initialOrders.length > 0) return;
    fetch("/api/admin/orders", { cache: "no-store" })
      .then(async (response) => {
        const data = (await response.json()) as { orders?: Order[]; error?: string };
        if (!response.ok || !data.orders) {
          throw new Error(data.error || "Could not load orders.");
        }
        setOrders(data.orders);
        if (initialSelectedOrderNumber) {
          setSelectedOrder(
            data.orders.find((order) => order.orderNumber === initialSelectedOrderNumber) ||
              null
          );
        }
      })
      .catch((error: unknown) => {
        setLoadError(error instanceof Error ? error.message : "Could not load orders.");
      })
      .finally(() => setLoading(false));
  }, [initialOrders.length, initialSelectedOrderNumber]);

  const filteredOrders = useMemo(() => {
    const q = search.trim().toLowerCase();
    return orders.filter((order) => {
      if (statusFilter !== "All" && order.status !== statusFilter) return false;
      if (q) {
        return (
          order.orderNumber.toLowerCase().includes(q) ||
          order.customerName.toLowerCase().includes(q) ||
          order.customerPhone.toLowerCase().includes(q) ||
          order.shippingCityName.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [orders, statusFilter, search]);

  const updateOrderStatus = async (orderId: string, status: OrderStatus) => {
    setSavingId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        throw new Error(data.error || "Failed to update order.");
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, ...data.order } : o))
      );
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, ...data.order } : prev));
      }
      showToast(`Order status updated to ${status}.`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to update order.", "error");
    } finally {
      setSavingId(null);
    }
  };

  const handleMarkPaid = async (orderId: string) => {
    setSavingId(orderId);
    try {
      const res = await fetch(`/api/admin/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ markPaid: true }),
      });
      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        throw new Error(data.error || "Failed to mark order as paid.");
      }
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, ...data.order } : o))
      );
      if (selectedOrder?.id === orderId) {
        setSelectedOrder((prev) => (prev ? { ...prev, ...data.order } : prev));
      }
      showToast("Payment verified and order marked as Paid.", "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Update failed.", "error");
    } finally {
      setSavingId(null);
    }
  };

  return (
    <div className="space-y-5">
      {loadError && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {loadError}
        </p>
      )}
      {loading && (
        <p className="rounded-xl bg-white p-4 text-sm text-[#6e6a64]">Loading orders...</p>
      )}
      {/* Toolbar */}
      <div className="bg-white border border-[#e2d9cd] rounded-2xl p-4 space-y-4">
        <div className="flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1 max-w-md">
            <HiOutlineSearch className="w-4 h-4 text-[#6e6a64] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search order number, customer, phone or city..."
              aria-label="Search orders"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#d6cfc4] bg-[#fdfaf6] text-sm focus:outline-none focus:border-[#1d4b47]"
            />
          </div>
          <span className="text-xs font-medium text-[#6e6a64] self-start sm:self-center">
            Showing {filteredOrders.length} order{filteredOrders.length === 1 ? "" : "s"}
          </span>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {ALL_STATUSES.map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setStatusFilter(status)}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold whitespace-nowrap transition-colors cursor-pointer min-h-[40px] ${
                statusFilter === status
                  ? "bg-[#1d4b47] text-white"
                  : "bg-[#f6efe4] text-[#4a4a4a] hover:bg-[#ece2d3]"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Orders List / Table */}
      {filteredOrders.length === 0 ? (
        <div className="bg-white border border-[#e2d9cd] rounded-2xl p-10 text-center text-sm text-[#6e6a64]">
          No orders match your current filter.
        </div>
      ) : (
        <>
          {/* Desktop Table */}
          <div className="hidden md:block bg-white border border-[#e2d9cd] rounded-2xl overflow-hidden">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#f6efe4]/70 border-b border-[#e2d9cd] text-[11px] uppercase tracking-wider text-[#6e6a64]">
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Customer</th>
                  <th className="py-3 px-4">Payment</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#eee6d9] text-sm">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#fdfaf6]">
                    <td className="py-3.5 px-4">
                      <p className="font-semibold text-[#1d4b47]">{order.orderNumber}</p>
                      <p className="text-xs text-[#6e6a64]">
                        {new Date(order.createdAt).toLocaleDateString("en-PK", {
                          day: "numeric",
                          month: "short",
                          year: "numeric",
                        })}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[#2c2c2c]">{order.customerName}</p>
                      <p className="text-xs text-[#6e6a64]">
                        {order.customerPhone} · {order.shippingCityName}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="text-xs font-semibold text-[#1d4b47]">
                        {order.paymentMethod}
                      </p>
                      <p className="text-[11px] text-[#6e6a64] capitalize">
                        {order.paymentStatus.replace("_", " ")}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-block text-xs font-semibold px-2.5 py-1 rounded-full border ${getStatusBadgeClass(
                          order.status
                        )}`}
                      >
                        {order.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-bold text-[#1d4b47]">
                      {formatPKR(order.total)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        {order.paymentStatus !== "paid" && order.paymentMethod !== "COD" && (
                          <button
                            type="button"
                            disabled={savingId === order.id}
                            onClick={() => handleMarkPaid(order.id)}
                            className="px-3 py-1.5 rounded-lg bg-green-700 text-white text-xs font-semibold hover:bg-green-800 transition-colors cursor-pointer disabled:opacity-50"
                          >
                            Mark as paid
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => setSelectedOrder(order)}
                          className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg border border-[#d6cfc4] text-[#1d4b47] text-xs font-semibold hover:bg-[#f6efe4] transition-colors cursor-pointer"
                        >
                          <HiOutlineEye className="w-4 h-4" />
                          Details
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Stacked Cards */}
          <div className="md:hidden space-y-3">
            {filteredOrders.map((order) => (
              <div
                key={order.id}
                className="bg-white border border-[#e2d9cd] rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <p className="font-semibold text-sm text-[#1d4b47]">
                      {order.orderNumber}
                    </p>
                    <p className="text-xs text-[#6e6a64]">
                      {order.customerName} · {order.shippingCityName}
                    </p>
                  </div>
                  <span className="font-bold text-sm text-[#1d4b47]">
                    {formatPKR(order.total)}
                  </span>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span
                    className={`text-[11px] font-semibold px-2.5 py-1 rounded-full border ${getStatusBadgeClass(
                      order.status
                    )}`}
                  >
                    {order.status}
                  </span>
                  <span className="text-xs text-[#6e6a64]">
                    {order.paymentMethod} ({order.paymentStatus.replace("_", " ")})
                  </span>
                </div>
                <div className="flex gap-2 pt-1">
                  {order.paymentStatus !== "paid" && order.paymentMethod !== "COD" && (
                    <button
                      type="button"
                      disabled={savingId === order.id}
                      onClick={() => handleMarkPaid(order.id)}
                      className="flex-1 min-h-[44px] rounded-xl bg-green-700 text-white text-xs font-semibold cursor-pointer disabled:opacity-50"
                    >
                      Mark as paid
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedOrder(order)}
                    className="flex-1 min-h-[44px] rounded-xl border border-[#1d4b47] text-[#1d4b47] text-xs font-semibold cursor-pointer"
                  >
                    View Details
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {/* Order Detail Modal */}
      <Modal
        isOpen={Boolean(selectedOrder)}
        onClose={() => setSelectedOrder(null)}
        title={selectedOrder ? `Order ${selectedOrder.orderNumber}` : "Order Details"}
        maxWidthClass="max-w-2xl"
      >
        {selectedOrder && (
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[#fdfaf6] border border-[#e2d9cd] rounded-2xl p-4 text-sm">
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-[#6e6a64] mb-1">
                  Customer
                </p>
                <p className="font-semibold text-[#1d4b47]">{selectedOrder.customerName}</p>
                <p className="text-[#4a4a4a]">{selectedOrder.customerPhone}</p>
                {selectedOrder.customerEmail && (
                  <p className="text-[#6e6a64] text-xs">{selectedOrder.customerEmail}</p>
                )}
              </div>
              <div>
                <p className="text-xs uppercase tracking-wider font-semibold text-[#6e6a64] mb-1">
                  Delivery Address
                </p>
                <p className="font-medium text-[#1d4b47]">{selectedOrder.shippingCityName}</p>
                <p className="text-xs text-[#4a4a4a]">{selectedOrder.shippingAddress}</p>
                {selectedOrder.notes && (
                  <p className="text-xs text-[#a97f43] mt-1">Note: {selectedOrder.notes}</p>
                )}
              </div>
            </div>

            {/* Workflow Status */}
            <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border border-[#e2d9cd] rounded-2xl p-4">
              <div className="flex-1">
                <label
                  htmlFor="order-status-select"
                  className="block text-xs font-semibold text-[#1d4b47] mb-1.5"
                >
                  Order Workflow Status
                </label>
                <select
                  id="order-status-select"
                  value={selectedOrder.status}
                  disabled={savingId === selectedOrder.id}
                  onChange={(e) =>
                    updateOrderStatus(selectedOrder.id, e.target.value as OrderStatus)
                  }
                  className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6cfc4] bg-white text-sm text-[#1d4b47] focus:outline-none focus:border-[#1d4b47]"
                >
                  {WORKFLOW_STATUSES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
              {selectedOrder.paymentStatus !== "paid" && (
                <button
                  type="button"
                  disabled={savingId === selectedOrder.id}
                  onClick={() => handleMarkPaid(selectedOrder.id)}
                  className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-green-700 text-white text-sm font-semibold hover:bg-green-800 transition-colors cursor-pointer min-h-[44px] disabled:opacity-50"
                >
                  <HiOutlineCheckCircle className="w-5 h-5" />
                  Mark as paid
                </button>
              )}
            </div>

            {/* Payment Verification Info */}
            <div className="border border-[#e2d9cd] rounded-2xl p-4 space-y-3 text-sm">
              <div className="flex items-center justify-between">
                <span className="font-semibold text-[#1d4b47]">
                  Payment: {selectedOrder.paymentMethod}
                </span>
                <span
                  className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                    selectedOrder.paymentStatus === "paid"
                      ? "bg-green-100 text-green-800"
                      : selectedOrder.paymentStatus === "awaiting_verification"
                      ? "bg-amber-100 text-amber-900"
                      : "bg-stone-100 text-stone-700"
                  }`}
                >
                  {selectedOrder.paymentStatus.replace("_", " ")}
                </span>
              </div>

              {selectedOrder.paymentMethod !== "COD" && (
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs bg-[#fdfaf6] p-3 rounded-xl">
                  <div>
                    <span className="text-[#6e6a64] block">Sender Name</span>
                    <span className="font-semibold text-[#1d4b47]">
                      {selectedOrder.senderAccountName || "Not provided"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#6e6a64] block">Sender Account / Phone</span>
                    <span className="font-semibold text-[#1d4b47]">
                      {selectedOrder.senderAccountNumber || "Not provided"}
                    </span>
                  </div>
                  <div>
                    <span className="text-[#6e6a64] block">Transaction ID</span>
                    <span className="font-semibold text-[#1d4b47]">
                      {selectedOrder.transactionId || "Not provided"}
                    </span>
                  </div>
                </div>
              )}

              {selectedOrder.paymentProofUrl && (
                <div>
                  <p className="text-xs font-semibold text-[#6e6a64] mb-2">
                    Uploaded Payment Proof
                  </p>
                  <a
                    href={selectedOrder.paymentProofUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block border border-[#e2d9cd] rounded-xl overflow-hidden hover:opacity-90"
                  >
                    <div className="w-48 h-48 relative">
                      <ResinImage
                        src={selectedOrder.paymentProofUrl}
                        alt={`Payment proof for ${selectedOrder.orderNumber}`}
                        sizes="192px"
                        className="object-contain bg-stone-50"
                      />
                    </div>
                  </a>
                </div>
              )}
            </div>

            {/* Line Items */}
            <div className="space-y-3">
              <h3 className="font-serif text-base font-bold text-[#1d4b47]">
                Items ({selectedOrder.items.length})
              </h3>
              <div className="divide-y divide-[#eee6d9] border border-[#e2d9cd] rounded-2xl overflow-hidden">
                {selectedOrder.items.map((item) => (
                  <div key={item.id} className="p-3.5 flex items-center gap-3">
                    <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#e2d9cd] shrink-0">
                      <ResinImage
                        src={item.productImage}
                        alt={item.productName}
                        sizes="48px"
                        className="object-cover"
                      />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-semibold text-[#1d4b47] truncate">
                        {item.productName}
                      </p>
                      <p className="text-xs text-[#6e6a64]">
                        Qty {item.quantity}
                        {item.selectedSize ? ` · ${item.selectedSize}` : ""} ·{" "}
                        {formatPKR(item.price)} each
                      </p>
                    </div>
                    <span className="text-sm font-bold text-[#1d4b47]">
                      {formatPKR(item.price * item.quantity)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="bg-[#f6efe4]/60 rounded-2xl p-4 text-sm space-y-1.5">
                <div className="flex justify-between text-[#4a4a4a]">
                  <span>Subtotal</span>
                  <span>{formatPKR(selectedOrder.subtotal)}</span>
                </div>
                {selectedOrder.discountAmount > 0 && (
                  <div className="flex justify-between text-green-700">
                    <span>
                      Discount {selectedOrder.promoCode ? `(${selectedOrder.promoCode})` : ""}
                    </span>
                    <span>-{formatPKR(selectedOrder.discountAmount)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#4a4a4a]">
                  <span>Shipping ({selectedOrder.shippingCityName})</span>
                  <span>
                    {selectedOrder.shippingFee === 0
                      ? "Free"
                      : formatPKR(selectedOrder.shippingFee)}
                  </span>
                </div>
                <div className="flex justify-between font-bold text-base text-[#1d4b47] pt-2 border-t border-[#d6cfc4]">
                  <span>Total</span>
                  <span>{formatPKR(selectedOrder.total)}</span>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
