"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { GalleryCategory, GalleryItem } from "@music-label/shared";
import {
  Images,
  Plus,
  Trash2,
  Edit,
  Upload,
  X,
  CheckCircle,
  Loader2,
} from "lucide-react";
import { useTheme } from "@/components/theme/ThemeProvider";
import { ToastContainer, useToast } from "@/components/ui/Toast";
import { ConfirmModal } from "@/components/ui/ConfirmModal";
import { SmartImage } from "@/components/ui/SmartImage";

export default function AdminGalleryPage() {
  const { isDark } = useTheme();
  const { toasts, addToast, dismissToast } = useToast();

  const [categories, setCategories] = useState<GalleryCategory[]>([]);
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategoryId, setActiveCategoryId] = useState<string>("all");

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<GalleryItem | null>(null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<{
    id: string;
    title: string;
  } | null>(null);

  const [formData, setFormData] = useState({
    title: "",
    categoryId: "",
    imageUrl: "",
    alt: "",
    order: 0,
  });

  const selectableCategories = useMemo(
    () => categories.filter((c) => c.slug !== "all" && c.id !== "cat-all"),
    [categories]
  );

  const categoryMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of categories) map.set(cat.id, cat.name);
    return map;
  }, [categories]);

  const filteredItems = useMemo(() => {
    if (activeCategoryId === "all") return items;
    return items.filter((item) => item.categoryId === activeCategoryId);
  }, [items, activeCategoryId]);

  const fetchGallery = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch("/api/admin/gallery");
      const json = (await res.json()) as {
        success?: boolean;
        error?: string;
        data?: { categories: GalleryCategory[]; items: GalleryItem[] };
      };
      if (json.success && json.data) {
        setCategories(json.data.categories);
        setItems(json.data.items);
      } else {
        addToast(json.error || "Failed to load gallery", "error");
      }
    } catch {
      addToast("Network error loading gallery", "error");
    } finally {
      setLoading(false);
    }
  }, [addToast]);

  useEffect(() => {
    fetchGallery();
  }, [fetchGallery]);

  const handleOpenAddModal = () => {
    setEditingItem(null);
    setFormData({
      title: "",
      categoryId: "",
      imageUrl: "",
      alt: "",
      order: items.length + 1,
    });
    setModalOpen(true);
  };

  const handleOpenEditModal = (item: GalleryItem) => {
    setEditingItem(item);
    setFormData({
      title: item.title,
      categoryId: item.categoryId,
      imageUrl: item.media.url,
      alt: item.media.alt || "",
      order: item.order,
    });
    setModalOpen(true);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    try {
      setUploadingImage(true);
      const body = new FormData();
      body.append("file", file);
      const res = await fetch("/api/admin/upload", { method: "POST", body });
      const data = (await res.json()) as {
        success?: boolean;
        url?: string;
        error?: string;
      };
      if (data.success && data.url) {
        setFormData((prev) => ({ ...prev, imageUrl: data.url ?? "" }));
        addToast("Photo uploaded successfully");
      } else {
        addToast(data.error || "Failed to upload photo", "error");
      }
    } catch {
      addToast("Failed to upload photo", "error");
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.title.trim()) {
      addToast("Please provide a photo title.", "error");
      return;
    }
    if (!formData.categoryId) {
      addToast("Please select a category.", "error");
      return;
    }
    if (!formData.imageUrl.trim()) {
      addToast("Please upload a photo or paste an image URL.", "error");
      return;
    }

    try {
      setIsSubmitting(true);
      const isEditing = !!editingItem;
      const endpoint = isEditing
        ? `/api/admin/gallery/${editingItem.id}`
        : "/api/admin/gallery";
      const method = isEditing ? "PUT" : "POST";

      const res = await fetch(endpoint, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: formData.title.trim(),
          categoryId: formData.categoryId,
          order: formData.order,
          imageUrl: formData.imageUrl.trim(),
          alt: formData.alt.trim() || formData.title.trim(),
          source: formData.imageUrl.trim().startsWith("/") ? "upload" : "url",
        }),
      });

      const json = (await res.json()) as {
        success?: boolean;
        error?: string;
      };

      if (json.success) {
        addToast(isEditing ? "Photo updated" : "Photo added to gallery");
        setModalOpen(false);
        fetchGallery();
      } else {
        addToast(json.error || "Failed to save photo", "error");
      }
    } catch {
      addToast("Network error saving photo", "error");
    } finally {
      setIsSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const { id, title } = deleteTarget;
    setDeleteTarget(null);

    try {
      const res = await fetch(`/api/admin/gallery/${id}`, { method: "DELETE" });
      const json = (await res.json()) as {
        success?: boolean;
        error?: string;
      };
      if (json.success) {
        addToast(`Removed "${title}"`);
        setItems((prev) => prev.filter((item) => item.id !== id));
      } else {
        addToast(json.error || "Failed to delete photo", "error");
      }
    } catch {
      addToast("Network error deleting photo", "error");
    }
  };

  return (
    <div className="flex flex-col space-y-8">
      <ToastContainer toasts={toasts} onDismiss={dismissToast} />
      <ConfirmModal
        open={!!deleteTarget}
        title="Delete Photo"
        description={
          deleteTarget
            ? `Are you sure you want to remove "${deleteTarget.title}" from the gallery?`
            : ""
        }
        onConfirm={confirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-xs font-bold uppercase tracking-wider text-[#e11d48] mb-1">
            <Images className="w-3.5 h-3.5" />
            <span>Media Management</span>
          </div>
          <h1 className="font-heading font-extrabold text-3xl uppercase tracking-wider text-[var(--foreground)]">
            Gallery Manager
          </h1>
          <p className="text-xs text-zinc-600 mt-1">
            Add, organize, and remove behind-the-scenes photos displayed on /gallery
          </p>
        </div>

        <button
          type="button"
          onClick={handleOpenAddModal}
          id="admin-add-gallery-btn"
          className="px-5 py-2.5 rounded-full bg-[#e11d48] hover:bg-[#be123c] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#e11d48]/20 transition-all flex items-center space-x-2 cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Add Photo</span>
        </button>
      </div>

      {/* Category Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[var(--subtle-border)] pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setActiveCategoryId("all")}
            className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
              activeCategoryId === "all"
                ? "bg-[#e11d48] text-white"
                : "border border-[var(--subtle-border)] text-zinc-600 hover:text-[var(--foreground)]"
            }`}
          >
            All ({items.length})
          </button>
          {selectableCategories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCategoryId(cat.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${
                activeCategoryId === cat.id
                  ? "bg-[#e11d48] text-white"
                  : "border border-[var(--subtle-border)] text-zinc-600 hover:text-[var(--foreground)]"
              }`}
            >
              {cat.name}
            </button>
          ))}
        </div>
      </div>

      {/* Photos Grid */}
      {loading ? (
        <div className="py-20 text-center text-zinc-600 text-sm">
          Loading gallery photos...
        </div>
      ) : filteredItems.length === 0 ? (
        <div className="py-20 text-center border border-dashed border-[var(--subtle-border)] rounded-2xl p-8">
          <Images className="w-10 h-10 text-zinc-500 mx-auto mb-3" />
          <p className="text-sm font-semibold text-[var(--foreground)]">
            No photos in this view
          </p>
          <p className="text-xs text-zinc-600 mt-1 max-w-sm mx-auto">
            Click &quot;Add Photo&quot; to publish your first gallery image.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div
              key={item.id}
              className="rounded-2xl overflow-hidden border border-[var(--subtle-border)] bg-[var(--card)] shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="relative aspect-[4/3] w-full bg-black overflow-hidden">
                  <SmartImage
                    src={item.media.url}
                    alt={item.media.alt || item.title}
                    fill
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    className="object-cover"
                  />
                </div>
                <div className="p-4">
                  <span className="block text-[11px] font-bold uppercase tracking-wider text-[#e11d48]">
                    {categoryMap.get(item.categoryId) || "Uncategorized"}
                  </span>
                  <h3 className="mt-1 text-sm font-semibold text-[var(--foreground)] line-clamp-2">
                    {item.title}
                  </h3>
                </div>
              </div>

              <div
                className={`px-4 py-3 border-t border-[var(--subtle-border)] flex items-center justify-end gap-2 ${
                  isDark ? "bg-white/[0.02]" : "bg-black/[0.01]"
                }`}
              >
                <button
                  type="button"
                  onClick={() => handleOpenEditModal(item)}
                  className="p-1.5 rounded-lg border border-[var(--subtle-border)] text-zinc-600 hover:text-[var(--foreground)] hover:border-[#e11d48] transition-colors cursor-pointer"
                  title="Edit Photo"
                >
                  <Edit className="w-3.5 h-3.5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setDeleteTarget({ id: item.id, title: item.title })
                  }
                  className="p-1.5 rounded-lg border border-[var(--subtle-border)] text-zinc-600 hover:text-red-500 hover:border-red-500/40 transition-colors cursor-pointer"
                  title="Delete Photo"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add / Edit Photo Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className="w-full max-w-xl rounded-3xl border border-[var(--subtle-border)] bg-[var(--card)] text-[var(--foreground)] shadow-2xl overflow-hidden flex flex-col max-h-[92vh]">
            <div className="p-5 sm:p-6 border-b border-[var(--subtle-border)] flex items-center justify-between shrink-0">
              <div className="flex items-center space-x-3">
                <div className="w-10 h-10 rounded-2xl bg-[#e11d48]/10 text-[#e11d48] border border-[#e11d48]/25 flex items-center justify-center shrink-0">
                  <Images className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-heading font-extrabold text-lg uppercase tracking-wide">
                    {editingItem ? "Edit Photo" : "Add Gallery Photo"}
                  </h3>
                  <p className="text-xs text-zinc-600">
                    Upload an image or paste an https:// link
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="w-8 h-8 rounded-full border border-[var(--subtle-border)] flex items-center justify-center text-zinc-600 hover:text-[var(--foreground)] cursor-pointer"
                aria-label="Close modal"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form
              onSubmit={handleSubmit}
              className="p-5 sm:p-6 space-y-5 overflow-y-auto"
            >
              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-600 block">
                  Photo Title <span className="text-[#e11d48]">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="e.g. On Set for Tamil Comedy Feature"
                  className="w-full px-4 py-2.5 rounded-xl border border-[var(--subtle-border)] bg-[var(--background)] text-sm focus:outline-none focus:border-[#e11d48]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-600 block">
                  Category <span className="text-[#e11d48]">*</span>
                </label>
                <select
                  required
                  value={formData.categoryId}
                  onChange={(e) =>
                    setFormData((prev) => ({
                      ...prev,
                      categoryId: e.target.value,
                    }))
                  }
                  className="w-full px-4 py-2.5 rounded-xl border border-[var(--subtle-border)] bg-[var(--background)] text-sm focus:outline-none focus:border-[#e11d48]"
                >
                  <option value="">Select category</option>
                  {selectableCategories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-600 block">
                  Photo Image <span className="text-[#e11d48]">*</span>
                </label>
                <div className="flex flex-col sm:flex-row gap-2.5">
                  <input
                    type="text"
                    required
                    value={formData.imageUrl}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        imageUrl: e.target.value,
                      }))
                    }
                    placeholder="https://... or upload image"
                    className="flex-1 px-4 py-2.5 rounded-xl border border-[var(--subtle-border)] bg-[var(--background)] text-sm focus:outline-none focus:border-[#e11d48]"
                  />
                  <label className="px-4 py-2.5 rounded-xl border border-[var(--subtle-border)] bg-[var(--card)] hover:border-[#e11d48] text-xs font-semibold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shrink-0">
                    {uploadingImage ? (
                      <Loader2 className="w-4 h-4 text-[#e11d48] animate-spin" />
                    ) : (
                      <Upload className="w-4 h-4 text-[#e11d48]" />
                    )}
                    <span>{uploadingImage ? "Uploading..." : "Upload"}</span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/webp,image/avif"
                      onChange={handleImageUpload}
                      disabled={uploadingImage}
                      className="hidden"
                    />
                  </label>
                </div>

                {formData.imageUrl.trim() && (
                  <div className="relative mt-2 aspect-[16/9] w-full rounded-2xl overflow-hidden border border-[var(--subtle-border)] bg-black">
                    <img
                      src={formData.imageUrl}
                      alt={formData.alt || formData.title || "Gallery preview"}
                      className="w-full h-full object-cover"
                    />
                  </div>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="text-xs font-semibold uppercase tracking-wider text-zinc-600 block">
                  Alt Text (Optional)
                </label>
                <input
                  type="text"
                  value={formData.alt}
                  onChange={(e) =>
                    setFormData((prev) => ({ ...prev, alt: e.target.value }))
                  }
                  placeholder="Short description for accessibility"
                  className="w-full px-4 py-2.5 rounded-xl border border-[var(--subtle-border)] bg-[var(--background)] text-sm focus:outline-none focus:border-[#e11d48]"
                />
              </div>

              <div className="pt-4 border-t border-[var(--subtle-border)] flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  disabled={isSubmitting}
                  className="px-5 py-2.5 rounded-xl border border-[var(--subtle-border)] text-xs font-semibold uppercase tracking-wider text-zinc-600 hover:text-[var(--foreground)] cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-6 py-2.5 rounded-xl bg-[#e11d48] hover:bg-[#be123c] text-white text-xs font-bold uppercase tracking-wider shadow-lg shadow-[#e11d48]/20 flex items-center gap-2 disabled:opacity-50 cursor-pointer"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircle className="w-4 h-4" />
                  )}
                  <span>{editingItem ? "Save Changes" : "Add Photo"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
