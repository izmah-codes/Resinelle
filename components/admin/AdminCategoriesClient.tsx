"use client";

import React, { useCallback, useEffect, useState } from "react";
import Modal from "@/components/ui/Modal";
import { useToast } from "@/components/ui/ToastContext";
import { CategoryItem } from "@/lib/types";
import {
  HiOutlinePlus,
  HiOutlineArrowUp,
  HiOutlineArrowDown,
  HiOutlineEye,
  HiOutlineEyeOff,
  HiOutlineTrash,
  HiOutlinePencilAlt,
} from "react-icons/hi";

async function fetchAdminCategories(): Promise<CategoryItem[]> {
  const res = await fetch("/api/admin/categories");
  const data = (await res.json()) as {
    categories?: CategoryItem[];
    error?: string;
  };
  if (!res.ok || !data.categories) {
    throw new Error(data.error || "Failed to load categories.");
  }
  return data.categories;
}

export default function AdminCategoriesClient({
  initialCategories = [],
}: {
  initialCategories?: CategoryItem[];
}) {
  const { showToast } = useToast();
  const [categories, setCategories] = useState<CategoryItem[]>(initialCategories);
  const [newName, setNewName] = useState("");
  const [newCover, setNewCover] = useState("");
  const [creating, setCreating] = useState(false);

  const [editingCat, setEditingCat] = useState<CategoryItem | null>(null);
  const [editName, setEditName] = useState("");

  const [subInputs, setSubInputs] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<{
    category: CategoryItem;
    reassignTo: string;
  } | null>(null);

  const reloadCategories = useCallback(async () => {
    setCategories(await fetchAdminCategories());
  }, []);

  useEffect(() => {
    let active = true;
    const loadCategories = async () => {
      try {
        const nextCategories = await fetchAdminCategories();
        if (active) setCategories(nextCategories);
      } catch (error) {
        if (active) {
          setLoadError(
            error instanceof Error ? error.message : "Failed to load categories."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadCategories();
    return () => {
      active = false;
    };
  }, []);

  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setCreating(true);
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: newName.trim(), coverImage: newCover.trim() || null }),
      });
      const data = (await res.json()) as { category?: CategoryItem; error?: string };
      if (!res.ok || !data.category) {
        throw new Error(data.error || "Failed to add category.");
      }
      setCategories((prev) => [...prev, data.category!]);
      setNewName("");
      setNewCover("");
      showToast(`Category "${data.category.name}" created.`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to add category.", "error");
    } finally {
      setCreating(false);
    }
  };

  const handleMove = async (id: string, moveDirection: "up" | "down") => {
    const res = await fetch(`/api/admin/categories/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ moveDirection }),
    });
    if (res.ok) {
      await reloadCategories();
    }
  };

  const handleToggleHidden = async (cat: CategoryItem) => {
    const res = await fetch(`/api/admin/categories/${cat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ hidden: !cat.hidden }),
    });
    if (res.ok) {
      await reloadCategories();
      showToast(
        cat.hidden ? `"${cat.name}" is now visible.` : `"${cat.name}" hidden from storefront.`,
        "info"
      );
    }
  };

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCat || !editName.trim()) return;
    const res = await fetch(`/api/admin/categories/${editingCat.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: editName.trim() }),
    });
    if (res.ok) {
      await reloadCategories();
      showToast("Category renamed.", "success");
      setEditingCat(null);
    }
  };

  const handleAddSubcategory = async (categoryId: string) => {
    const name = (subInputs[categoryId] || "").trim();
    if (!name) return;
    const res = await fetch("/api/admin/subcategories", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ categoryId, name }),
    });
    if (res.ok) {
      setSubInputs((prev) => ({ ...prev, [categoryId]: "" }));
      await reloadCategories();
      showToast(`Added subcategory "${name}".`, "success");
    }
  };

  const handleDeleteCategory = async (cat: CategoryItem, reassignTo?: string) => {
    const url = reassignTo
      ? `/api/admin/categories/${cat.id}?reassignTo=${encodeURIComponent(reassignTo)}`
      : `/api/admin/categories/${cat.id}`;
    const res = await fetch(url, { method: "DELETE" });
    if (res.status === 409) {
      const other = categories.find((c) => c.id !== cat.id)?.id || "";
      setDeleteTarget({ category: cat, reassignTo: other });
      return;
    }
    if (!res.ok) {
      const data = (await res.json().catch(() => ({}))) as { error?: string };
      showToast(data.error || "Cannot delete category.", "error");
      return;
    }
    setDeleteTarget(null);
    await reloadCategories();
    showToast(`Deleted "${cat.name}".`, "info");
  };

  return (
    <div className="space-y-6">
      {loadError && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {loadError}
        </p>
      )}
      {loading && (
        <p className="rounded-xl bg-white p-4 text-sm text-[#6e6a64]">Loading categories...</p>
      )}
      {/* Add Category Form */}
      <form
        onSubmit={handleAddCategory}
        className="bg-white border border-[#e2d9cd] rounded-2xl p-5 space-y-4"
      >
        <h2 className="font-serif text-lg font-bold text-[#1d4b47]">Add New Category</h2>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          <input
            type="text"
            required
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            placeholder="Category name (e.g. Lamps)"
            aria-label="New category name"
            className="px-3.5 py-2.5 rounded-xl border border-[#d6cfc4] bg-[#fdfaf6] text-sm"
          />
          <input
            type="text"
            value={newCover}
            onChange={(e) => setNewCover(e.target.value)}
            placeholder="Optional cover image URL"
            aria-label="Optional cover image URL"
            className="px-3.5 py-2.5 rounded-xl border border-[#d6cfc4] bg-[#fdfaf6] text-sm"
          />
          <button
            type="submit"
            disabled={creating || !newName.trim()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1d4b47] text-white text-sm font-semibold hover:bg-[#163835] cursor-pointer min-h-[44px] disabled:opacity-50"
          >
            <HiOutlinePlus className="w-4 h-4" />
            {creating ? "Adding..." : "Create Category"}
          </button>
        </div>
      </form>

      {/* Categories List */}
      <div className="space-y-4">
        {categories.map((cat, idx) => (
          <div
            key={cat.id}
            className="bg-white border border-[#e2d9cd] rounded-2xl p-5 space-y-4"
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="font-serif text-lg font-bold text-[#1d4b47]">
                    {cat.name}
                  </h3>
                  <span className="text-xs px-2 py-0.5 rounded-full bg-[#f6efe4] text-[#6e6a64]">
                    /{cat.slug}
                  </span>
                  {cat.hidden && (
                    <span className="text-xs px-2 py-0.5 rounded-full bg-stone-200 text-stone-700 font-semibold">
                      Hidden
                    </span>
                  )}
                </div>
                <p className="text-xs text-[#6e6a64] mt-0.5">
                  {cat.productCount ?? 0} product{cat.productCount === 1 ? "" : "s"} ·{" "}
                  {cat.subcategories.length} subcategor
                  {cat.subcategories.length === 1 ? "y" : "ies"}
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  disabled={idx === 0}
                  onClick={() => handleMove(cat.id, "up")}
                  aria-label={`Move ${cat.name} up`}
                  className="p-2.5 rounded-xl border border-[#d6cfc4] text-[#1d4b47] hover:bg-[#f6efe4] disabled:opacity-40 cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <HiOutlineArrowUp className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  disabled={idx === categories.length - 1}
                  onClick={() => handleMove(cat.id, "down")}
                  aria-label={`Move ${cat.name} down`}
                  className="p-2.5 rounded-xl border border-[#d6cfc4] text-[#1d4b47] hover:bg-[#f6efe4] disabled:opacity-40 cursor-pointer min-h-[44px] min-w-[44px] flex items-center justify-center"
                >
                  <HiOutlineArrowDown className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setEditingCat(cat);
                    setEditName(cat.name);
                  }}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#d6cfc4] text-xs font-semibold text-[#1d4b47] hover:bg-[#f6efe4] cursor-pointer min-h-[44px]"
                >
                  <HiOutlinePencilAlt className="w-4 h-4" />
                  Rename
                </button>
                <button
                  type="button"
                  onClick={() => handleToggleHidden(cat)}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-[#d6cfc4] text-xs font-semibold text-[#1d4b47] hover:bg-[#f6efe4] cursor-pointer min-h-[44px]"
                >
                  {cat.hidden ? (
                    <>
                      <HiOutlineEye className="w-4 h-4" /> Show
                    </>
                  ) : (
                    <>
                      <HiOutlineEyeOff className="w-4 h-4" /> Hide
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat)}
                  aria-label={`Delete ${cat.name}`}
                  className="inline-flex items-center gap-1 px-3 py-2 rounded-xl border border-red-200 text-xs font-semibold text-red-700 hover:bg-red-50 cursor-pointer min-h-[44px]"
                >
                  <HiOutlineTrash className="w-4 h-4" />
                  Delete
                </button>
              </div>
            </div>

            {/* Subcategories */}
            <div className="pt-3 border-t border-[#eee6d9] space-y-2">
              <p className="text-xs font-semibold text-[#6e6a64]">Subcategories / Types</p>
              <div className="flex flex-wrap gap-2">
                {cat.subcategories.map((sub) => (
                  <span
                    key={sub.id}
                    className="px-3 py-1 rounded-full bg-[#fdfaf6] border border-[#e2d9cd] text-xs font-medium text-[#1d4b47]"
                  >
                    {sub.name}
                  </span>
                ))}
              </div>
              <div className="flex gap-2 pt-1 max-w-md">
                <input
                  type="text"
                  value={subInputs[cat.id] || ""}
                  onChange={(e) =>
                    setSubInputs((prev) => ({ ...prev, [cat.id]: e.target.value }))
                  }
                  placeholder={`Add type to ${cat.name}...`}
                  aria-label={`Add subcategory to ${cat.name}`}
                  className="flex-1 px-3 py-2 rounded-xl border border-[#d6cfc4] bg-[#fdfaf6] text-xs"
                />
                <button
                  type="button"
                  onClick={() => handleAddSubcategory(cat.id)}
                  className="px-3.5 py-2 rounded-xl bg-[#f6efe4] text-[#1d4b47] text-xs font-semibold hover:bg-[#e7dac7] cursor-pointer"
                >
                  Add Type
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Rename Modal */}
      <Modal
        isOpen={Boolean(editingCat)}
        onClose={() => setEditingCat(null)}
        title={`Rename ${editingCat?.name || "Category"}`}
        maxWidthClass="max-w-md"
      >
        <form onSubmit={handleRenameSubmit} className="p-6 space-y-4">
          <div>
            <label
              htmlFor="rename-cat-input"
              className="block text-xs font-semibold text-[#1d4b47] mb-1.5"
            >
              Category Name
            </label>
            <input
              id="rename-cat-input"
              data-autofocus
              type="text"
              required
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6cfc4] text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingCat(null)}
              className="px-4 py-2.5 rounded-xl border border-[#d6cfc4] text-sm font-semibold text-[#4a4a4a] cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#1d4b47] text-white text-sm font-semibold cursor-pointer"
            >
              Save Name
            </button>
          </div>
        </form>
      </Modal>

      {/* Reassign Products Before Delete Modal */}
      <Modal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        title="Move Products Before Deleting"
        maxWidthClass="max-w-md"
      >
        {deleteTarget && (
          <div className="p-6 space-y-4">
            <p className="text-sm text-[#4a4a4a]">
              <strong>{deleteTarget.category.name}</strong> currently holds{" "}
              <strong>{deleteTarget.category.productCount}</strong> product(s). Choose a
              destination category to move them before deleting:
            </p>
            <div>
              <label
                htmlFor="reassign-category-select"
                className="block text-xs font-semibold text-[#1d4b47] mb-1.5"
              >
                Move products to
              </label>
              <select
                id="reassign-category-select"
                value={deleteTarget.reassignTo}
                onChange={(e) =>
                  setDeleteTarget((prev) =>
                    prev ? { ...prev, reassignTo: e.target.value } : prev
                  )
                }
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#d6cfc4] text-sm"
              >
                {categories
                  .filter((c) => c.id !== deleteTarget.category.id)
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
              </select>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2.5 rounded-xl border border-[#d6cfc4] text-sm font-semibold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={!deleteTarget.reassignTo}
                onClick={() =>
                  handleDeleteCategory(deleteTarget.category, deleteTarget.reassignTo)
                }
                className="px-5 py-2.5 rounded-xl bg-red-700 text-white text-sm font-semibold hover:bg-red-800 cursor-pointer disabled:opacity-50"
              >
                Move & Delete Category
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
