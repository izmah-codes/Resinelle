"use client";

import React, { useEffect, useState } from "react";
import ResinImage from "@/components/ui/ResinImage";
import { formatPKR } from "@/lib/pricing";
import {
  CustomRequestDTO,
  CustomRequestStatus,
  MediaAssetDTO,
  StoreSettingsDTO,
} from "@/lib/types";

type AdminMode = "customers" | "custom-requests" | "media" | "settings";

interface CustomerSummary {
  id: string;
  name: string;
  email: string | null;
  phone: string | null;
  city: string;
  ordersCount: number;
  lifetimeValue: number;
  isRegistered: boolean;
}

interface AdminResourceClientProps {
  mode: AdminMode;
}

const INPUT_CLASS =
  "w-full rounded-xl border border-[#d6cfc4] bg-white px-3 py-2.5 text-sm text-[#232220]";

export default function AdminResourceClient({ mode }: AdminResourceClientProps) {
  const [customers, setCustomers] = useState<CustomerSummary[]>([]);
  const [requests, setRequests] = useState<CustomRequestDTO[]>([]);
  const [assets, setAssets] = useState<MediaAssetDTO[]>([]);
  const [settings, setSettings] = useState<StoreSettingsDTO | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  useEffect(() => {
    let active = true;
    const loadData = async () => {
      try {
        const endpoints: Record<AdminMode, string> = {
          customers: "/api/admin/customers",
          "custom-requests": "/api/admin/custom-requests",
          media: "/api/admin/media",
          settings: "/api/admin/settings",
        };
        const response = await fetch(endpoints[mode], { cache: "no-store" });
        const data = (await response.json()) as {
          customers?: CustomerSummary[];
          requests?: CustomRequestDTO[];
          assets?: MediaAssetDTO[];
          settings?: StoreSettingsDTO;
          error?: string;
        };
        if (!response.ok) throw new Error(data.error || "Could not load this section.");
        if (!active) return;
        setError("");
        if (mode === "customers") setCustomers(data.customers || []);
        if (mode === "custom-requests") setRequests(data.requests || []);
        if (mode === "media") setAssets(data.assets || []);
        if (mode === "settings") setSettings(data.settings || null);
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error ? loadError.message : "Could not load this section."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadData();
    return () => {
      active = false;
    };
  }, [mode]);

  const updateRequest = async (
    request: CustomRequestDTO,
    changes: { status?: CustomRequestStatus; estimatedPrice?: number }
  ) => {
    setError("");
    try {
      const response = await fetch(`/api/admin/custom-requests/${request.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(changes),
      });
      const data = (await response.json()) as {
        request?: CustomRequestDTO;
        error?: string;
      };
      if (!response.ok || !data.request) {
        throw new Error(data.error || "Could not update custom request.");
      }
      setRequests((current) =>
        current.map((item) => (item.id === request.id ? data.request! : item))
      );
      setNotice(`Request ${request.referenceCode} updated.`);
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not update request.");
    }
  };

  const uploadImages = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    setError("");
    setNotice("");
    try {
      for (const file of Array.from(files)) {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", "uploads");
        const response = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });
        const data = (await response.json()) as { asset?: MediaAssetDTO; error?: string };
        if (!response.ok || !data.asset) {
          throw new Error(data.error || `Could not upload ${file.name}.`);
        }
        setAssets((current) => [data.asset!, ...current]);
      }
      setNotice("Image upload complete.");
    } catch (uploadError) {
      setError(uploadError instanceof Error ? uploadError.message : "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const saveSettings = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!settings) return;
    setSaving(true);
    setError("");
    setNotice("");
    try {
      const response = await fetch("/api/admin/settings", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ settings }),
      });
      const data = (await response.json()) as {
        settings?: StoreSettingsDTO;
        error?: string;
      };
      if (!response.ok || !data.settings) {
        throw new Error(data.error || "Could not save settings.");
      }
      setSettings(data.settings);
      setNotice("Store settings saved.");
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Could not save settings.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="rounded-2xl bg-white p-6 text-sm text-[#6e6a64]">Loading...</p>;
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
      {mode === "customers" && <CustomersView customers={customers} />}
      {mode === "custom-requests" && (
        <CustomRequestsView requests={requests} onUpdate={updateRequest} />
      )}
      {mode === "media" && (
        <MediaView assets={assets} uploading={uploading} onUpload={uploadImages} />
      )}
      {mode === "settings" && settings && (
        <SettingsView
          settings={settings}
          saving={saving}
          onChange={setSettings}
          onSubmit={saveSettings}
        />
      )}
    </div>
  );
}

function CustomersView({ customers }: { customers: CustomerSummary[] }) {
  if (customers.length === 0) return <EmptyState text="No customers have placed an order yet." />;
  return (
    <>
      <div className="hidden overflow-x-auto rounded-2xl border border-[#e2d9cd] bg-white md:block">
        <table className="w-full text-left text-sm">
          <thead className="bg-[#f6efe4] text-xs uppercase text-[#6e6a64]">
            <tr>
              <th className="p-4">Customer</th>
              <th className="p-4">Contact</th>
              <th className="p-4">City</th>
              <th className="p-4">Orders</th>
              <th className="p-4">Total spent</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#eee6d9]">
            {customers.map((customer) => (
              <tr key={customer.id}>
                <td className="p-4 font-semibold text-[#1d4b47]">
                  {customer.name}
                  <span className="ml-2 text-[10px] font-medium text-[#736d65]">
                    {customer.isRegistered ? "Account" : "Guest"}
                  </span>
                </td>
                <td className="p-4 text-xs text-[#4a4a4a]">
                  <p>{customer.email || "No email"}</p>
                  <p>{customer.phone || "No phone"}</p>
                </td>
                <td className="p-4">{customer.city}</td>
                <td className="p-4">{customer.ordersCount}</td>
                <td className="p-4 font-semibold text-[#1d4b47]">
                  {formatPKR(customer.lifetimeValue)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="space-y-3 md:hidden">
        {customers.map((customer) => (
          <article key={customer.id} className="rounded-2xl border border-[#e2d9cd] bg-white p-4">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-semibold text-[#1d4b47]">{customer.name}</h2>
                <p className="text-xs text-[#6e6a64]">{customer.city}</p>
              </div>
              <span className="text-xs font-semibold">{customer.ordersCount} orders</span>
            </div>
            <p className="mt-2 break-all text-xs text-[#4a4a4a]">
              {customer.email || "No email"} · {customer.phone || "No phone"}
            </p>
            <p className="mt-2 text-sm font-bold text-[#1d4b47]">
              <span className="mr-1 text-xs font-medium text-[#6e6a64]">Total spent:</span>
              {formatPKR(customer.lifetimeValue)}
            </p>
          </article>
        ))}
      </div>
    </>
  );
}

function CustomRequestsView({
  requests,
  onUpdate,
}: {
  requests: CustomRequestDTO[];
  onUpdate: (
    request: CustomRequestDTO,
    changes: { status?: CustomRequestStatus; estimatedPrice?: number }
  ) => Promise<void>;
}) {
  if (requests.length === 0) return <EmptyState text="There are no custom requests." />;
  const statuses: CustomRequestStatus[] = [
    "New",
    "Quoted",
    "Accepted",
    "In production",
    "Completed",
  ];
  return (
    <div className="space-y-3">
      {requests.map((request) => (
        <article key={request.id} className="rounded-2xl border border-[#e2d9cd] bg-white p-4 sm:p-5">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-[#a97f43]">
                {request.referenceCode}
              </p>
              <h2 className="mt-1 font-serif text-lg font-bold text-[#1d4b47]">
                {request.productType}
              </h2>
              <p className="text-xs text-[#6e6a64]">
                {request.customerName || "Guest"} · {request.customerPhone || "No phone"}
              </p>
            </div>
            <p className="text-xs text-[#6e6a64]">
              {new Date(request.createdAt).toLocaleDateString("en-PK")}
            </p>
          </div>
          <div className="mt-3 grid grid-cols-1 gap-2 text-sm text-[#4a4a4a] sm:grid-cols-2">
            <p><strong>Colours:</strong> {request.colours.join(", ") || "Not specified"}</p>
            <p><strong>Custom colour:</strong> {request.customColourNote || "None"}</p>
            <p><strong>Extras:</strong> {request.extras.join(", ") || "None"}</p>
            <p><strong>Personalisation:</strong> {request.personalisationText || "None"}</p>
            <p className="break-words"><strong>Notes:</strong> {request.notes || "None"}</p>
            <p className="break-all"><strong>Email:</strong> {request.customerEmail || "Not provided"}</p>
          </div>
          {(request.referenceImageUrls?.length || request.referenceImageUrl) && (
            <div className="mt-4">
              <p className="mb-2 text-xs font-semibold text-[#1d4b47]">Reference images</p>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-5">
                {(request.referenceImageUrls?.length
                  ? request.referenceImageUrls
                  : [request.referenceImageUrl as string]
                ).map((url) => (
                  <a key={url} href={url} target="_blank" rel="noreferrer" className="relative aspect-square overflow-hidden rounded-xl border border-[#e2d9cd] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1d4b47]">
                    <ResinImage src={url} alt={`Reference for ${request.referenceCode}`} sizes="120px" className="object-cover" />
                  </a>
                ))}
              </div>
            </div>
          )}
          <div className="mt-4 grid grid-cols-1 gap-3 border-t border-[#eee6d9] pt-4 sm:grid-cols-[1fr_180px_auto]">
            <label className="text-xs font-semibold text-[#1d4b47]">
              Status
              <select
                value={request.status}
                onChange={(event) =>
                  void onUpdate(request, { status: event.target.value as CustomRequestStatus })
                }
                className={`${INPUT_CLASS} mt-1`}
              >
                {statuses.map((status) => <option key={status}>{status}</option>)}
              </select>
            </label>
            <label className="text-xs font-semibold text-[#1d4b47]">
              Estimate (PKR)
              <input
                type="number"
                min="0"
                defaultValue={request.estimatedPrice}
                onBlur={(event) => {
                  const amount = Number(event.target.value);
                  if (Number.isFinite(amount) && amount !== request.estimatedPrice) {
                    void onUpdate(request, { estimatedPrice: amount });
                  }
                }}
                className={`${INPUT_CLASS} mt-1`}
              />
            </label>
            <p className="self-end pb-2 text-sm font-bold text-[#1d4b47]">
              Current: {formatPKR(request.estimatedPrice)}
            </p>
          </div>
        </article>
      ))}
    </div>
  );
}

function MediaView({
  assets,
  uploading,
  onUpload,
}: {
  assets: MediaAssetDTO[];
  uploading: boolean;
  onUpload: (files: FileList | null) => void;
}) {
  return (
    <section className="space-y-4 rounded-2xl border border-[#e2d9cd] bg-white p-4 sm:p-5">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="font-serif text-lg font-bold text-[#1d4b47]">Media Library</h2>
          <p className="text-xs text-[#6e6a64]">
            {assets.length} stored image{assets.length === 1 ? "" : "s"}
          </p>
        </div>
        <label className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-[#1d4b47] px-4 text-sm font-semibold text-white">
          {uploading ? "Uploading..." : "Upload images"}
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            multiple
            disabled={uploading}
            onChange={(event) => {
              onUpload(event.target.files);
              event.target.value = "";
            }}
            className="sr-only"
          />
        </label>
      </div>
      {assets.length === 0 ? (
        <p className="rounded-xl bg-[#fdfaf6] p-8 text-center text-sm text-[#6e6a64]">
          No images uploaded yet.
        </p>
      ) : (
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
          {assets.map((asset) => (
            <article key={asset.id} className="overflow-hidden rounded-xl border border-[#e2d9cd]">
              <div className="relative aspect-square bg-[#f6efe4]">
                <ResinImage
                  src={asset.url}
                  alt={asset.filename}
                  sizes="240px"
                  className="object-cover"
                />
              </div>
              <div className="p-3">
                <p className="truncate text-xs font-semibold text-[#1d4b47]">{asset.filename}</p>
                <p className="mt-1 text-[10px] text-[#736d65]">
                  {Math.ceil(asset.sizeBytes / 1024)} KB · {asset.usedBy.length} product
                  {asset.usedBy.length === 1 ? "" : "s"}
                </p>
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}

function SettingsView({
  settings,
  saving,
  onChange,
  onSubmit,
}: {
  settings: StoreSettingsDTO;
  saving: boolean;
  onChange: (next: StoreSettingsDTO) => void;
  onSubmit: (event: React.FormEvent<HTMLFormElement>) => void;
}) {
  const fields: { key: keyof StoreSettingsDTO; label: string; type?: string }[] = [
    { key: "storeName", label: "Store name" },
    { key: "contactPhone", label: "Contact phone" },
    { key: "contactEmail", label: "Contact email", type: "email" },
    { key: "whatsappNumber", label: "WhatsApp number" },
    { key: "easypaisaTitle", label: "Easypaisa account title" },
    { key: "easypaisaNumber", label: "Easypaisa number" },
    { key: "jazzcashTitle", label: "JazzCash account title" },
    { key: "jazzcashNumber", label: "JazzCash number" },
    { key: "bankName", label: "Bank name" },
    { key: "bankAccountTitle", label: "Bank account title" },
    { key: "bankAccountNumber", label: "Bank account number" },
    { key: "bankIban", label: "IBAN" },
    { key: "bankBranch", label: "Bank branch" },
  ];
  return (
    <form
      onSubmit={onSubmit}
      className="space-y-5 rounded-2xl border border-[#e2d9cd] bg-white p-4 sm:p-6"
    >
      <h2 className="font-serif text-lg font-bold text-[#1d4b47]">Store settings</h2>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        {fields.map((field) => (
          <label key={field.key} className="text-xs font-semibold text-[#1d4b47]">
            {field.label}
            <input
              type={field.type || "text"}
              value={String(settings[field.key] || "")}
              onChange={(event) =>
                onChange({ ...settings, [field.key]: event.target.value })
              }
              className={`${INPUT_CLASS} mt-1`}
            />
          </label>
        ))}
        <label className="text-xs font-semibold text-[#1d4b47]">
          Free shipping threshold (PKR)
          <input
            type="number"
            min="0"
            value={settings.freeShippingThreshold}
            onChange={(event) =>
              onChange({
                ...settings,
                freeShippingThreshold: Number(event.target.value),
              })
            }
            className={`${INPUT_CLASS} mt-1`}
          />
        </label>
      </div>
      <div className="sticky bottom-0 -mx-4 -mb-4 flex justify-end border-t border-[#e2d9cd] bg-white/95 p-4 sm:-mx-6 sm:-mb-6">
        <button
          type="submit"
          disabled={saving}
          className="min-h-11 rounded-xl bg-[#1d4b47] px-5 text-sm font-semibold text-white disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save settings"}
        </button>
      </div>
    </form>
  );
}

function EmptyState({ text }: { text: string }) {
  return (
    <p className="rounded-2xl border border-[#e2d9cd] bg-white p-10 text-center text-sm text-[#6e6a64]">
      {text}
    </p>
  );
}
