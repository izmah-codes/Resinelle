"use client";

import React, { useEffect, useState } from "react";
import Modal from "@/components/ui/Modal";
import { formatPKR } from "@/lib/pricing";
import { StoreSettingsDTO } from "@/lib/types";

interface ShippingOption {
  id: string;
  city: string;
  fee: number;
  estimatedDays: string;
  sortOrder: number;
  isActive: boolean;
}

interface PromoCode {
  id: string;
  code: string;
  discountPercent: number;
  minSpend: number;
  description: string;
  isActive: boolean;
}

interface SettingsResponse {
  settings?: StoreSettingsDTO;
  shippingOptions?: ShippingOption[];
  promoCodes?: PromoCode[];
  error?: string;
}

type SettingsMutation = {
  settings?: StoreSettingsDTO;
  addCity?: { city: string; fee: number; estimatedDays: string };
  updateCity?: {
    id: string;
    city?: string;
    fee?: number;
    estimatedDays?: string;
    isActive?: boolean;
  };
  deleteCityId?: string;
  addPromo?: {
    code: string;
    discountPercent: number;
    minSpend: number;
    description: string;
  };
  togglePromoId?: string;
  deletePromoId?: string;
};

type TextSettingKey = Exclude<
  keyof StoreSettingsDTO,
  "id" | "freeShippingThreshold"
>;

const INPUT_CLASS =
  "mt-1 w-full min-w-0 rounded-xl border border-[#d6cfc4] bg-white px-3 py-2.5 text-sm text-[#232220]";

const STORE_FIELDS: { key: TextSettingKey; label: string; type?: string }[] = [
  { key: "storeName", label: "Store name" },
  { key: "contactPhone", label: "Contact phone", type: "tel" },
  { key: "contactEmail", label: "Contact email", type: "email" },
  { key: "whatsappNumber", label: "WhatsApp number", type: "tel" },
];

const PAYMENT_FIELDS: { key: TextSettingKey; label: string }[] = [
  { key: "easypaisaTitle", label: "Easypaisa account title" },
  { key: "easypaisaNumber", label: "Easypaisa account number" },
  { key: "jazzcashTitle", label: "JazzCash account title" },
  { key: "jazzcashNumber", label: "JazzCash account number" },
  { key: "bankName", label: "Bank name" },
  { key: "bankAccountTitle", label: "Bank account title" },
  { key: "bankAccountNumber", label: "Bank account number" },
  { key: "bankIban", label: "IBAN" },
  { key: "bankBranch", label: "Bank branch" },
];

