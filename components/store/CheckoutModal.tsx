"use client";

import React, { useState } from "react";
import { motion, AnimatePresence, useReducedMotion } from "framer-motion";
import { useCartWishlist } from "@/context/CartWishlistContext";
import { formatPKR } from "@/lib/pricing";
import { isValidPakistaniMobile } from "@/lib/phone";
import { Order, PaymentMethod } from "@/lib/types";
import Modal from "@/components/ui/Modal";
import ResinImage from "@/components/store/StoreResinImage";
import ResinDropLoader from "@/components/store/ResinDropLoader";
import {
  HiCheckCircle,
  HiOutlineTruck,
  HiCreditCard,
  HiOutlinePhone,
  HiOutlineUser,
  HiOutlineLocationMarker,
  HiOutlineClipboardCopy,
  HiCheck,
  HiOutlineUpload,
  HiOutlineRefresh,
} from "react-icons/hi";

type Step = "details" | "review" | "confirmation";

const ORDER_FLAKES = [
  { id: "flake-a", left: "8%", delay: 0 },
  { id: "flake-b", left: "17%", delay: 0.03 },
  { id: "flake-c", left: "26%", delay: 0.06 },
  { id: "flake-d", left: "35%", delay: 0.09 },
  { id: "flake-e", left: "44%", delay: 0.12 },
  { id: "flake-f", left: "53%", delay: 0.15 },
  { id: "flake-g", left: "62%", delay: 0.18 },
  { id: "flake-h", left: "71%", delay: 0.21 },
  { id: "flake-i", left: "80%", delay: 0.24 },
  { id: "flake-j", left: "89%", delay: 0.27 },
];

function CopyFieldButton({ value, label }: { value: string; label: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // ignore clipboard restrictions
    }
  };

  return (
    <button
      type="button"
      onClick={handleCopy}
      aria-label={`Copy ${label}`}
      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#f6efe4] border border-[#c98f86]/30 text-[11px] font-semibold text-[#1d4b47] hover:bg-[#eee4d4] transition-colors cursor-pointer shrink-0"
    >
      {copied ? (
        <>
          <HiCheck className="w-3.5 h-3.5 text-[#2c6863]" />
          Copied
        </>
      ) : (
        <>
          <HiOutlineClipboardCopy className="w-3.5 h-3.5" />
          Copy
        </>
      )}
    </button>
  );
}

