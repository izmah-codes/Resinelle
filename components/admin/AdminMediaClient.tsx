"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import AdminProductFormModal from "@/components/admin/AdminProductFormModal";
import ResinImage from "@/components/ui/ResinImage";
import { CategoryItem, MediaAssetDTO, Product } from "@/lib/types";
import { HiOutlineSearch } from "react-icons/hi";

type MediaResponse = { assets?: MediaAssetDTO[]; error?: string };
type ProductResponse = { products?: Product[]; error?: string };
type CategoryResponse = { categories?: CategoryItem[]; error?: string };

function formatFileSize(sizeBytes: number) {
  if (sizeBytes < 1024 * 1024) return `${Math.ceil(sizeBytes / 1024)} KB`;
  return `${(sizeBytes / (1024 * 1024)).toFixed(1)} MB`;
}

function getErrorMessage(error: unknown, fallback: string) {
  return error instanceof Error ? error.message : fallback;
}

export default function AdminMediaClient() {
  const [assets, setAssets] = useState<MediaAssetDTO[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<CategoryItem[]>([]);
  const [selectedUrls, setSelectedUrls] = useState<string[]>([]);
  const [selectedProductId, setSelectedProductId] = useState("");
  const [search, setSearch] = useState("");
  const [unusedOnly, setUnusedOnly] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [assigning, setAssigning] = useState(false);
  const [formOpen, setFormOpen] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const uploadInput = useRef<HTMLInputElement>(null);

  const refreshAssets = useCallback(async () => {
    const response = await fetch("/api/admin/media", { cache: "no-store" });
    const data = (await response.json()) as MediaResponse;
    if (!response.ok || !data.assets) {
      throw new Error(data.error || "Could not load the media library.");
    }
    setAssets(data.assets);
  }, []);

  useEffect(() => {
    let active = true;
    const loadLibrary = async () => {
      try {
        const [mediaResponse, productsResponse, categoriesResponse] =
          await Promise.all([
            fetch("/api/admin/media", { cache: "no-store" }),
            fetch("/api/admin/products", { cache: "no-store" }),
            fetch("/api/admin/categories", { cache: "no-store" }),
          ]);
        const [mediaData, productsData, categoriesData] = await Promise.all([
          mediaResponse.json() as Promise<MediaResponse>,
          productsResponse.json() as Promise<ProductResponse>,
          categoriesResponse.json() as Promise<CategoryResponse>,
        ]);
        if (!mediaResponse.ok || !mediaData.assets) {
          throw new Error(mediaData.error || "Could not load the media library.");
        }
        if (!productsResponse.ok || !productsData.products) {
          throw new Error(productsData.error || "Could not load products.");
        }
        if (!categoriesResponse.ok || !categoriesData.categories) {
          throw new Error(categoriesData.error || "Could not load categories.");
        }
        if (!active) return;
        setAssets(mediaData.assets);
        setProducts(productsData.products);
        setCategories(categoriesData.categories);
        setSelectedProductId((current) => current || productsData.products?.[0]?.id || "");
        setError("");
      } catch (loadError) {
        if (active) setError(getErrorMessage(loadError, "Could not load admin media."));
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadLibrary();
    return () => {
      active = false;
    };
  }, []);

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

  const selectedUnusedAssets = useMemo(
    () =>
      assets.filter(
        (asset) => selectedUrls.includes(asset.url) && asset.usedBy.length === 0
      ),
    [assets, selectedUrls]
  );

  const toggleSelected = (url: string) => {
    setSelectedUrls((current) =>
      current.includes(url) ? current.filter((item) => item !== url) : [...current, url]
    );
    setError("");
    setNotice("");
  };

  const selectAllUnused = () => {
    const unusedUrls = filteredAssets
      .filter((asset) => asset.usedBy.length === 0)
      .map((asset) => asset.url);
    const allSelected = unusedUrls.every((url) => selectedUrls.includes(url));
    setSelectedUrls((current) =>
      allSelected
        ? current.filter((url) => !unusedUrls.includes(url))
        : [...new Set([...current, ...unusedUrls])]
    );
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
        const data = (await response.json()) as { error?: string };
        if (!response.ok) {
          throw new Error(data.error || `Could not upload ${file.name}.`);
        }
      }
      await refreshAssets();
      setNotice("Image upload complete.");
    } catch (uploadError) {
      setError(getErrorMessage(uploadError, "Image upload failed."));
      try {
        await refreshAssets();
      } catch (refreshError) {
        setError(
          `${getErrorMessage(uploadError, "Image upload failed.")} ${getErrorMessage(
            refreshError,
            "Could not refresh the media library."
          )}`
        );
      }
    } finally {
      setUploading(false);
      if (uploadInput.current) uploadInput.current.value = "";
    }
  };

  const assignSelectedImages = async () => {
    if (!selectedProductId || selectedUrls.length === 0) {
      setError("Select one or more images and a product.");
      return;
    }
    setAssigning(true);
    setError("");
    setNotice("");
    try {
      for (const assetUrl of selectedUrls) {
        const asset = assets.find((item) => item.url === assetUrl);
        const response = await fetch("/api/admin/media", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            assetUrl,
            productId: selectedProductId,
            alt: asset?.filename.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
          }),
        });
        const data = (await response.json()) as { error?: string };
        if (!response.ok) {
          throw new Error(data.error || `Could not assign ${asset?.filename || "image"}.`);
        }
      }
      setNotice("Selected images assigned to the product.");
      setSelectedUrls([]);
    } catch (assignError) {
      setError(getErrorMessage(assignError, "Could not assign selected images."));
    } finally {
      setAssigning(false);
      try {
        await refreshAssets();
      } catch (refreshError) {
        setError(getErrorMessage(refreshError, "Could not refresh the media library."));
      }
    }
  };

  const createProductFromSelection = () => {
    if (selectedUnusedAssets.length === 0) {
      setError("Select at least one unused image to create a product.");
      return;
    }
    setError("");
    setNotice("");
    setFormOpen(true);
  };

  const handleProductSaved = (product: Product) => {
    setProducts((current) => [product, ...current.filter((item) => item.id !== product.id)]);
    setSelectedUrls([]);
    setFormOpen(false);
    setNotice(`Product "${product.name}" created.`);
    void refreshAssets().catch((refreshError: unknown) => {
      setError(getErrorMessage(refreshError, "Product saved, but media could not refresh."));
    });
  };

  if (loading) {
    return <p className="rounded-2xl bg-white p-6 text-sm text-[#6e6a64]">Loading media library...</p>;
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

      <section className="space-y-4 rounded-2xl border border-[#e2d9cd] bg-white p-4 sm:p-5">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="font-serif text-lg font-bold text-[#1d4b47]">Media Library</h2>
            <p className="text-xs text-[#6e6a64]">
              {assets.length} image{assets.length === 1 ? "" : "s"} scanned from public storage
            </p>
          </div>
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-[#1d4b47] px-4 text-sm font-semibold text-white">
            {uploading ? "Uploading..." : "Upload images"}
            <input
              ref={uploadInput}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              disabled={uploading}
              onChange={(event) => void uploadImages(event.target.files)}
              className="sr-only"
            />
          </label>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <HiOutlineSearch className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#736d65]" />
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search filename or folder"
              aria-label="Search media library"
              className="w-full rounded-xl border border-[#d6cfc4] bg-[#fdfaf6] py-2.5 pl-9 pr-3 text-sm"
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

        <div className="flex flex-col gap-3 border-y border-[#eee6d9] py-3 sm:flex-row sm:items-center">
          <button
            type="button"
            onClick={selectAllUnused}
            disabled={!filteredAssets.some((asset) => asset.usedBy.length === 0)}
            className="min-h-10 rounded-xl border border-[#d6cfc4] px-3 text-xs font-semibold text-[#1d4b47] disabled:opacity-50"
          >
            Select all unused shown
          </button>
          <select
            value={selectedProductId}
            onChange={(event) => setSelectedProductId(event.target.value)}
            aria-label="Product to assign selected images to"
            className="min-h-10 flex-1 rounded-xl border border-[#d6cfc4] bg-white px-3 text-sm"
          >
            <option value="">Choose product to assign to</option>
            {products.map((product) => (
              <option key={product.id} value={product.id}>
                {product.name}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={() => void assignSelectedImages()}
            disabled={assigning || !selectedProductId || selectedUrls.length === 0}
            className="min-h-10 rounded-xl bg-[#1d4b47] px-4 text-xs font-semibold text-white disabled:opacity-50"
          >
            {assigning ? "Assigning..." : `Assign selected (${selectedUrls.length})`}
          </button>
          <button
            type="button"
            onClick={createProductFromSelection}
            disabled={selectedUnusedAssets.length === 0}
            className="min-h-10 rounded-xl border border-[#1d4b47]/30 px-4 text-xs font-semibold text-[#1d4b47] disabled:opacity-50"
          >
            Create product ({selectedUnusedAssets.length})
          </button>
        </div>

        {filteredAssets.length === 0 ? (
          <p className="rounded-xl bg-[#fdfaf6] p-8 text-center text-sm text-[#6e6a64]">
            No images match this search.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4">
            {filteredAssets.map((asset) => {
              const isSelected = selectedUrls.includes(asset.url);
              return (
                <article
                  key={asset.id}
                  className={`overflow-hidden rounded-xl border bg-white ${
                    isSelected ? "border-[#1d4b47] ring-2 ring-[#1d4b47]/15" : "border-[#e2d9cd]"
                  }`}
                >
                  <label className="block cursor-pointer">
                    <div className="relative aspect-square bg-[#f6efe4]">
                      <ResinImage
                        src={asset.url}
                        alt={asset.filename}
                        sizes="(max-width: 640px) 50vw, 240px"
                        className="object-cover"
                      />
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleSelected(asset.url)}
                        aria-label={`Select ${asset.filename}`}
                        className="absolute left-2 top-2 h-5 w-5 accent-[#1d4b47]"
                      />
                    </div>
                  </label>
                  <div className="space-y-1 p-3">
                    <p className="truncate text-xs font-semibold text-[#1d4b47]" title={asset.filename}>
                      {asset.filename}
                    </p>
                    <p className="truncate text-[10px] text-[#736d65]" title={asset.folder}>
                      {asset.folder} · {formatFileSize(asset.sizeBytes)}
                    </p>
                    <span
                      title={
                        asset.usedBy.length > 0
                          ? `Used by: ${asset.usedBy.map((product) => product.name).join(", ")}`
                          : "Unused"
                      }
                      className={`inline-flex max-w-full truncate rounded-full px-2 py-1 text-[10px] font-semibold ${
                        asset.usedBy.length > 0
                          ? "bg-[#e6f0ed] text-[#1d4b47]"
                          : "bg-[#f6efe4] text-[#736d65]"
                      }`}
                    >
                      {asset.usedBy.length > 0
                        ? `Used by: ${asset.usedBy.map((product) => product.name).join(", ")}`
                        : "Unused"}
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {formOpen && (
        <AdminProductFormModal
          isOpen={formOpen}
          onClose={() => setFormOpen(false)}
          categories={categories}
          onCategoriesUpdated={setCategories}
          initialImages={selectedUnusedAssets.map((asset) => ({
            url: asset.url,
            alt: asset.filename.replace(/\.[^.]+$/, "").replace(/[-_]+/g, " "),
          }))}
          onSaved={handleProductSaved}
        />
      )}
    </div>
  );
}
