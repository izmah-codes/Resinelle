"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Modal from "@/components/ui/Modal";
import ResinImage from "@/components/ui/ResinImage";
import AdminMediaLibraryModal from "@/components/admin/AdminMediaLibraryModal";
import { CategoryItem, Product, StockStatus } from "@/lib/types";
import { formatPKR, toSafeNumber } from "@/lib/pricing";
import {
  HiOutlineArrowLeft,
  HiOutlineArrowRight,
  HiOutlinePhotograph,
  HiOutlineTrash,
} from "react-icons/hi";

interface FormImageItem {
  id: string;
  url: string;
  alt: string;
  isMain: boolean;
  previewUrl?: string;
}

interface AdminProductFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  categories: CategoryItem[];
  onCategoriesUpdated: (next: CategoryItem[]) => void;
  editingProduct?: Product | null;
  initialImages?: { url: string; alt: string }[];
  onSaved: (product: Product) => void;
}

function slugify(value: string) {
  return value
    .toLowerCase()
    .replace(/&/g, "and")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

const FIELD_CLASS =
  "w-full rounded-xl border border-[#d6cfc4] bg-white px-3.5 py-2.5 text-sm text-[#232220] focus:border-[#1d4b47] focus:outline-none focus:ring-2 focus:ring-[#1d4b47]/10";

export default function AdminProductFormModal({
  isOpen,
  onClose,
  categories,
  onCategoriesUpdated,
  editingProduct,
  initialImages = [],
  onSaved,
}: AdminProductFormModalProps) {
  const initialCategoryId =
    editingProduct?.categoryId ||
    categories.find((category) => category.slug === editingProduct?.category)?.id ||
    "";
  const [name, setName] = useState(editingProduct?.name || "");
  const [tagline, setTagline] = useState(editingProduct?.tagline || "");
  const [description, setDescription] = useState(editingProduct?.description || "");
  const [price, setPrice] = useState(
    editingProduct ? String(editingProduct.price) : ""
  );
  const [originalPrice, setOriginalPrice] = useState(
    editingProduct?.originalPrice ? String(editingProduct.originalPrice) : ""
  );
  const [stockStatus, setStockStatus] = useState<StockStatus>(
    editingProduct?.stockStatus || "In Stock"
  );
  const [stockQuantity, setStockQuantity] = useState(
    String(editingProduct?.stockQuantity ?? 0)
  );
  const [tagsText, setTagsText] = useState((editingProduct?.tags || []).join(", "));
  const [badge, setBadge] = useState<"none" | "new" | "bestseller">(
    editingProduct?.isBestseller
      ? "bestseller"
      : editingProduct?.isNewArrival
        ? "new"
        : "none"
  );
  const [isCustomizable, setIsCustomizable] = useState(
    Boolean(editingProduct?.isCustomizable)
  );
  const [isFeatured, setIsFeatured] = useState(Boolean(editingProduct?.isFeatured));
  const [availableColorsText, setAvailableColorsText] = useState(
    (editingProduct?.availableColors || []).join(", ")
  );
  const [categoryId, setCategoryId] = useState(initialCategoryId);
  const [subcategoryId, setSubcategoryId] = useState(
    editingProduct?.subcategoryId || ""
  );
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategorySlug, setNewCategorySlug] = useState("");
  const [newCategoryCover, setNewCategoryCover] = useState("");
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [categoryCreateError, setCategoryCreateError] = useState("");
  const [addingSubcategory, setAddingSubcategory] = useState(false);
  const [newSubcategoryName, setNewSubcategoryName] = useState("");
  const [newSubcategorySlug, setNewSubcategorySlug] = useState("");
  const [creatingSubcategory, setCreatingSubcategory] = useState(false);
  const [subcategoryCreateError, setSubcategoryCreateError] = useState("");
  const [mediaModalOpen, setMediaModalOpen] = useState(false);
  const [mediaPickerMode, setMediaPickerMode] = useState<"product" | "category-cover">(
    "product"
  );
  const [images, setImages] = useState<FormImageItem[]>(() =>
    editingProduct
      ? editingProduct.images.map((image) => ({
          id: image.id,
          url: image.src,
          alt: image.alt,
          isMain: Boolean(image.isMain),
        }))
      : initialImages.map((image, index) => ({
          id: image.url,
          url: image.url,
          alt: image.alt,
          isMain: index === 0,
        }))
  );
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [draggedImageId, setDraggedImageId] = useState<string | null>(null);
  const [formError, setFormError] = useState("");
  const [categoryError, setCategoryError] = useState("");
  const [imagesError, setImagesError] = useState("");
  const [dirty, setDirty] = useState(initialImages.length > 0);
  const previewUrls = useRef(new Set<string>());
  const fileInput = useRef<HTMLInputElement>(null);

  const createCategory = async () => {
    if (!newCategoryName.trim()) {
      setCategoryCreateError("Enter a category name.");
      return;
    }
    setCreatingCategory(true);
    setCategoryCreateError("");
    try {
      const response = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newCategoryName.trim(),
          slug: newCategorySlug || slugify(newCategoryName),
          coverImage: newCategoryCover.trim() || null,
        }),
      });
      const data = (await response.json()) as {
        category?: CategoryItem;
        error?: string;
      };
      if (!response.ok || !data.category) {
        throw new Error(data.error || "Could not create category.");
      }
      const nextCategories = [...categories, data.category];
      onCategoriesUpdated(nextCategories);
      setCategoryId(data.category.id);
      setSubcategoryId("");
      setAddingCategory(false);
      setNewCategoryName("");
      setNewCategorySlug("");
      setNewCategoryCover("");
      setDirty(true);
    } catch (error) {
      setCategoryCreateError(
        error instanceof Error ? error.message : "Could not create category."
      );
    } finally {
      setCreatingCategory(false);
    }
  };

  const createSubcategory = async () => {
    if (!newSubcategoryName.trim() || !categoryId) {
      setSubcategoryCreateError("Enter a subcategory name.");
      return;
    }
    setCreatingSubcategory(true);
    setSubcategoryCreateError("");
    try {
      const response = await fetch("/api/admin/subcategories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: newSubcategoryName.trim(),
          categoryId,
        }),
      });
      const data = (await response.json()) as {
        subcategory?: CategoryItem["subcategories"][number];
        error?: string;
      };
      if (!response.ok || !data.subcategory) {
        throw new Error(data.error || "Could not create subcategory.");
      }
      const nextCategories = categories.map((category) =>
        category.id === categoryId
          ? {
              ...category,
              subcategories: [
                ...category.subcategories.filter(
                  (item) => item.id !== data.subcategory?.id
                ),
                data.subcategory!,
              ],
            }
          : category
      );
      onCategoriesUpdated(nextCategories);
      setSubcategoryId(data.subcategory.id);
      setAddingSubcategory(false);
      setNewSubcategoryName("");
      setNewSubcategorySlug("");
      setDirty(true);
    } catch (error) {
      setSubcategoryCreateError(
        error instanceof Error ? error.message : "Could not create subcategory."
      );
    } finally {
      setCreatingSubcategory(false);
    }
  };

  const addLibraryImages = (selected: { url: string; alt: string }[]) => {
    setImages((current) => {
      const additions = selected
        .filter((image) => !current.some((existing) => existing.url === image.url))
        .map((image) => ({
          id: image.url,
          url: image.url,
          alt: image.alt,
          isMain: false,
        }));
      if (current.length === 0 && additions[0]) {
        additions[0] = { ...additions[0], isMain: true };
      }
      return [...current, ...additions];
    });
    setImagesError("");
    setDirty(true);
  };

  const handleMediaSelection = (selected: { url: string; alt: string }[]) => {
    if (mediaPickerMode === "category-cover") {
      if (selected[0]) {
        setNewCategoryCover(selected[0].url);
        setDirty(true);
      }
      return;
    }
    addLibraryImages(selected);
  };

  const selectedCategory = useMemo(
    () => categories.find((category) => category.id === categoryId),
    [categories, categoryId]
  );
  const subcategories = selectedCategory?.subcategories || [];
  const mainImage = images.find((image) => image.isMain) || images[0];
  const displayPrice = toSafeNumber(price, 0);

  useEffect(
    () => () => {
      previewUrls.current.forEach((url) => URL.revokeObjectURL(url));
      previewUrls.current.clear();
    },
    []
  );

  const uploadFiles = async (fileList: FileList | File[]) => {
    const files = Array.from(fileList);
    if (files.length === 0) return;
    setUploading(true);
    setFormError("");
    setImagesError("");
    setDirty(true);
    let hasImage = images.length > 0;

    for (const file of files) {
      if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
        setFormError(`${file.name}: Choose a JPG, PNG, or WEBP image.`);
        continue;
      }
      if (file.size === 0 || file.size > 5 * 1024 * 1024) {
        setFormError(`${file.name}: Images must be smaller than 5MB.`);
        continue;
      }

      const id = crypto.randomUUID();
      const previewUrl = URL.createObjectURL(file);
      previewUrls.current.add(previewUrl);
      const alt = name.trim() || file.name.replace(/\.[^.]+$/, "");
      setImages((current) => [
        ...current,
        { id, url: "", previewUrl, alt, isMain: !hasImage },
      ]);
      hasImage = true;

      try {
        const formData = new FormData();
        formData.append("file", file);
        formData.append("folder", "products");
        const response = await fetch("/api/admin/upload", {
          method: "POST",
          body: formData,
        });
        const data = (await response.json()) as { url?: string; error?: string };
        if (!response.ok || !data.url) {
          throw new Error(data.error || "Image upload failed.");
        }
        URL.revokeObjectURL(previewUrl);
        previewUrls.current.delete(previewUrl);
        setImages((current) =>
          current.map((image) =>
            image.id === id
              ? { ...image, url: data.url || "", previewUrl: undefined }
              : image
          )
        );
      } catch (error) {
        URL.revokeObjectURL(previewUrl);
        previewUrls.current.delete(previewUrl);
        setImages((current) => current.filter((image) => image.id !== id));
        setFormError(
          error instanceof Error ? error.message : "Image upload failed."
        );
        hasImage = images.length > 0;
      }
    }

    setUploading(false);
  };

  const moveImage = (imageId: string, direction: -1 | 1) => {
    setImages((current) => {
      const index = current.findIndex((image) => image.id === imageId);
      const target = index + direction;
      if (index < 0 || target < 0 || target >= current.length) return current;
      const next = [...current];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return next;
    });
    setDirty(true);
  };

  const setMainImage = (imageId: string) => {
    setImages((current) =>
      current.map((image) => ({ ...image, isMain: image.id === imageId }))
    );
    setDirty(true);
  };

  const removeImage = (image: FormImageItem) => {
    if (image.previewUrl) {
      URL.revokeObjectURL(image.previewUrl);
      previewUrls.current.delete(image.previewUrl);
    }
    setImages((current) => {
      const next = current.filter((item) => item.id !== image.id);
      if (image.isMain && next[0]) next[0] = { ...next[0], isMain: true };
      return next;
    });
    setImagesError("");
    setDirty(true);
  };

  const handleSave = async (publish: boolean) => {
    setFormError("");
    const nextCategoryError = categoryId ? "" : "Choose a category.";
    const nextImagesError =
      images.length > 0 && images.every((image) => image.url)
        ? ""
        : "Upload at least one image and wait for it to finish.";
    setCategoryError(nextCategoryError);
    setImagesError(nextImagesError);

    const numericPrice = Number(price);
    const numericComparePrice = originalPrice ? Number(originalPrice) : null;
    const numericQuantity = Number(stockQuantity);
    if (!name.trim()) {
      setFormError("Product title is required.");
      return;
    }
    if (nextCategoryError || nextImagesError) return;
    if (!Number.isFinite(numericPrice) || numericPrice <= 0) {
      setFormError("Enter a valid price greater than zero.");
      return;
    }
    if (
      numericComparePrice !== null &&
      (!Number.isFinite(numericComparePrice) || numericComparePrice <= numericPrice)
    ) {
      setFormError("Compare-at price must be greater than the product price.");
      return;
    }
    if (!Number.isFinite(numericQuantity) || numericQuantity < 0) {
      setFormError("Stock quantity must be zero or greater.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: name.trim(),
        tagline: tagline.trim(),
        description: description.trim(),
        price: Math.round(numericPrice),
        originalPrice:
          numericComparePrice === null ? null : Math.round(numericComparePrice),
        categoryId,
        subcategoryId: subcategoryId || null,
        stockStatus,
        stockQuantity: Math.round(numericQuantity),
        tags: tagsText
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean),
        isNewArrival: badge === "new",
        isBestseller: badge === "bestseller",
        isFeatured,
        isCustomizable,
        colorHex: editingProduct?.colorHex || "#1d4b47",
        colorName:
          availableColorsText.split(",").map((color) => color.trim())[0] ||
          editingProduct?.colorName ||
          "Custom",
        availableColors: availableColorsText
          .split(",")
          .map((color) => color.trim())
          .filter(Boolean),
        isPublished: publish,
        images: images.map(({ url, alt, isMain }) => ({ url, alt, isMain })),
      };
      const response = await fetch(
        editingProduct
          ? `/api/admin/products/${editingProduct.id}`
          : "/api/admin/products",
        {
          method: editingProduct ? "PATCH" : "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        }
      );
      const data = (await response.json()) as { product?: Product; error?: string };
      if (!response.ok || !data.product) {
        throw new Error(data.error || "Failed to save product.");
      }
      setDirty(false);
      onSaved(data.product);
      onClose();
    } catch (error) {
      setFormError(
        error instanceof Error ? error.message : "Network error while saving product."
      );
    } finally {
      setSaving(false);
    }
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();
    void handleSave(true);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={editingProduct ? `Edit ${editingProduct.name}` : "Add Product"}
      maxWidthClass="sm:max-w-6xl"
      hasUnsavedChanges={dirty}
    >
      <form onSubmit={handleSubmit} className="pb-24">
        <div className="grid grid-cols-1 gap-6 p-4 sm:p-6 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="space-y-5">
            <section className="space-y-4 rounded-2xl border border-[#e2d9cd] bg-white p-4 sm:p-5">
              <h3 className="font-serif text-lg font-bold text-[#1d4b47]">
                Product details
              </h3>
              <Field label="Title" id="product-title" required>
                <input
                  id="product-title"
                  data-autofocus
                  required
                  value={name}
                  onChange={(event) => {
                    setName(event.target.value);
                    setDirty(true);
                  }}
                  className={FIELD_CLASS}
                />
              </Field>
              <Field label="Short description" id="product-tagline">
                <input
                  id="product-tagline"
                  value={tagline}
                  onChange={(event) => {
                    setTagline(event.target.value);
                    setDirty(true);
                  }}
                  className={FIELD_CLASS}
                />
              </Field>
              <Field label="Full description" id="product-description">
                <textarea
                  id="product-description"
                  rows={4}
                  value={description}
                  onChange={(event) => {
                    setDescription(event.target.value);
                    setDirty(true);
                  }}
                  className={`${FIELD_CLASS} resize-y`}
                />
              </Field>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Price (PKR)" id="product-price" required>
                  <input
                    id="product-price"
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={price}
                    onChange={(event) => {
                      setPrice(event.target.value);
                      setDirty(true);
                    }}
                    className={FIELD_CLASS}
                  />
                </Field>
                <Field label="Compare-at price (PKR, optional)" id="product-compare">
                  <input
                    id="product-compare"
                    type="number"
                    min="0"
                    step="1"
                    value={originalPrice}
                    onChange={(event) => {
                      setOriginalPrice(event.target.value);
                      setDirty(true);
                    }}
                    className={FIELD_CLASS}
                  />
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <Field label="Category" id="product-category" required>
                  <select
                    id="product-category"
                    value={categoryId}
                    onChange={(event) => {
                      const value = event.target.value;
                      if (value === "__add_new__") {
                        setAddingCategory(true);
                        setCategoryCreateError("");
                        return;
                      }
                      setCategoryId(value);
                      setSubcategoryId("");
                      setCategoryError("");
                      setAddingCategory(false);
                      setDirty(true);
                    }}
                    className={FIELD_CLASS}
                  >
                    <option value="">Select category</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.name}
                      </option>
                    ))}
                    <option value="__add_new__">+ Add new category</option>
                  </select>
                  {categoryError && (
                    <p role="alert" className="mt-1 text-xs text-red-700">
                      {categoryError}
                    </p>
                  )}
                  {categoryCreateError && (
                    <p role="alert" className="mt-1 text-xs text-red-700">
                      {categoryCreateError}
                    </p>
                  )}
                  {addingCategory && (
                    <div className="mt-2 space-y-2 rounded-xl border border-[#d6cfc4] bg-[#fdfaf6] p-3">
                      <input
                        type="text"
                        value={newCategoryName}
                        onChange={(event) => {
                          setNewCategoryName(event.target.value);
                          setNewCategorySlug(slugify(event.target.value));
                        }}
                        placeholder="Category name"
                        aria-label="New category name"
                        className={FIELD_CLASS}
                      />
                      <input
                        type="text"
                        value={newCategorySlug}
                        readOnly
                        aria-label="Generated category slug"
                        placeholder="Generated slug"
                        className={`${FIELD_CLASS} bg-stone-50 font-mono text-xs`}
                      />
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setMediaPickerMode("category-cover");
                            setMediaModalOpen(true);
                          }}
                          className="min-h-10 rounded-lg border border-[#1d4b47]/30 px-3 text-xs font-semibold text-[#1d4b47]"
                        >
                          {newCategoryCover ? "Change cover image" : "Choose cover image"}
                        </button>
                        {newCategoryCover && (
                          <span className="text-xs text-[#6e6a64]">
                            Cover image selected
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => void createCategory()}
                          disabled={creatingCategory || !newCategoryName.trim()}
                          className="min-h-10 rounded-lg bg-[#1d4b47] px-3 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          {creatingCategory ? "Creating..." : "Create category"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAddingCategory(false);
                            setCategoryCreateError("");
                          }}
                          className="min-h-10 rounded-lg border border-[#d6cfc4] px-3 text-xs font-semibold text-[#4a4a4a]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </Field>
                <Field label="Subcategory" id="product-subcategory">
                  <select
                    id="product-subcategory"
                    value={subcategoryId}
                    disabled={!categoryId}
                    onChange={(event) => {
                      const value = event.target.value;
                      if (value === "__add_new_subcategory__") {
                        setAddingSubcategory(true);
                        setSubcategoryCreateError("");
                        return;
                      }
                      setSubcategoryId(value);
                      setAddingSubcategory(false);
                      setDirty(true);
                    }}
                    className={FIELD_CLASS}
                  >
                    <option value="">No subcategory</option>
                    {subcategories.map((subcategory) => (
                      <option key={subcategory.id} value={subcategory.id}>
                        {subcategory.name}
                      </option>
                    ))}
                    {categoryId && (
                      <option value="__add_new_subcategory__">
                        + Add new subcategory
                      </option>
                    )}
                  </select>
                  {subcategoryCreateError && (
                    <p role="alert" className="mt-1 text-xs text-red-700">
                      {subcategoryCreateError}
                    </p>
                  )}
                  {addingSubcategory && (
                    <div className="mt-2 space-y-2 rounded-xl border border-[#d6cfc4] bg-[#fdfaf6] p-3">
                      <input
                        type="text"
                        value={newSubcategoryName}
                        onChange={(event) => {
                          setNewSubcategoryName(event.target.value);
                          setNewSubcategorySlug(slugify(event.target.value));
                        }}
                        placeholder="Subcategory name"
                        aria-label="New subcategory name"
                        className={FIELD_CLASS}
                      />
                      <input
                        type="text"
                        value={newSubcategorySlug}
                        readOnly
                        aria-label="Generated subcategory slug"
                        placeholder="Generated slug"
                        className={`${FIELD_CLASS} bg-stone-50 font-mono text-xs`}
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => void createSubcategory()}
                          disabled={creatingSubcategory || !newSubcategoryName.trim()}
                          className="min-h-10 rounded-lg bg-[#1d4b47] px-3 text-xs font-semibold text-white disabled:opacity-50"
                        >
                          {creatingSubcategory ? "Creating..." : "Create subcategory"}
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setAddingSubcategory(false);
                            setSubcategoryCreateError("");
                          }}
                          className="min-h-10 rounded-lg border border-[#d6cfc4] px-3 text-xs font-semibold text-[#4a4a4a]"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  )}
                </Field>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                <Field label="Stock status" id="product-stock-status">
                  <select
                    id="product-stock-status"
                    value={stockStatus}
                    onChange={(event) => {
                      setStockStatus(event.target.value as StockStatus);
                      setDirty(true);
                    }}
                    className={FIELD_CLASS}
                  >
                    <option>In Stock</option>
                    <option>Made to Order</option>
                    <option>Sold Out</option>
                  </select>
                </Field>
                <Field label="Quantity" id="product-quantity">
                  <input
                    id="product-quantity"
                    type="number"
                    min="0"
                    step="1"
                    value={stockQuantity}
                    onChange={(event) => {
                      setStockQuantity(event.target.value);
                      setDirty(true);
                    }}
                    className={FIELD_CLASS}
                  />
                </Field>
                <Field label="Badge" id="product-badge">
                  <select
                    id="product-badge"
                    value={badge}
                    onChange={(event) => {
                      setBadge(event.target.value as typeof badge);
                      setDirty(true);
                    }}
                    className={FIELD_CLASS}
                  >
                    <option value="none">None</option>
                    <option value="new">New</option>
                    <option value="bestseller">Bestseller</option>
                  </select>
                </Field>
              </div>

              <Field label="Tags (comma separated)" id="product-tags">
                <input
                  id="product-tags"
                  value={tagsText}
                  onChange={(event) => {
                    setTagsText(event.target.value);
                    setDirty(true);
                  }}
                  className={FIELD_CLASS}
                />
              </Field>
              <Field label="Available colours (comma separated)" id="product-colours">
                <input
                  id="product-colours"
                  value={availableColorsText}
                  onChange={(event) => {
                    setAvailableColorsText(event.target.value);
                    setDirty(true);
                  }}
                  className={FIELD_CLASS}
                />
              </Field>

              <div className="flex flex-col gap-3 text-sm text-[#3f4945] sm:flex-row sm:gap-6">
                <label className="inline-flex min-h-11 items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isCustomizable}
                    onChange={(event) => {
                      setIsCustomizable(event.target.checked);
                      setDirty(true);
                    }}
                    className="accent-[#1d4b47]"
                  />
                  Customizable
                </label>
                <label className="inline-flex min-h-11 items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isFeatured}
                    onChange={(event) => {
                      setIsFeatured(event.target.checked);
                      setDirty(true);
                    }}
                    className="accent-[#1d4b47]"
                  />
                  Featured product
                </label>
              </div>
            </section>

            <section className="space-y-4 rounded-2xl border border-[#e2d9cd] bg-white p-4 sm:p-5">
              <div>
                <h3 className="font-serif text-lg font-bold text-[#1d4b47]">Images</h3>
                <p className="mt-1 text-xs text-[#6e6a64]">
                  JPG, PNG, or WEBP. Maximum 5MB per image.
                </p>
              </div>
              <div
                onDragOver={(event) => event.preventDefault()}
                onDrop={(event) => {
                  event.preventDefault();
                  void uploadFiles(event.dataTransfer.files);
                }}
                className="rounded-2xl border-2 border-dashed border-[#c8b99f] bg-[#fdfaf6] p-5 text-center"
              >
                <HiOutlinePhotograph className="mx-auto h-7 w-7 text-[#1d4b47]" />
                <p className="mt-2 text-sm font-semibold text-[#1d4b47]">
                  Drag images here to upload
                </p>
                <div className="mt-3 flex flex-wrap justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => fileInput.current?.click()}
                    disabled={uploading}
                    className="min-h-10 rounded-xl border border-[#1d4b47]/30 px-4 text-xs font-semibold text-[#1d4b47] disabled:opacity-50"
                  >
                    {uploading ? "Uploading..." : "Choose images"}
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setMediaPickerMode("product");
                      setMediaModalOpen(true);
                    }}
                    className="min-h-10 rounded-xl border border-[#1d4b47]/30 px-4 text-xs font-semibold text-[#1d4b47]"
                  >
                    Choose from media library
                  </button>
                </div>
                <input
                  ref={fileInput}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  multiple
                  hidden
                  onChange={(event) => {
                    if (event.target.files) void uploadFiles(event.target.files);
                    event.target.value = "";
                  }}
                />
              </div>
              {imagesError && (
                <p role="alert" className="text-xs text-red-700">
                  {imagesError}
                </p>
              )}
              {formError && (
                <p role="alert" className="rounded-xl bg-red-50 px-3 py-2 text-xs text-red-700">
                  {formError}
                </p>
              )}
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {images.map((image, index) => (
                  <div
                    key={image.id}
                    draggable
                    onDragStart={() => setDraggedImageId(image.id)}
                    onDragEnd={() => setDraggedImageId(null)}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={() => {
                      if (!draggedImageId || draggedImageId === image.id) return;
                      setImages((current) => {
                        const from = current.findIndex(
                          (item) => item.id === draggedImageId
                        );
                        const to = current.findIndex((item) => item.id === image.id);
                        if (from < 0 || to < 0) return current;
                        const next = [...current];
                        const [moved] = next.splice(from, 1);
                        next.splice(to, 0, moved);
                        return next;
                      });
                      setDirty(true);
                      setDraggedImageId(null);
                    }}
                    className="rounded-xl border border-[#e2d9cd] bg-[#fdfaf6] p-3"
                  >
                    <div className="flex items-start gap-3">
                      <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-lg bg-[#f6efe4]">
                        <ResinImage
                          src={image.previewUrl || image.url}
                          alt={image.alt}
                          sizes="80px"
                          className="object-cover"
                        />
                      </div>
                      <div className="min-w-0 flex-1 space-y-2">
                        <label className="block text-[11px] font-semibold text-[#1d4b47]">
                          Alt text
                          <input
                            value={image.alt}
                            aria-label={`Alt text for image ${index + 1}`}
                            onChange={(event) => {
                              setImages((current) =>
                                current.map((item) =>
                                  item.id === image.id
                                    ? { ...item, alt: event.target.value }
                                    : item
                                )
                              );
                              setDirty(true);
                            }}
                            className={`${FIELD_CLASS} mt-1 py-2 text-xs`}
                          />
                        </label>
                        <div className="flex flex-wrap gap-1">
                          <button
                            type="button"
                            onClick={() => setMainImage(image.id)}
                            aria-pressed={image.isMain}
                            className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold ${
                              image.isMain
                                ? "bg-[#1d4b47] text-white"
                                : "border border-[#d6cfc4] text-[#1d4b47]"
                            }`}
                          >
                            {image.isMain ? "Main image" : "Make main"}
                          </button>
                          <button
                            type="button"
                            onClick={() => moveImage(image.id, -1)}
                            disabled={index === 0}
                            aria-label={`Move image ${index + 1} earlier`}
                            className="rounded-lg border border-[#d6cfc4] p-1.5 text-[#1d4b47] disabled:opacity-40"
                          >
                            <HiOutlineArrowLeft className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => moveImage(image.id, 1)}
                            disabled={index === images.length - 1}
                            aria-label={`Move image ${index + 1} later`}
                            className="rounded-lg border border-[#d6cfc4] p-1.5 text-[#1d4b47] disabled:opacity-40"
                          >
                            <HiOutlineArrowRight className="h-4 w-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => removeImage(image)}
                            aria-label={`Remove image ${index + 1}`}
                            className="rounded-lg border border-red-200 p-1.5 text-red-700"
                          >
                            <HiOutlineTrash className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          </div>

          <aside className="space-y-3">
            <h3 className="font-serif text-lg font-bold text-[#1d4b47]">
              Storefront preview
            </h3>
            <article className="overflow-hidden rounded-2xl border border-[#e2d9cd] bg-white shadow-sm">
              <div className="relative aspect-square bg-[#f6efe4]">
                {mainImage ? (
                  <ResinImage
                    src={mainImage.previewUrl || mainImage.url}
                    alt={mainImage.alt || name}
                    sizes="320px"
                    className="object-cover"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center text-sm text-[#736d65]">
                    Product image preview
                  </div>
                )}
                {badge !== "none" && (
                  <span className="absolute left-3 top-3 rounded-full bg-[#1d4b47] px-3 py-1 text-[10px] font-bold uppercase tracking-wide text-white">
                    {badge === "new" ? "New" : "Bestseller"}
                  </span>
                )}
              </div>
              <div className="space-y-2 p-4">
                <p className="text-xs text-[#736d65]">
                  {subcategories.find((subcategory) => subcategory.id === subcategoryId)
                    ?.name || selectedCategory?.name || "Category"}
                </p>
                <h4 className="font-serif text-lg font-bold text-[#1d4b47]">
                  {name || "Product title"}
                </h4>
                <p className="line-clamp-2 text-xs text-[#6e6a64]">
                  {tagline || description || "Short product description"}
                </p>
                <p className="font-semibold text-[#1d4b47]">
                  {formatPKR(displayPrice)}
                  {originalPrice && toSafeNumber(originalPrice, 0) > displayPrice && (
                    <span className="ml-2 text-xs font-normal text-[#736d65] line-through">
                      {formatPKR(originalPrice)}
                    </span>
                  )}
                </p>
                <p className="text-[11px] text-[#6e6a64]">{stockStatus}</p>
              </div>
            </article>
          </aside>
        </div>

        <div className="sticky bottom-0 z-10 -mx-4 flex justify-end gap-2 border-t border-[#e2d9cd] bg-white/95 p-3 backdrop-blur sm:-mx-6">
          <button
            type="button"
            onClick={() => void handleSave(false)}
            disabled={saving || uploading}
            className="min-h-11 rounded-xl border border-[#1d4b47]/30 px-4 text-sm font-semibold text-[#1d4b47] disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save as Draft"}
          </button>
          <button
            type="submit"
            disabled={saving || uploading}
            className="min-h-11 rounded-xl bg-[#1d4b47] px-5 text-sm font-semibold text-white disabled:opacity-50"
          >
            {saving ? "Saving..." : "Publish"}
          </button>
        </div>
      </form>
      <AdminMediaLibraryModal
        isOpen={mediaModalOpen}
        onClose={() => setMediaModalOpen(false)}
        onSelectImages={handleMediaSelection}
      />
    </Modal>
  );
}

function Field({
  label,
  id,
  required = false,
  children,
}: {
  label: string;
  id: string;
  required?: boolean;
  children: React.ReactNode;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-xs font-semibold text-[#1d4b47]">
        {label}
        {required ? " *" : ""}
      </label>
      {children}
    </div>
  );
}