function CheckoutModalBody({ onRequestClose }: { onRequestClose: () => void }) {
  const {
    cart,
    clearCart,
    shippingCities,
    storeSettings,
    customer,
    subtotal,
    discountAmount,
    shippingFee,
    isFreeShipping,
    total,
    appliedPromo,
    selectedCityId,
    setSelectedCityId,
    selectedCity,
  } = useCartWishlist();
  const reduceMotion = useReducedMotion();

  const [step, setStep] = useState<Step>("details");
  const [loading, setLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);
  const [touched, setTouched] = useState<Record<string, boolean>>({});

  const [name, setName] = useState(customer?.name || "");
  const [phone, setPhone] = useState(customer?.phone || "");
  const [email, setEmail] = useState(customer?.email || "");
  const [address, setAddress] = useState(customer?.defaultAddress || "");
  const [payment, setPayment] = useState<PaymentMethod>("COD");
  const [saveDetails, setSaveDetails] = useState(false);

  // Prepaid transfer fields
  const [senderAccountName, setSenderAccountName] = useState("");
  const [senderAccountNumber, setSenderAccountNumber] = useState("");
  const [transactionId, setTransactionId] = useState("");
  const [paymentProofUrl, setPaymentProofUrl] = useState("");
  const [proofUploading, setProofUploading] = useState(false);
  const [proofError, setProofError] = useState("");

  const isPrepaid = payment !== "COD";

  const handleBlur = (field: string) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const errors = {
    name: !name.trim() ? "Full name is required." : "",
    phone: !isValidPakistaniMobile(phone)
      ? "Enter a valid Pakistani mobile number (03XX-XXXXXXX)."
      : "",
    email:
      email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())
        ? "Enter a valid email address."
        : "",
    address: !address.trim() ? "Delivery address is required." : "",
    city: !selectedCity ? "Please choose a delivery city." : "",
    senderAccountName:
      isPrepaid && !senderAccountName.trim()
        ? "Sender account title is required."
        : "",
    senderAccountNumber:
      isPrepaid && !senderAccountNumber.trim()
        ? "Sender account or mobile number is required."
        : "",
    transactionId:
      isPrepaid && !transactionId.trim()
        ? "Transaction / reference ID is required."
        : "",
  };

  const hasDetailsErrors = Boolean(
    errors.name ||
      errors.phone ||
      errors.email ||
      errors.address ||
      errors.city ||
      errors.senderAccountName ||
      errors.senderAccountNumber ||
      errors.transactionId
  );

  const handleProofUpload = async (file: File | undefined) => {
    if (!file) return;
    setProofError("");
    setProofUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("purpose", "payment-proof");
      const res = await fetch("/api/upload", { method: "POST", body: formData });
      const data = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !data.url) {
        setProofError(data.error || "Could not upload screenshot.");
      } else {
        setPaymentProofUrl(data.url);
      }
    } catch {
      setProofError("Upload failed. Please try again.");
    } finally {
      setProofUploading(false);
    }
  };

  const handleContinueToReview = (e: React.FormEvent) => {
    e.preventDefault();
    setTouched({
      name: true,
      phone: true,
      email: true,
      address: true,
      city: true,
      senderAccountName: true,
      senderAccountNumber: true,
      transactionId: true,
    });
    if (hasDetailsErrors) return;
    setSubmitError("");
    setStep("review");
  };

  const handlePlaceOrder = async () => {
    if (loading || !selectedCity) return;
    setLoading(true);
    setSubmitError("");
    try {
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: name,
          customerEmail: email,
          customerPhone: phone,
          shippingCityId: selectedCity.id,
          shippingAddress: address,
          paymentMethod: payment,
          senderAccountName: isPrepaid ? senderAccountName : undefined,
          senderAccountNumber: isPrepaid ? senderAccountNumber : undefined,
          transactionId: isPrepaid ? transactionId : undefined,
          paymentProofUrl: isPrepaid && paymentProofUrl ? paymentProofUrl : undefined,
          promoCode: appliedPromo?.code ?? null,
          saveDetails: Boolean(customer && saveDetails),
          items: cart,
        }),
      });
      const data = (await res.json()) as { order?: Order; error?: string };
      if (!res.ok || !data.order) {
        setSubmitError(data.error || "Could not complete your order. Please try again.");
        return;
      }

      setConfirmedOrder(data.order);
      setStep("confirmation");
      clearCart();
    } catch {
      setSubmitError("Network error while placing your order. Please retry.");
    } finally {
      setLoading(false);
    }
  };

  const activeAccount =
    payment === "Easypaisa"
      ? {
          title: storeSettings?.easypaisaTitle || "PLACEHOLDER - Resinelle Studio",
          number: storeSettings?.easypaisaNumber || "0300-0000000",
        }
      : payment === "JazzCash"
      ? {
          title: storeSettings?.jazzcashTitle || "PLACEHOLDER - Resinelle Studio",
          number: storeSettings?.jazzcashNumber || "0300-0000000",
        }
      : null;

  return (
    <div className="px-6 pb-8 pt-5">
      {step === "details" && (
        <form onSubmit={handleContinueToReview} noValidate className="flex flex-col gap-4">
          <div className="flex flex-col gap-1">
            <label
              htmlFor="checkout-name"
              className="text-xs font-semibold text-[#1d4b47] flex items-center gap-1.5"
            >
              <HiOutlineUser className="w-3.5 h-3.5" /> Full Name *
            </label>
            <input
              id="checkout-name"
              data-autofocus
              type="text"
              required
              autoComplete="name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              onBlur={() => handleBlur("name")}
              aria-invalid={Boolean(touched.name && errors.name)}
              aria-describedby={touched.name && errors.name ? "checkout-name-err" : undefined}
              placeholder="Zainab Ahmed"
              className="w-full px-4 py-3 border border-[#c98f86]/35 rounded-xl text-sm bg-white text-[#232220]"
            />
            {touched.name && errors.name && (
              <p id="checkout-name-err" className="text-xs text-red-600">
                {errors.name}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="checkout-phone"
              className="text-xs font-semibold text-[#1d4b47] flex items-center gap-1.5"
            >
              <HiOutlinePhone className="w-3.5 h-3.5" /> Mobile / WhatsApp Number *
            </label>
            <input
              id="checkout-phone"
              type="tel"
              required
              autoComplete="tel"
              inputMode="tel"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              onBlur={() => handleBlur("phone")}
              aria-invalid={Boolean(touched.phone && errors.phone)}
              aria-describedby={touched.phone && errors.phone ? "checkout-phone-err" : undefined}
              placeholder="0300-1234567"
              className="w-full px-4 py-3 border border-[#c98f86]/35 rounded-xl text-sm bg-white text-[#232220]"
            />
            {touched.phone && errors.phone && (
              <p id="checkout-phone-err" className="text-xs text-red-600">
                {errors.phone}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label htmlFor="checkout-email" className="text-xs font-semibold text-[#1d4b47]">
              Email (for receipt, optional)
            </label>
            <input
              id="checkout-email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => handleBlur("email")}
              aria-invalid={Boolean(touched.email && errors.email)}
              aria-describedby={touched.email && errors.email ? "checkout-email-err" : undefined}
              placeholder="zainab@email.com"
              className="w-full px-4 py-3 border border-[#c98f86]/35 rounded-xl text-sm bg-white text-[#232220]"
            />
            {touched.email && errors.email && (
              <p id="checkout-email-err" className="text-xs text-red-600">
                {errors.email}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="checkout-address"
              className="text-xs font-semibold text-[#1d4b47] flex items-center gap-1.5"
            >
              <HiOutlineLocationMarker className="w-3.5 h-3.5" /> Delivery Address *
            </label>
            <textarea
              id="checkout-address"
              required
              autoComplete="street-address"
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              onBlur={() => handleBlur("address")}
              aria-invalid={Boolean(touched.address && errors.address)}
              aria-describedby={touched.address && errors.address ? "checkout-address-err" : undefined}
              placeholder="House #, Street, Block, Area..."
              rows={2}
              className="w-full px-4 py-3 border border-[#c98f86]/35 rounded-xl text-sm bg-white text-[#232220] resize-y"
            />
            {touched.address && errors.address && (
              <p id="checkout-address-err" className="text-xs text-red-600">
                {errors.address}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1">
            <label
              htmlFor="checkout-city"
              className="text-xs font-semibold text-[#1d4b47] flex items-center gap-1.5"
            >
              <HiOutlineTruck className="w-3.5 h-3.5" /> Shipping City *
            </label>
            <select
              id="checkout-city"
              required
              value={selectedCityId}
              onChange={(e) => setSelectedCityId(e.target.value)}
              onBlur={() => handleBlur("city")}
              aria-invalid={Boolean(touched.city && errors.city)}
              aria-describedby={touched.city && errors.city ? "checkout-city-err" : undefined}
              className="w-full px-4 py-3 border border-[#c98f86]/35 rounded-xl text-sm bg-white text-[#232220] cursor-pointer"
            >
              <option value="" disabled>
                Select your city
              </option>
              {shippingCities.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.city} — {formatPKR(c.fee)} ({c.estimatedDays})
                </option>
              ))}
            </select>
            {touched.city && errors.city && (
              <p id="checkout-city-err" className="text-xs text-red-600">
                {errors.city}
              </p>
            )}
          </div>

          {customer && (
            <label className="flex items-center gap-2 text-xs text-[#5e5850] cursor-pointer">
              <input
                type="checkbox"
                checked={saveDetails}
                onChange={(e) => setSaveDetails(e.target.checked)}
                className="accent-[#1d4b47] rounded"
              />
              <span>Save my delivery details for next time</span>
            </label>
          )}

          {/* Payment Method */}
          <fieldset className="flex flex-col gap-2 pt-1">
            <legend className="text-xs font-semibold text-[#1d4b47] flex items-center gap-1.5 mb-1">
              <HiCreditCard className="w-3.5 h-3.5" /> Payment Method
            </legend>
            <div className="grid grid-cols-2 gap-2">
              {(["COD", "Easypaisa", "JazzCash", "Bank Transfer"] as PaymentMethod[]).map(
                (method) => (
                  <button
                    key={method}
                    type="button"
                    onClick={() => setPayment(method)}
                    aria-pressed={payment === method}
                    className={`py-2.5 px-3 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                      payment === method
                        ? "bg-[#1d4b47] text-[#f6efe4] border-[#1d4b47] shadow-sm"
                        : "bg-white text-[#645e56] border-[#c98f86]/25 hover:border-[#1d4b47]/40"
                    }`}
                  >
                    {method === "COD" ? "Cash on Delivery" : method}
                  </button>
                )
              )}
            </div>
          </fieldset>

          {/* Payment Guidance Panel */}
          <AnimatePresence mode="wait">
            {payment === "COD" ? (
              <motion.div
                key="cod-panel"
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.2 }}
                className="bg-[#f6efe4]/80 border border-[#c98f86]/25 rounded-2xl p-3.5 text-xs text-[#5e5850]"
              >
                You will pay <strong>{formatPKR(total)}</strong> in cash when our courier delivers your parcel.
              </motion.div>
            ) : (
              <motion.div
                key={`transfer-${payment}`}
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                transition={{ duration: 0.22 }}
                className="bg-[#f6efe4]/80 border border-[#1d4b47]/20 rounded-2xl p-4 space-y-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#1d4b47]">
                    Send {formatPKR(total)} to this {payment} account, then enter your transaction ID below:
                  </p>
                  <CopyFieldButton value={String(total)} label="exact amount" />
                </div>

                {activeAccount && (
                  <div className="bg-white rounded-xl p-3 border border-[#e8dfd1] space-y-2 text-xs">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[#736d65]">Account Title</span>
                      <span className="font-semibold text-[#1d4b47]">{activeAccount.title}</span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[#736d65]">Mobile Account</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#1d4b47]">
                          {activeAccount.number}
                        </span>
                        <CopyFieldButton value={activeAccount.number} label={`${payment} number`} />
                      </div>
                    </div>
                  </div>
                )}

                {payment === "Bank Transfer" && (
                  <div className="bg-white rounded-xl p-3 border border-[#e8dfd1] space-y-2 text-xs">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[#736d65]">Bank</span>
                      <span className="font-semibold text-[#1d4b47]">
                        {storeSettings?.bankName || "PLACEHOLDER - Bank Name"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[#736d65]">Account Title</span>
                      <span className="font-semibold text-[#1d4b47]">
                        {storeSettings?.bankAccountTitle || "PLACEHOLDER - Resinelle Studio"}
                      </span>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[#736d65]">Account Number</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-[#1d4b47]">
                          {storeSettings?.bankAccountNumber || "00000000000000"}
                        </span>
                        <CopyFieldButton
                          value={storeSettings?.bankAccountNumber || "00000000000000"}
                          label="account number"
                        />
                      </div>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[#736d65]">IBAN</span>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-semibold text-[#1d4b47] text-[11px]">
                          {storeSettings?.bankIban || "PK00XXXX0000000000000000"}
                        </span>
                        <CopyFieldButton
                          value={storeSettings?.bankIban || "PK00XXXX0000000000000000"}
                          label="IBAN"
                        />
                      </div>
                    </div>
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-[#736d65]">Branch</span>
                      <span className="font-medium text-[#232220]">
                        {storeSettings?.bankBranch || "PLACEHOLDER - Karachi Branch"}
                      </span>
                    </div>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <label
                      htmlFor="sender-account-name"
                      className="block text-[11px] font-semibold text-[#1d4b47] mb-1"
                    >
                      Sender Account Name *
                    </label>
                    <input
                      id="sender-account-name"
                      type="text"
                      value={senderAccountName}
                      onChange={(e) => setSenderAccountName(e.target.value)}
                      onBlur={() => handleBlur("senderAccountName")}
                      aria-invalid={Boolean(
                        touched.senderAccountName && errors.senderAccountName
                      )}
                      placeholder="Account holder name"
                      className="w-full px-3 py-2.5 rounded-xl border border-[#c98f86]/35 bg-white text-xs text-[#232220]"
                    />
                    {touched.senderAccountName && errors.senderAccountName && (
                      <p className="text-[11px] text-red-600 mt-1">
                        {errors.senderAccountName}
                      </p>
                    )}
                  </div>

                  <div>
                    <label
                      htmlFor="sender-account-number"
                      className="block text-[11px] font-semibold text-[#1d4b47] mb-1"
                    >
                      Sender Account / Phone *
                    </label>
                    <input
                      id="sender-account-number"
                      type="text"
                      value={senderAccountNumber}
                      onChange={(e) => setSenderAccountNumber(e.target.value)}
                      onBlur={() => handleBlur("senderAccountNumber")}
                      aria-invalid={Boolean(
                        touched.senderAccountNumber && errors.senderAccountNumber
                      )}
                      placeholder="03XX-XXXXXXX or Acc #"
                      className="w-full px-3 py-2.5 rounded-xl border border-[#c98f86]/35 bg-white text-xs text-[#232220]"
                    />
                    {touched.senderAccountNumber && errors.senderAccountNumber && (
                      <p className="text-[11px] text-red-600 mt-1">
                        {errors.senderAccountNumber}
                      </p>
                    )}
                  </div>
                </div>

                <div>
                  <label
                    htmlFor="transaction-id"
                    className="block text-[11px] font-semibold text-[#1d4b47] mb-1"
                  >
                    Transaction / Reference ID *
                  </label>
                  <input
                    id="transaction-id"
                    type="text"
                    value={transactionId}
                    onChange={(e) => setTransactionId(e.target.value)}
                    onBlur={() => handleBlur("transactionId")}
                    aria-invalid={Boolean(touched.transactionId && errors.transactionId)}
                    placeholder="e.g. TXN-98451230"
                    className="w-full px-3 py-2.5 rounded-xl border border-[#c98f86]/35 bg-white text-xs text-[#232220]"
                  />
                  {touched.transactionId && errors.transactionId && (
                    <p className="text-[11px] text-red-600 mt-1">{errors.transactionId}</p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="payment-proof-upload"
                    className="block text-[11px] font-semibold text-[#1d4b47] mb-1"
                  >
                    Payment Screenshot (optional, max 5MB)
                  </label>
                  <label
                    htmlFor="payment-proof-upload"
                    className="flex items-center justify-center gap-2 px-3 py-2.5 rounded-xl border border-dashed border-[#1d4b47]/35 bg-white text-xs font-medium text-[#1d4b47] hover:bg-[#fdfaf6] cursor-pointer"
                  >
                    <HiOutlineUpload className="w-4 h-4" />
                    <span>
                      {proofUploading
                        ? "Uploading screenshot..."
                        : paymentProofUrl
                        ? "Replace screenshot"
                        : "Upload payment screenshot (JPG, PNG, WEBP)"}
                    </span>
                    <input
                      id="payment-proof-upload"
                      type="file"
                      accept="image/jpeg,image/png,image/webp"
                      className="sr-only"
                      disabled={proofUploading}
                      onChange={(e) => handleProofUpload(e.target.files?.[0])}
                    />
                  </label>
                  {proofError && <p className="text-[11px] text-red-600 mt-1">{proofError}</p>}
                  {paymentProofUrl && (
                    <div className="mt-2 relative w-24 h-24 rounded-xl overflow-hidden border border-[#dfbf83]/40">
                      <ResinImage
                        src={paymentProofUrl}
                        alt="Uploaded payment receipt preview"
                        sizes="96px"
                        className="object-cover"
                      />
                    </div>
                  )}
                </div>

                <p className="text-[11px] text-[#645e56]">
                  Manual verification: our studio confirms transfers within 2 hours before dispatch.
                </p>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="sticky bottom-0 bg-[#fdfaf6] pt-2 pb-1">
            <button
              type="submit"
              className="w-full py-4 bg-[#1d4b47] text-[#f6efe4] rounded-2xl font-bold text-sm tracking-wide hover:bg-[#123330] active:scale-[0.99] transition-all duration-200 shadow-md cursor-pointer"
            >
              Review Order
            </button>
          </div>
        </form>
      )}

      {step === "review" && selectedCity && (
        <div className="flex flex-col gap-4">
          <div className="bg-[#f6efe4]/70 rounded-2xl p-4 border border-[#c98f86]/20">
            <h4 className="font-semibold text-sm text-[#1d4b47] mb-2">Delivery To</h4>
            <p className="text-sm text-[#232220] font-medium">{name}</p>
            <p className="text-xs text-[#736d65]">{phone}</p>
            <p className="text-xs text-[#736d65] mt-1">{address}</p>
            <p className="text-xs text-[#736d65]">
              {selectedCity.city} · {selectedCity.estimatedDays}
            </p>
          </div>

          <div className="flex flex-col gap-2 max-h-40 overflow-y-auto">
            {cart.map((item) => (
              <div
                key={item.cartId}
                className="flex items-center gap-3 bg-white rounded-xl p-2.5 border border-[#c98f86]/15"
              >
                <div className="w-10 h-10 rounded-lg overflow-hidden shrink-0">
                  <ResinImage src={item.image} alt={item.name} sizes="40px" className="object-cover" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-xs font-semibold text-[#1d4b47] line-clamp-1">{item.name}</p>
                  {item.selectedSize && (
                    <p className="text-[10px] text-[#736d65]">{item.selectedSize}</p>
                  )}
                  {item.selectedColor && (
                    <p className="text-[10px] text-[#736d65]">Colour: {item.selectedColor}</p>
                  )}
                </div>
                <div className="text-right shrink-0">
                  <p className="text-xs font-bold text-[#1d4b47]">
                    {formatPKR(item.price * item.quantity)}
                  </p>
                  <p className="text-[10px] text-[#736d65]">x{item.quantity}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="space-y-1.5 text-sm bg-white rounded-xl p-4 border border-[#c98f86]/15">
            <div className="flex justify-between text-[#736d65]">
              <span>Subtotal</span>
              <span>{formatPKR(subtotal)}</span>
            </div>
            {discountAmount > 0 && appliedPromo && (
              <div className="flex justify-between text-[#1d4b47]">
                <span>Discount ({appliedPromo.code})</span>
                <span>−{formatPKR(discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-[#736d65]">
              <span>Shipping ({selectedCity.city})</span>
              <span>{isFreeShipping ? "FREE" : formatPKR(shippingFee)}</span>
            </div>
            <div className="flex justify-between font-bold text-[#1d4b47] text-base pt-2 border-t border-[#c98f86]/15">
              <span className="font-serif">Total</span>
              <span>{formatPKR(total)}</span>
            </div>
            <p className="text-[11px] text-[#736d65] pt-1">
              Payment: {payment} {isPrepaid && transactionId ? `(Ref: ${transactionId})` : ""}
            </p>
          </div>

          {submitError && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-center justify-between gap-3 text-xs text-red-700"
            >
              <span>{submitError}</span>
              <button
                type="button"
                onClick={handlePlaceOrder}
                className="inline-flex items-center gap-1 font-bold underline cursor-pointer shrink-0"
              >
                <HiOutlineRefresh className="w-3.5 h-3.5" /> Retry
              </button>
            </div>
          )}

          <div className="flex gap-3">
            <button
              type="button"
              disabled={loading}
              onClick={() => setStep("details")}
              className="flex-1 py-3.5 border border-[#c98f86]/30 text-[#736d65] rounded-2xl text-sm font-semibold hover:bg-[#f6efe4] transition-colors cursor-pointer disabled:opacity-50"
            >
              Back
            </button>
            <button
              type="button"
              onClick={handlePlaceOrder}
              disabled={loading}
              className="resin-primary resin-ripple flex-1 py-3.5 bg-[#1d4b47] text-[#f6efe4] rounded-2xl font-bold text-sm hover:bg-[#123330] transition-colors disabled:opacity-70 shadow-md cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <ResinDropLoader label="Placing order" className="h-6 w-6 text-[#f6efe4]" />
                  Placing Order...
                </>
              ) : (
                `Place Order · ${formatPKR(total)}`
              )}
            </button>
          </div>
        </div>
      )}

      {step === "confirmation" && confirmedOrder && (
        <motion.div
          initial={{ opacity: 0, scale: 0.96 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: reduceMotion ? 0 : 0.28 }}
          className="flex flex-col items-center gap-5 py-3 text-center relative overflow-hidden"
        >
          {/* Celebration falling gold flakes */}
          <div aria-hidden="true" className="pointer-events-none absolute inset-x-0 top-0 h-28 overflow-hidden">
            {!reduceMotion && ORDER_FLAKES.map((flake) => (
              <motion.span
                key={flake.id}
                style={{ left: flake.left }}
                initial={{ opacity: 0.9, y: -12, rotate: 0 }}
                animate={{ opacity: 0, y: 110, rotate: 180 }}
                transition={{ duration: 0.6, delay: flake.delay, ease: "easeOut" }}
                className="absolute w-2 h-2 rounded-xs bg-[#dfbf83]"
              />
            ))}
          </div>

          <div className="w-18 h-18 rounded-full bg-[#1d4b47]/10 flex items-center justify-center border border-[#1d4b47]/20">
            <HiCheckCircle className="w-10 h-10 text-[#1d4b47]" />
          </div>

          <div>
            <span className="inline-block text-[11px] uppercase tracking-[0.2em] font-semibold text-[#87622c] mb-1">
              {confirmedOrder.status}
            </span>
            <h3 className="font-serif text-2xl font-bold text-[#1d4b47] mb-2">
              Order Received
            </h3>
            <p className="text-sm text-[#736d65] mb-4">
              Thank you, {confirmedOrder.customerName}. Your handcrafted piece is in our queue.
            </p>
            <div className="bg-[#f6efe4] rounded-2xl p-4 border border-[#c98f86]/20 mb-2">
              <p className="text-xs text-[#736d65] mb-1">Order Number</p>
              <p className="font-serif text-2xl font-bold text-[#1d4b47]">
                {confirmedOrder.orderNumber}
              </p>
            </div>
          </div>

          <div className="w-full bg-white rounded-2xl p-4 border border-[#c98f86]/15 text-left space-y-2 text-xs">
            <div className="flex justify-between text-[#736d65]">
              <span>Payment Method</span>
              <span className="font-semibold text-[#1d4b47]">
                {confirmedOrder.paymentMethod}
              </span>
            </div>
            <div className="flex justify-between text-[#736d65]">
              <span>Payment Status</span>
              <span className="font-semibold text-[#87622c]">
                {confirmedOrder.paymentStatus === "awaiting_verification"
                  ? "Awaiting payment verification"
                  : confirmedOrder.paymentStatus === "paid"
                  ? "Paid"
                  : "Pay on delivery"}
              </span>
            </div>
            <div className="flex justify-between text-[#736d65]">
              <span>Delivery</span>
              <span className="font-medium text-[#232220] text-right">
                {confirmedOrder.shippingCityName} · {confirmedOrder.shippingAddress}
              </span>
            </div>
            <div className="border-t border-[#eee6d9] pt-2 space-y-1">
              {confirmedOrder.items.map((item) => (
                <div key={item.id} className="flex justify-between text-[#232220]">
                  <span className="truncate pr-2">
                    {item.productName} x{item.quantity}
                  </span>
                  <span className="font-semibold shrink-0">
                    {formatPKR(item.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-bold text-[#1d4b47] text-sm pt-2 border-t border-[#c98f86]/15">
              <span>Total</span>
              <span>{formatPKR(confirmedOrder.total)}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={onRequestClose}
            className="w-full py-4 bg-[#1d4b47] text-[#f6efe4] rounded-2xl font-bold text-sm hover:bg-[#123330] transition-colors shadow-md cursor-pointer"
          >
            Continue Shopping
          </button>
        </motion.div>
      )}
    </div>
  );
}

export default function CheckoutModal() {
  const {
    isCheckoutOpen,
    setIsCheckoutOpen,
    customer,
    customerLoaded,
  } = useCartWishlist();
  const [modalKey, setModalKey] = useState(0);

  const handleClose = () => {
    setIsCheckoutOpen(false);
    setModalKey((k) => k + 1);
  };

  return (
    <Modal
      isOpen={isCheckoutOpen}
      onClose={handleClose}
      variant="dialog"
      title="Checkout"
    >
      {customerLoaded ? (
        <CheckoutModalBody
          key={`${modalKey}-${customer?.id ?? "guest"}`}
          onRequestClose={handleClose}
        />
      ) : (
        <p role="status" className="p-8 text-center text-sm text-[#736d65]">
          Loading checkout...
        </p>
      )}
    </Modal>
  );
}
