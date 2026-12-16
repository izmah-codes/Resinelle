"use client";

import React, { useEffect, useMemo, useState } from "react";
import Modal from "@/components/ui/Modal";
import ResinImage from "@/components/ui/ResinImage";
import { MediaAssetDTO } from "@/lib/types";
import { HiCheck, HiOutlineSearch } from "react-icons/hi";

function formatFileSize(sizeBytes: number) {
  if (sizeBytes < 1024 * 1024) return `${Math.ceil(sizeBytes / 1024)} KB`;
  return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function AdminMediaLibraryModal({
  isOpen,
  onClose,
  onSelectImages,
}: {
  isOpen: boolean;
  onClose: () => void;
  onSelectImages: (images: { url: string; alt: string }[]) => void;
}) {
  const [assets, setAssets] = useState<MediaAssetDTO[]>([]);
  const [selectedUrls, setSelectedUrls] = useState<string[]>([]);
  const [search, setSearch] = useState("");
  const [unusedOnly, setUnusedOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!isOpen) return;
    let active = true;
    const loadAssets = async () => {
      try {
        const response = await fetch("/api/admin/media", { cache: "no-store" });
        const data = (await response.json()) as {
          assets?: MediaAssetDTO[];
          error?: string;
        };
        if (!response.ok || !data.assets) {
          throw new Error(data.error || "Could not load the media library.");
        }
        if (active) {
          setAssets(data.assets);
          setError("");
        }
      } catch (loadError) {
        if (active) {
          setError(
            loadError instanceof Error
              ? loadError.message
              : "Could not load the media library."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadAssets();
    return () => {
      active = false;
    };
  }, [isOpen]);

  const filteredAssets = useMemo(() => {
    const query = search.trim().toLowerCase();
    return assets.filter((asset) => {
      if (unusedOnly && asset.usedBy.length > 0) return false;
      if (!query) return true;
      return (
        asset.filename.toLowerCase().includes(query) ||
        asset.folder.toLowerCase().includes(query)
      );
    });
  }, [assets, search, unusedOnly]);

  const toggleAsset = (url: string) => {
    setSelectedUrls((current) =>
      current.includes(url) ? current.filter((item) => item !== url) : [...current, url]
    );
  };

  const handleAttach = () => {
    const selected = selectedUrls.flatMap((url) => {
      const asset = assets.find((item) => item.url === url);
      return asset
        ? [
            {
              url: asset.url,
              alt: asset.filename.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
            },
          ]
        : [];
    });
    onSelectImages(selected);
    setSelectedUrls([]);
    onClose();
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Choose from media library"
      maxWidthClass="sm:max-w-5xl"
    >
      <div className="space-y-4 p-4 sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <HiOutlineSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#736d65]" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search filename or folder"
              aria-label="Search media library"
              className="w-full rounded-xl border border-[#d6cfc4] bg-white py-2.5 pl-9 pr-3 text-sm"
            />
          </div>
          <button
            type="button"
            onClick={() => setUnusedOnly((current) => !current)}
            aria-pressed={unusedOnly}
            className={`min-h-11 rounded-xl border px-4 text-xs font-semibold ${
              unusedOnly
                ? "border-[#1d4b47] bg-[#1d4b47] text-white"
                : "border-[#d6cfc4] bg-white text-[#1d4b47]"
            }`}
          >
            Unused only
          </button>
        </div>

        {error && (
          <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-800">
            {error}
          </p>
        )}
        {loading ? (
          <p className="py-12 text-center text-sm text-[#6e6a64]">Loading media...</p>
        ) : filteredAssets.length === 0 ? (
          <p className="rounded-xl bg-white p-8 text-center text-sm text-[#6e6a64]">
            No images match this search.
          </p>
        ) : (
          <div className="grid max-h-[55vh] grid-cols-2 gap-3 overflow-y-auto sm:grid-cols-3 lg:grid-cols-4">
            {filteredAssets.map((asset) => {
              const isSelected = selectedUrls.includes(asset.url);
              return (
                <button
                  key={asset.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => toggleAsset(asset.url)}
                  className={`overflow-hidden rounded-xl border text-left ${
                    isSelected
                      ? "border-[#1d4b47] ring-2 ring-[#1d4b47]/20"
                      : "border-[#e2d9cd]"
                  }`}
                >
                  <div className="relative aspect-square bg-[#f6efe4]">
                    <ResinImage
                      src={asset.url}
                      alt={asset.filename}
                      sizes="220px"
                      className="object-cover"
                    />
                    {isSelected && (
                      <span className="absolute right-2 top-2 flex h-6 w-6 items-center justify-center rounded-full bg-[#1d4b47] text-white">
                        <HiCheck className="h-4 w-4" />
                      </span>
                    )}
                  </div>
                  <div className="space-y-1 p-2.5">
                    <p className="truncate text-xs font-semibold text-[#1d4b47]">
                      {asset.filename}
                    </p>
                    <p className="truncate text-[10px] text-[#736d65]">
                      {asset.folder} · {formatFileSize(asset.sizeBytes)}
                    </p>
                    <p className="truncate text-[10px] text-[#6e6a64]">
                      {asset.usedBy.length
                        ? `Used by: ${asset.usedBy[0].name}`
                        : "Unused"}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <div className="sticky bottom-0 flex items-center justify-between gap-3 border-t border-[#e2d9cd] bg-[#fdfaf6] py-3">
          <span className="text-xs text-[#6e6a64]">
            {selectedUrls.length} selected
          </span>
          <button
            type="button"
            onClick={handleAttach}
            disabled={selectedUrls.length === 0}
            className="min-h-11 rounded-xl bg-[#1d4b47] px-5 text-sm font-semibold text-white disabled:opacity-50"
          >
            Attach selected
          </button>
        </div>
      </div>
    </Modal>
  );
}
