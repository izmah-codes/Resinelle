"use client";

import React, { useState, useMemo, useEffect } from "react";
import AdminProductRow from "@/components/admin/AdminProductRow";
import AdminProductFormModal from "@/components/admin/AdminProductFormModal";
import { useToast } from "@/components/ui/ToastContext";
import { CategoryItem, Product } from "@/lib/types";
import { HiOutlinePlus, HiOutlineSearch } from "react-icons/hi";

export default function AdminProductsClient({
  initialProducts = [],
  initialCategories = [],
}: {
  initialProducts?: Product[];
  initialCategories?: CategoryItem[];
}) {
  const { showToast } = useToast();
  const [products, setProducts] = useState<Product[]>(initialProducts);
  const [categories, setCategories] = useState<CategoryItem[]>(initialCategories);
  const [search, setSearch] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [formOpen, setFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");

  useEffect(() => {
    let active = true;
    const loadProducts = async () => {
      try {
        const [productsResponse, categoriesResponse] = await Promise.all([
          fetch("/api/admin/products", { cache: "no-store" }),
          fetch("/api/admin/categories", { cache: "no-store" }),
        ]);
        const [productsData, categoriesData] = await Promise.all([
          productsResponse.json() as Promise<{
            products?: Product[];
            error?: string;
          }>,
          categoriesResponse.json() as Promise<{
            categories?: CategoryItem[];
            error?: string;
          }>,
        ]);
        if (!productsResponse.ok || !productsData.products) {
          throw new Error(productsData.error || "Could not load products.");
        }
        if (!categoriesResponse.ok || !categoriesData.categories) {
          throw new Error(categoriesData.error || "Could not load categories.");
        }
        if (active) {
          setProducts(productsData.products);
          setCategories(categoriesData.categories);
          setLoadError("");
        }
      } catch (error) {
        if (active) {
          setLoadError(error instanceof Error ? error.message : "Could not load products.");
        }
      } finally {
        if (active) setLoading(false);
      }
    };
    void loadProducts();
    return () => {
      active = false;
    };
  }, []);

  const filteredProducts = useMemo(() => {
    const q = search.trim().toLowerCase();
    return products.filter((p) => {
      if (categoryFilter !== "all" && p.category !== categoryFilter) return false;
      if (q) {
        return (
          p.name.toLowerCase().includes(q) ||
          p.subcategory.toLowerCase().includes(q) ||
          p.tags.some((t) => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }, [products, categoryFilter, search]);

  const handleOpenCreate = () => {
    setEditingProduct(null);
    setFormOpen(true);
  };

  const handleEdit = (product: Product) => {
    setEditingProduct(product);
    setFormOpen(true);
  };

  const handleDuplicate = async (product: Product) => {
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "duplicate" }),
      });
      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        throw new Error(data.error || "Failed to duplicate product.");
      }
      setProducts((prev) => [data.product!, ...prev]);
      showToast(`Duplicated "${product.name}" as a Draft.`, "success");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to duplicate.", "error");
    }
  };

  const handleTogglePublish = async (product: Product) => {
    const nextPublished = product.isPublished === false;
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ isPublished: nextPublished }),
      });
      const data = (await res.json()) as { product?: Product; error?: string };
      if (!res.ok || !data.product) {
        throw new Error(data.error || "Failed to update visibility.");
      }
      setProducts((prev) =>
        prev.map((p) => (p.id === product.id ? data.product! : p))
      );
      showToast(
        nextPublished ? `"${product.name}" is now visible on storefront.` : `"${product.name}" hidden as draft.`,
        "info"
      );
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Failed to update product.", "error");
    }
  };

  const handleDelete = async (product: Product) => {
    if (!window.confirm(`Delete "${product.name}" permanently?`)) return;
    try {
      const res = await fetch(`/api/admin/products/${product.id}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => ({}))) as { error?: string };
        throw new Error(data.error || "Failed to delete product.");
      }
      setProducts((prev) => prev.filter((p) => p.id !== product.id));
      showToast(`Deleted "${product.name}".`, "info");
    } catch (err) {
      showToast(err instanceof Error ? err.message : "Delete failed.", "error");
    }
  };

  const handleSaved = (saved: Product) => {
    setProducts((prev) => {
      const exists = prev.some((p) => p.id === saved.id);
      return exists ? prev.map((p) => (p.id === saved.id ? saved : p)) : [saved, ...prev];
    });
    showToast(
      saved.isPublished === false
        ? `Saved "${saved.name}" as draft.`
        : `Published "${saved.name}".`,
      "success"
    );
  };

  return (
    <div className="space-y-5">
      <div className="bg-white border border-[#e2d9cd] rounded-2xl p-4 flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-col sm:flex-row gap-3 flex-1">
          <div className="relative flex-1 max-w-sm">
            <HiOutlineSearch className="w-4 h-4 text-[#6e6a64] absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search piece name, type or tag..."
              aria-label="Search products"
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-[#d6cfc4] bg-[#fdfaf6] text-sm focus:outline-none focus:border-[#1d4b47]"
            />
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            aria-label="Filter products by category"
            className="px-3.5 py-2.5 rounded-xl border border-[#d6cfc4] bg-[#fdfaf6] text-sm text-[#1d4b47] min-h-[44px]"
          >
            <option value="all">All Categories ({products.length})</option>
            {categories.map((cat) => (
              <option key={cat.id} value={cat.slug}>
                {cat.name}
              </option>
            ))}
          </select>
        </div>

        <button
          type="button"
          onClick={handleOpenCreate}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl bg-[#1d4b47] text-white text-sm font-semibold hover:bg-[#163835] transition-colors cursor-pointer min-h-[44px]"
        >
          <HiOutlinePlus className="w-4 h-4" />
          Add New Piece
        </button>
      </div>

      {loadError && (
        <p role="alert" className="rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-800">
          {loadError}
        </p>
      )}
      {loading ? (
        <p className="rounded-2xl bg-white p-8 text-center text-sm text-[#6e6a64]">
          Loading products...
        </p>
      ) : filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#e2d9cd] rounded-2xl p-10 text-center text-sm text-[#6e6a64]">
          No products found. Try clearing your filter or add a new piece.
        </div>
      ) : (
        <div className="md:bg-white md:border md:border-[#e2d9cd] md:rounded-2xl overflow-hidden">
          <table className="w-full text-left border-collapse block md:table">
            <thead className="hidden md:table-header-group bg-[#f6efe4]/70 border-b border-[#e2d9cd] text-[11px] uppercase tracking-wider text-[#6e6a64]">
              <tr>
                <th className="py-3 px-3">Product</th>
                <th className="py-3 px-3">Category / Subcategory</th>
                <th className="py-3 px-3">Price</th>
                <th className="py-3 px-3">Stock status</th>
                <th className="py-3 px-3">Featured</th>
                <th className="py-3 px-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="block md:table-row-group">
              {filteredProducts.map((product) => (
                <AdminProductRow
                  key={product.id}
                  product={product}
                  onEdit={handleEdit}
                  onDuplicate={handleDuplicate}
                  onTogglePublish={handleTogglePublish}
                  onDelete={handleDelete}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}

      {formOpen && (
        <AdminProductFormModal
          isOpen={formOpen}
          onClose={() => setFormOpen(false)}
          categories={categories}
          onCategoriesUpdated={setCategories}
          editingProduct={editingProduct}
          onSaved={handleSaved}
        />
      )}
    </div>
  );
}