export default function AdminSettingsClient() {
  const [settings, setSettings] = useState<StoreSettingsDTO | null>(null);
  const [shippingOptions, setShippingOptions] = useState<ShippingOption[]>([]);
  const [promoCodes, setPromoCodes] = useState<PromoCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [passwordSaving, setPasswordSaving] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [newCity, setNewCity] = useState("");
  const [newCityFee, setNewCityFee] = useState("");
  const [newCityDays, setNewCityDays] = useState("");
  const [newPromoCode, setNewPromoCode] = useState("");
  const [newPromoPercent, setNewPromoPercent] = useState("");
  const [newPromoMinimum, setNewPromoMinimum] = useState("");
  const [newPromoDescription, setNewPromoDescription] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{
    type: "city" | "promo";
    id: string;
    label: string;
  } | null>(null);

  useEffect(() => {
    let active = true;
    const loadSettings = async () => {
      try {
        const response = await fetch("/api/admin/settings", { cache: "no-store" });
        const data = (await response.json()) as SettingsResponse;
        if (
          !response.ok ||
          !data.settings ||
          !data.shippingOptions ||
          !data.promoCodes
        ) {
          throw new Error(data.error || "Could not load store settings.");
        }
        if (!active) return;
        setSettings(data.settings);
        setShippingOptions(data.shippingOptions);
        setPromoCodes(data.promoCodes);
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load store settings."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadSettings();
    return () => {
      active = false;
    };
  }, []);

  const applyMutation = async (
    mutation: SettingsMutation,
    successMessage: string
  ) => {
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(mutation),
      });
      const data = (await response.json()) as SettingsResponse;
      if (
        !response.ok ||
        !data.settings ||
        !data.shippingOptions ||
        !data.promoCodes
      ) {
        throw new Error(data.error || "Could not save settings.");
      }
      setSettings(data.settings);
      setShippingOptions(data.shippingOptions);
      setPromoCodes(data.promoCodes);
      setNotice(successMessage);
      return true;
    } catch (saveError) {
      setError(
        saveError instanceof Error ? saveError.message : "Could not save settings."
      );
      return false;
    } finally {
      setSaving(false);
    }
  };

  const updateSetting = <K extends keyof StoreSettingsDTO>(
    key: K,
    value: StoreSettingsDTO[K]
  ) => {
    setSettings((current) => (current ? { ...current, [key]: value } : current));
  };

  const saveStoreSettings = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (settings) await applyMutation({ settings }, "Store and payment details saved.");
  };

  const addShippingCity = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const fee = Number(newCityFee);
    if (!newCity.trim() || !Number.isFinite(fee) || fee < 0) {
      setError("Enter a city and a valid non-negative delivery fee.");
      return;
    }
    const saved = await applyMutation(
      {
        addCity: {
          city: newCity.trim(),
          fee,
          estimatedDays: newCityDays.trim() || "2-4 business days",
        },
      },
      "Shipping city saved."
    );
    if (saved) {
      setNewCity("");
      setNewCityFee("");
      setNewCityDays("");
    }
  };

  const saveShippingCity = (city: ShippingOption) =>
    applyMutation(
      {
        updateCity: {
          id: city.id,
          city: city.city,
          fee: city.fee,
          estimatedDays: city.estimatedDays,
          isActive: city.isActive,
        },
      },
      `${city.city} shipping settings saved.`
    );

  const addPromo = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const percent = Number(newPromoPercent);
    const minimum = Number(newPromoMinimum || 0);
    if (
      !newPromoCode.trim() ||
      !Number.isFinite(percent) ||
      percent < 1 ||
      percent > 90 ||
      !Number.isFinite(minimum) ||
      minimum < 0
    ) {
      setError("Enter a promo code, a discount from 1 to 90%, and a valid minimum spend.");
      return;
    }
    const saved = await applyMutation(
      {
        addPromo: {
          code: newPromoCode.trim(),
          discountPercent: percent,
          minSpend: minimum,
          description: newPromoDescription.trim(),
        },
      },
      "Promo code saved."
    );
    if (saved) {
      setNewPromoCode("");
      setNewPromoPercent("");
      setNewPromoMinimum("");
      setNewPromoDescription("");
    }
  };

  const changeAdminPassword = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setNotice("");
    if (newPassword.length < 8) {
      setError("New password must be at least 8 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setError("New password and confirmation do not match.");
      return;
    }
    setPasswordSaving(true);
    try {
      const response = await fetch("/api/admin/auth/change-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const data = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !data.ok) {
        throw new Error(data.error || "Could not change admin password.");
      }
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setNotice("Admin password changed.");
    } catch (passwordError) {
      setError(
        passwordError instanceof Error
          ? passwordError.message
          : "Could not change admin password."
      );
    } finally {
      setPasswordSaving(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    await applyMutation(
      target.type === "city"
        ? { deleteCityId: target.id }
        : { deletePromoId: target.id },
      target.type === "city" ? "Shipping city deleted." : "Promo code deleted."
    );
  };

  if (loading) {
    return (
      <p className="rounded-2xl bg-white p-6 text-sm text-[#6e6a64]">
        Loading settings...
      </p>
    );
  }

  return (
    <div className="space-y-5">
      {error && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {error}
        </p>
      )}
      {notice && (
        <p role="status" className="rounded-xl border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-800">
          {notice}
        </p>
      )}

      {settings && (
        <form
          onSubmit={saveStoreSettings}
          className="space-y-5 rounded-2xl border border-[#e2d9cd] bg-white p-4 sm:p-6"
        >
          <section className="space-y-4">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#1d4b47]">
                Store contact details
              </h2>
              <p className="text-xs text-[#6e6a64]">
                Contact information shown to customers.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {STORE_FIELDS.map((field) => (
                <label key={field.key} className="min-w-0 text-xs font-semibold text-[#1d4b47]">
                  {field.label}
                  <input
                    type={field.type || "text"}
                    value={settings[field.key]}
                    onChange={(event) => updateSetting(field.key, event.target.value)}
                    className={INPUT_CLASS}
                  />
                </label>
              ))}
            </div>
          </section>

          <section className="space-y-4 border-t border-[#eee6d9] pt-5">
            <div>
              <h2 className="font-serif text-lg font-bold text-[#1d4b47]">
                Payment accounts
              </h2>
              <p className="text-xs text-[#6e6a64]">
                These details are shown for prepaid payment methods.
              </p>
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {PAYMENT_FIELDS.map((field) => (
                <label key={field.key} className="min-w-0 text-xs font-semibold text-[#1d4b47]">
                  {field.label}
                  <input
                    type="text"
                    value={settings[field.key]}
                    onChange={(event) => updateSetting(field.key, event.target.value)}
                    className={INPUT_CLASS}
                  />
                </label>
              ))}
              <label className="min-w-0 text-xs font-semibold text-[#1d4b47]">
                Free shipping threshold (PKR)
                <input
                  type="number"
                  min="0"
                  step="1"
                  value={settings.freeShippingThreshold}
                  onChange={(event) =>
                    updateSetting(
                      "freeShippingThreshold",
                      Number(event.target.value)
                    )
                  }
                  className={INPUT_CLASS}
                />
              </label>
            </div>
          </section>

          <div className="sticky bottom-0 -mx-4 -mb-4 flex justify-end border-t border-[#e2d9cd] bg-white/95 p-4 sm:-mx-6 sm:-mb-6">
            <button
              type="submit"
              disabled={saving}
              className="min-h-11 rounded-xl bg-[#1d4b47] px-5 text-sm font-semibold text-white disabled:opacity-50"
            >
              {saving ? "Saving..." : "Save store settings"}
            </button>
          </div>
        </form>
      )}

      <section className="space-y-4 rounded-2xl border border-[#e2d9cd] bg-white p-4 sm:p-6">
        <div>
          <h2 className="font-serif text-lg font-bold text-[#1d4b47]">Shipping cities and fees</h2>
          <p className="text-xs text-[#6e6a64]">Manage delivery fees and estimated arrival times.</p>
        </div>
        <form onSubmit={addShippingCity} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-xs font-semibold text-[#1d4b47]">
            City
            <input
              required
              value={newCity}
              onChange={(event) => setNewCity(event.target.value)}
              className={INPUT_CLASS}
            />
          </label>
          <label className="text-xs font-semibold text-[#1d4b47]">
            Delivery fee (PKR)
            <input
              required
              type="number"
              min="0"
              step="1"
              value={newCityFee}
              onChange={(event) => setNewCityFee(event.target.value)}
              className={INPUT_CLASS}
            />
          </label>
          <label className="text-xs font-semibold text-[#1d4b47]">
            Estimated delivery
            <input
              value={newCityDays}
              onChange={(event) => setNewCityDays(event.target.value)}
              placeholder="2-4 business days"
              className={INPUT_CLASS}
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="mt-5 min-h-11 rounded-xl bg-[#1d4b47] px-4 text-sm font-semibold text-white disabled:opacity-50 sm:mt-6"
          >
            Add shipping city
          </button>
        </form>
        {shippingOptions.length === 0 ? (
          <p className="rounded-xl bg-[#fdfaf6] p-5 text-sm text-[#6e6a64]">
            No shipping cities configured.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {shippingOptions.map((city) => (
              <article key={city.id} className="min-w-0 space-y-3 rounded-xl border border-[#eee6d9] p-4">
                <div className="flex items-start justify-between gap-3">
                  <h3 className="break-words font-semibold text-[#1d4b47]">{city.city}</h3>
                  <label className="flex shrink-0 items-center gap-2 text-xs text-[#4a4a4a]">
                    <input
                      type="checkbox"
                      checked={city.isActive}
                      onChange={(event) =>
                        setShippingOptions((current) =>
                          current.map((item) =>
                            item.id === city.id
                              ? { ...item, isActive: event.target.checked }
                              : item
                          )
                        )
                      }
                      className="accent-[#1d4b47]"
                    />
                    Active
                  </label>
                </div>
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <label className="text-xs font-semibold text-[#1d4b47]">
                    Delivery fee (PKR)
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={city.fee}
                      onChange={(event) =>
                        setShippingOptions((current) =>
                          current.map((item) =>
                            item.id === city.id
                              ? { ...item, fee: Number(event.target.value) }
                              : item
                          )
                        )
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                  <label className="text-xs font-semibold text-[#1d4b47]">
                    Estimated delivery
                    <input
                      value={city.estimatedDays}
                      onChange={(event) =>
                        setShippingOptions((current) =>
                          current.map((item) =>
                            item.id === city.id
                              ? { ...item, estimatedDays: event.target.value }
                              : item
                          )
                        )
                      }
                      className={INPUT_CLASS}
                    />
                  </label>
                </div>
                <div className="flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void saveShippingCity(city)}
                    className="min-h-10 rounded-xl bg-[#1d4b47] px-4 text-xs font-semibold text-white disabled:opacity-50"
                  >
                    Save city
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      setDeleteTarget({ type: "city", id: city.id, label: city.city })
                    }
                    className="min-h-10 rounded-xl border border-red-200 px-4 text-xs font-semibold text-red-700 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-4 rounded-2xl border border-[#e2d9cd] bg-white p-4 sm:p-6">
        <div>
          <h2 className="font-serif text-lg font-bold text-[#1d4b47]">Promo codes</h2>
          <p className="text-xs text-[#6e6a64]">Create, deactivate, or remove discounts.</p>
        </div>
        <form onSubmit={addPromo} className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
          <label className="text-xs font-semibold text-[#1d4b47]">
            Code
            <input
              required
              value={newPromoCode}
              onChange={(event) => setNewPromoCode(event.target.value.toUpperCase())}
              className={INPUT_CLASS}
            />
          </label>
          <label className="text-xs font-semibold text-[#1d4b47]">
            Discount (%)
            <input
              required
              type="number"
              min="1"
              max="90"
              value={newPromoPercent}
              onChange={(event) => setNewPromoPercent(event.target.value)}
              className={INPUT_CLASS}
            />
          </label>
          <label className="text-xs font-semibold text-[#1d4b47]">
            Minimum spend (PKR)
            <input
              type="number"
              min="0"
              value={newPromoMinimum}
              onChange={(event) => setNewPromoMinimum(event.target.value)}
              className={INPUT_CLASS}
            />
          </label>
          <label className="text-xs font-semibold text-[#1d4b47]">
            Description
            <input
              value={newPromoDescription}
              onChange={(event) => setNewPromoDescription(event.target.value)}
              className={INPUT_CLASS}
            />
          </label>
          <button
            type="submit"
            disabled={saving}
            className="mt-5 min-h-11 rounded-xl bg-[#1d4b47] px-4 text-sm font-semibold text-white disabled:opacity-50 sm:mt-6"
          >
            Save promo code
          </button>
        </form>
        {promoCodes.length === 0 ? (
          <p className="rounded-xl bg-[#fdfaf6] p-5 text-sm text-[#6e6a64]">
            No promo codes configured.
          </p>
        ) : (
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-2">
            {promoCodes.map((promo) => (
              <article key={promo.id} className="min-w-0 rounded-xl border border-[#eee6d9] p-4">
                <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                  <div className="min-w-0">
                    <h3 className="break-all font-semibold text-[#1d4b47]">{promo.code}</h3>
                    <p className="text-xs text-[#6e6a64]">
                      {promo.discountPercent}% off · minimum spend {formatPKR(promo.minSpend)}
                    </p>
                    <p className="break-words text-xs text-[#6e6a64]">{promo.description}</p>
                  </div>
                  <span
                    className={`self-start rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                      promo.isActive
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-stone-100 text-stone-700"
                    }`}
                  >
                    {promo.isActive ? "Active" : "Inactive"}
                  </span>
                </div>
                <div className="mt-3 flex flex-wrap justify-end gap-2">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      void applyMutation(
                        { togglePromoId: promo.id },
                        `Promo code ${promo.isActive ? "deactivated" : "activated"}.`
                      )
                    }
                    className="min-h-10 rounded-xl border border-[#1d4b47]/30 px-4 text-xs font-semibold text-[#1d4b47] disabled:opacity-50"
                  >
                    {promo.isActive ? "Deactivate" : "Activate"}
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() =>
                      setDeleteTarget({ type: "promo", id: promo.id, label: promo.code })
                    }
                    className="min-h-10 rounded-xl border border-red-200 px-4 text-xs font-semibold text-red-700 disabled:opacity-50"
                  >
                    Delete
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <form
        onSubmit={changeAdminPassword}
        className="space-y-4 rounded-2xl border border-[#e2d9cd] bg-white p-4 sm:p-6"
      >
        <div>
          <h2 className="font-serif text-lg font-bold text-[#1d4b47]">Change admin password</h2>
          <p className="text-xs text-[#6e6a64]">Use your current password to set a new one.</p>
        </div>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className="text-xs font-semibold text-[#1d4b47]">
            Current password
            <input
              required
              type="password"
              autoComplete="current-password"
              value={currentPassword}
              onChange={(event) => setCurrentPassword(event.target.value)}
              className={INPUT_CLASS}
            />
          </label>
          <label className="text-xs font-semibold text-[#1d4b47]">
            New password
            <input
              required
              type="password"
              minLength={8}
              autoComplete="new-password"
              value={newPassword}
              onChange={(event) => setNewPassword(event.target.value)}
              className={INPUT_CLASS}
            />
          </label>
          <label className="text-xs font-semibold text-[#1d4b47]">
            Confirm new password
            <input
              required
              type="password"
              minLength={8}
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className={INPUT_CLASS}
            />
          </label>
        </div>
        <div className="flex justify-end">
          <button
            type="submit"
            disabled={passwordSaving}
            className="min-h-11 rounded-xl bg-[#1d4b47] px-5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {passwordSaving ? "Changing..." : "Change password"}
          </button>
        </div>
      </form>

      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title={`Delete ${deleteTarget?.type === "city" ? "shipping city" : "promo code"}`}
        maxWidthClass="max-w-md"
      >
        {deleteTarget && (
          <div className="space-y-4 p-5">
            <p className="break-words text-sm text-[#4a4a4a]">
              Delete <strong>{deleteTarget.label}</strong>? This action cannot be undone.
            </p>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="min-h-11 rounded-xl border border-[#d6cfc4] px-4 text-sm font-semibold text-[#4a4a4a]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={() => void confirmDelete()}
                className="min-h-11 rounded-xl bg-red-700 px-4 text-sm font-semibold text-white disabled:opacity-50"
              >
                Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
