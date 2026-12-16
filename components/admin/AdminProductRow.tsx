"use client";

import React from "react";
import { Product } from "@/lib/types";
import { formatPKR } from "@/lib/pricing";
import ResinImage from "@/components/ui/ResinImage";
import {
  HiOutlinePencilAlt,
  HiOutlineDuplicate,
  HiOutlineEye,
  HiOutlineEyeOff,
  HiOutlineTrash,
  HiOutlineStar,
} from "react-icons/hi";

interface AdminProductRowProps {
  product: Product;
  onEdit: (product: Product) => void;
  onDuplicate: (product: Product) => void;
  onTogglePublish: (product: Product) => void;
  onDelete: (product: Product) => void;
}

export default function AdminProductRow({
  product,
  onEdit,
  onDuplicate,
  onTogglePublish,
  onDelete,
}: AdminProductRowProps) {
  const thumb = product.images?.[0]?.src || product.primaryImage;
  const thumbAlt = product.images?.[0]?.alt || product.name;

  return (
    <>
      {/* Desktop Table Row */}
      <tr className="hidden md:table-row border-b border-[#eee6d9] hover:bg-[#fdfaf6] transition-colors">
        <td className="py-3.5 px-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl overflow-hidden border border-[#e2d9cd] shrink-0">
              <ResinImage src={thumb} alt={thumbAlt} sizes="48px" className="object-cover" />
            </div>
            <div className="min-w-0">
              <p className="font-semibold text-sm text-[#1d4b47] truncate max-w-[220px]">
                {product.name}
              </p>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    product.isPublished !== false
                      ? "bg-green-100 text-green-800"
                      : "bg-stone-200 text-stone-700"
                  }`}
                >
                  {product.isPublished !== false ? "Published" : "Draft"}
                </span>
                {product.isBestseller && (
                  <span className="text-[10px] font-semibold bg-[#1d4b47]/10 text-[#1d4b47] px-2 py-0.5 rounded-full">
                    Bestseller
                  </span>
                )}
                {product.isNewArrival && (
                  <span className="text-[10px] font-semibold bg-[#dfbf83]/30 text-[#87622c] px-2 py-0.5 rounded-full">
                    New
                  </span>
                )}
              </div>
            </div>
          </div>
        </td>
        <td className="py-3.5 px-3 text-xs text-[#232220]">
          <span className="font-medium">{product.categoryName || product.category}</span>
          <span className="block text-[11px] text-[#736d65]">{product.subcategory}</span>
        </td>
        <td className="py-3.5 px-3 text-xs font-bold text-[#1d4b47] whitespace-nowrap">
          {formatPKR(product.price)}
          {product.originalPrice && (
            <span className="block text-[11px] text-[#736d65] line-through font-normal">
              {formatPKR(product.originalPrice)}
            </span>
          )}
        </td>
        <td className="py-3.5 px-3 text-xs">
          <span
            className={`inline-block px-2.5 py-1 rounded-full text-[11px] font-semibold ${
              product.stockStatus === "In Stock"
                ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                : product.stockStatus === "Made to Order"
                ? "bg-amber-50 text-amber-800 border border-amber-200"
                : "bg-red-50 text-red-700 border border-red-200"
            }`}
          >
            {product.stockStatus} ({product.stockQuantity ?? 0})
          </span>
        </td>
        <td className="py-3.5 px-3 text-xs">
          <span
            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
              product.isFeatured
                ? "bg-[#dfbf83]/30 text-[#87622c]"
                : "bg-stone-100 text-stone-500"
            }`}
          >
            <HiOutlineStar className="w-3.5 h-3.5" />
            {product.isFeatured ? "Featured" : "Standard"}
          </span>
        </td>
        <td className="py-3.5 px-3 text-right">
          <div className="inline-flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => onEdit(product)}
              aria-label={`Edit ${product.name}`}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-[#1d4b47] hover:bg-[#f6efe4] transition-colors cursor-pointer"
            >
              <HiOutlinePencilAlt className="w-4 h-4" />
              <span>Edit</span>
            </button>
            <button
              type="button"
              onClick={() => onDuplicate(product)}
              aria-label={`Duplicate ${product.name}`}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-[#5c564c] hover:bg-[#f6efe4] transition-colors cursor-pointer"
            >
              <HiOutlineDuplicate className="w-4 h-4" />
              <span>Duplicate</span>
            </button>
            <button
              type="button"
              onClick={() => onTogglePublish(product)}
              aria-label={product.isPublished !== false ? `Hide ${product.name}` : `Show ${product.name}`}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-[#5c564c] hover:bg-[#f6efe4] transition-colors cursor-pointer"
            >
              {product.isPublished !== false ? (
                <HiOutlineEyeOff className="w-4 h-4" />
              ) : (
                <HiOutlineEye className="w-4 h-4" />
              )}
              <span>{product.isPublished !== false ? "Hide" : "Show"}</span>
            </button>
            <button
              type="button"
              onClick={() => onDelete(product)}
              aria-label={`Delete ${product.name}`}
              className="inline-flex items-center gap-1 rounded-lg px-2 py-2 text-red-600 hover:bg-red-50 transition-colors cursor-pointer"
            >
              <HiOutlineTrash className="w-4 h-4" />
              <span>Delete</span>
            </button>
          </div>
        </td>
      </tr>

      {/* Mobile Stacked Card */}
      <tr className="md:hidden block mb-4 bg-white rounded-2xl border border-[#e8dfd1] p-4 shadow-xs">
        <td className="block">
          <div className="flex gap-3">
            <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#e2d9cd] shrink-0">
              <ResinImage src={thumb} alt={thumbAlt} sizes="64px" className="object-cover" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="font-semibold text-sm text-[#1d4b47] line-clamp-2">{product.name}</p>
              <p className="text-xs text-[#736d65] mt-0.5">
                {product.categoryName || product.category} · {product.subcategory}
              </p>
              <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                <span className="text-xs font-bold text-[#1d4b47]">
                  {formatPKR(product.price)}
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#f6efe4] text-[#1d4b47]">
                  {product.stockStatus}
                  {` (${product.stockQuantity ?? 0})`}
                </span>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
                  {product.isPublished !== false ? "Published" : "Draft"}
                </span>
                <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#dfbf83]/30 text-[#87622c]">
                  {product.isFeatured ? "Featured" : "Standard"}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-3 pt-3 border-t border-[#eee6d9]">
            <button
              type="button"
              onClick={() => onEdit(product)}
              className="flex-1 py-2 px-3 rounded-xl bg-[#1d4b47] text-white text-xs font-semibold cursor-pointer"
            >
              Edit
            </button>
            <button
              type="button"
              onClick={() => onDuplicate(product)}
              className="py-2 px-3 rounded-xl border border-[#e2d9cd] text-xs font-semibold text-[#5c564c] cursor-pointer"
            >
              Duplicate
            </button>
            <button
              type="button"
              onClick={() => onTogglePublish(product)}
              className="py-2 px-3 rounded-xl border border-[#e2d9cd] text-xs font-semibold text-[#5c564c] cursor-pointer"
            >
              {product.isPublished !== false ? "Hide" : "Show"}
            </button>
            <button
              type="button"
              onClick={() => onDelete(product)}
              className="py-2 px-3 rounded-xl border border-red-200 text-xs font-semibold text-red-600 cursor-pointer"
            >
              Delete
            </button>
          </div>
        </td>
      </tr>
    </>
  );
}
