"use client";

import { useEffect, useState } from "react";
import {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  Category,
} from "../services/categoryService";
import { LuPlus, LuSearch } from "react-icons/lu";
import { FiX, FiMoreHorizontal, FiLoader, FiTrash2, FiEdit2, FiUploadCloud } from "react-icons/fi";

export default function CategoriesView() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Active Dropdown Menu
  const [activeMenuId, setActiveMenuId] = useState<string | null>(null);

  // Create Modal state
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [newIsFeatured, setNewIsFeatured] = useState(false);
  const [newIconFile, setNewIconFile] = useState<File | null>(null);
  const [newIconPreview, setNewIconPreview] = useState<string | null>(null);
  const [creating, setCreating] = useState(false);

  // Edit Modal state
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [editName, setEditName] = useState("");
  const [editIsFeatured, setEditIsFeatured] = useState(false);
  const [editIconFile, setEditIconFile] = useState<File | null>(null);
  const [editIconPreview, setEditIconPreview] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);

  // Delete Confirmation State
  const [deletingCategory, setDeletingCategory] = useState<Category | null>(null);
  const [deleting, setDeleting] = useState(false);

  const loadCategories = async () => {
    setLoading(true);
    setErrorMessage(null);
    try {
      const data = await getCategories(search);
      setCategories(data);
    } catch (e: any) {
      console.error(e);
      setErrorMessage(e?.message || "Failed to load categories");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      loadCategories();
    }, 250);

    return () => clearTimeout(delayDebounce);
  }, [search]);

  // Close 3-dots dropdown menu when clicking anywhere outside
  useEffect(() => {
    if (!activeMenuId) return;

    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as HTMLElement;
      if (!target.closest(`.category-menu-${activeMenuId}`)) {
        setActiveMenuId(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [activeMenuId]);

  // Handle Create Icon File Selection
  const handleNewFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setNewIconFile(file);
      setNewIconPreview(URL.createObjectURL(file));
    }
  };

  // Handle Edit Icon File Selection
  const handleEditFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setEditIconFile(file);
      setEditIconPreview(URL.createObjectURL(file));
    }
  };

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    setCreating(true);
    setErrorMessage(null);
    try {
      await createCategory({
        name: newCategoryName.trim(),
        isFeatured: newIsFeatured,
        iconFile: newIconFile,
      });
      setNewCategoryName("");
      setNewIsFeatured(false);
      setNewIconFile(null);
      setNewIconPreview(null);
      setIsCreateModalOpen(false);
      loadCategories();
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err?.message || "Failed to create category");
    } finally {
      setCreating(false);
    }
  };

  const openEditModal = (cat: Category) => {
    setEditingCategory(cat);
    setEditName(cat.name);
    setEditIsFeatured(cat.isFeatured ?? cat.featured ?? false);
    setEditIconFile(null);
    setEditIconPreview(cat.icon || null);
    setActiveMenuId(null);
  };

  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingCategory || !editName.trim()) return;

    setUpdating(true);
    setErrorMessage(null);
    try {
      await updateCategory(editingCategory.id, {
        name: editName.trim(),
        isFeatured: editIsFeatured,
        iconFile: editIconFile,
      });
      setEditingCategory(null);
      loadCategories();
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err?.message || "Failed to update category");
    } finally {
      setUpdating(false);
    }
  };

  const handleDeleteSubmit = async () => {
    if (!deletingCategory) return;

    setDeleting(true);
    setErrorMessage(null);
    try {
      await deleteCategory(deletingCategory.id);
      setDeletingCategory(null);
      loadCategories();
    } catch (err: any) {
      console.error(err);
      setErrorMessage(err?.message || "Category with videos cannot be deleted");
    } finally {
      setDeleting(false);
    }
  };

  const getDotBgColor = (colorClass?: string) => {
    if (!colorClass) return "bg-[#e0b343]";
    if (colorClass.includes("purple")) return "bg-purple-500";
    if (colorClass.includes("blue")) return "bg-blue-500";
    if (colorClass.includes("green")) return "bg-green-500";
    if (colorClass.includes("red")) return "bg-red-500";
    if (colorClass.includes("amber")) return "bg-amber-500";
    if (colorClass.includes("teal")) return "bg-teal-500";
    if (colorClass.includes("lime")) return "bg-lime-500";
    if (colorClass.includes("pink")) return "bg-pink-500";
    return "bg-zinc-500";
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-950">Categories</h2>
          <p className="text-xs font-semibold text-zinc-400 mt-1">Organize content by genre and topic</p>
        </div>
        <button
          onClick={() => {
            setNewCategoryName("");
            setNewIsFeatured(false);
            setNewIconFile(null);
            setNewIconPreview(null);
            setIsCreateModalOpen(true);
          }}
          className="flex items-center gap-1.5 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-[rgba(197,168,90,0.1)] self-start sm:self-auto"
        >
          <LuPlus size={16} />
          <span>New Category</span>
        </button>
      </div>

      {/* Global Error Banner */}
      {errorMessage && (
        <div className="p-4 rounded-2xl bg-red-500/10 border border-red-500/20 text-red-600 text-xs font-semibold flex items-center justify-between">
          <span>{errorMessage}</span>
          <button onClick={() => setErrorMessage(null)} className="text-red-500 hover:text-red-700">
            <FiX size={16} />
          </button>
        </div>
      )}

      {/* Search Input */}
      <div className="relative w-full max-w-sm">
        <LuSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
        <input
          type="text"
          placeholder="Search categories..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full pl-11 pr-4 py-2.5 text-sm bg-white border border-zinc-200/50 rounded-2xl focus:outline-none focus:border-[#e0b343] transition-all font-semibold placeholder-zinc-400 text-zinc-800 shadow-sm"
        />
      </div>

      {/* Categories Grid Layout */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="bg-white rounded-3xl border border-zinc-200/50 h-44 animate-pulse shadow-sm" />
          ))}
        </div>
      ) : categories.length === 0 ? (
        <div className="bg-white rounded-3xl border border-zinc-200/50 p-12 text-center text-zinc-400">
          <p className="text-sm font-semibold">No categories found.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories.map((category) => {
            const isFeatured = category.isFeatured ?? category.featured ?? false;
            const videoCount = category._count?.videos ?? category.videoCount ?? 0;

            return (
              <div
                key={category.id}
                className="bg-white rounded-3xl border border-zinc-200/50 p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300 group relative"
              >
                {/* Card Top Row */}
                <div className="flex items-center justify-between">
                  <div className="w-10 h-10 rounded-2xl bg-zinc-100 flex items-center justify-center overflow-hidden border border-zinc-200/60">
                    {category.icon ? (
                      <img
                        src={category.icon}
                        alt={category.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          // Fallback to emoji if image load fails
                          (e.target as HTMLElement).style.display = "none";
                        }}
                      />
                    ) : (
                      <span className="text-xl select-none">{category.emoji || "📁"}</span>
                    )}
                  </div>

                  <div className={`flex items-center gap-1.5 relative category-menu-${category.id}`}>
                    {isFeatured && (
                      <span className="bg-[#fcf8ed] text-[#c5a85a] px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                        Featured
                      </span>
                    )}
                    <button
                      onClick={() => setActiveMenuId(activeMenuId === category.id ? null : category.id)}
                      className="p-1.5 text-zinc-400 hover:text-zinc-600 rounded-lg hover:bg-zinc-100 transition-colors"
                    >
                      <FiMoreHorizontal size={16} />
                    </button>

                    {/* Popover Actions Menu */}
                    {activeMenuId === category.id && (
                      <div className="absolute right-0 top-8 z-30 w-36 bg-zinc-950 border border-zinc-800 rounded-2xl shadow-xl p-1.5 flex flex-col gap-1">
                        <button
                          onClick={() => openEditModal(category)}
                          className="flex items-center gap-2 text-xs font-semibold text-zinc-300 hover:text-white hover:bg-zinc-900 px-3 py-2 rounded-xl transition-all"
                        >
                          <FiEdit2 size={13} className="text-[#e0b343]" />
                          <span>Edit</span>
                        </button>
                        <button
                          onClick={() => {
                            setDeletingCategory(category);
                            setActiveMenuId(null);
                          }}
                          className="flex items-center gap-2 text-xs font-semibold text-red-400 hover:text-red-300 hover:bg-red-500/10 px-3 py-2 rounded-xl transition-all"
                        >
                          <FiTrash2 size={13} />
                          <span>Delete</span>
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Title & Count */}
                <div className="mt-4">
                  <h4 className="text-sm font-bold text-zinc-950 group-hover:text-[#c5a85a] transition-all">
                    {category.name}
                  </h4>
                  <p className="text-xs font-semibold text-zinc-400 mt-0.5">
                    {videoCount.toLocaleString()} videos
                  </p>
                </div>

                {/* Progress Slider Line */}
                <div className="h-1.5 w-full bg-zinc-100 rounded-full overflow-hidden mt-3">
                  <div
                    className={`h-full rounded-full ${
                      category.color
                        ? `bg-gradient-to-r ${category.color}`
                        : "bg-[#e0b343]"
                    }`}
                    style={{ width: `${category.progress || Math.min(100, Math.max(15, videoCount * 5))}%` }}
                  />
                </div>

                {/* Bottom Status Pill */}
                <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-end">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${getDotBgColor(category.color)}`} />
                    <span className="text-[10px] font-bold text-zinc-400">
                      {isFeatured ? "Featured" : "Standard"}
                    </span>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Dark Theme Modal Overlay: Create Category */}
      {isCreateModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 w-full max-w-sm shadow-2xl relative text-left">
            <button
              onClick={() => setIsCreateModalOpen(false)}
              className="absolute top-6 right-6 text-zinc-500 hover:text-white transition-colors"
            >
              <FiX size={18} />
            </button>

            <h3 className="text-base font-bold text-white">Add New Category</h3>

            <form onSubmit={handleCreateSubmit} className="mt-5 space-y-5">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-zinc-400">Category Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Comedy"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] text-sm font-semibold text-white placeholder-zinc-600"
                  required
                  autoFocus
                />
              </div>

              {/* Icon Image Upload */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-zinc-400">Category Icon Image (Optional)</label>
                <div className="flex items-center gap-3">
                  {newIconPreview ? (
                    <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden relative group">
                      <img src={newIconPreview} alt="Preview" className="w-full h-full object-cover" />
                      <button
                        type="button"
                        onClick={() => {
                          setNewIconFile(null);
                          setNewIconPreview(null);
                        }}
                        className="absolute inset-0 bg-black/70 opacity-0 group-hover:opacity-100 flex items-center justify-center text-white transition-all text-xs"
                      >
                        Remove
                      </button>
                    </div>
                  ) : null}
                  <label className="flex-1 cursor-pointer bg-zinc-900 hover:bg-zinc-900/80 border border-zinc-800/80 border-dashed rounded-2xl p-3 flex items-center justify-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-all">
                    <FiUploadCloud size={16} className="text-[#e0b343]" />
                    <span>{newIconFile ? newIconFile.name : "Upload icon image"}</span>
                    <input type="file" accept="image/*" onChange={handleNewFileChange} className="hidden" />
                  </label>
                </div>
              </div>

              {/* Is Featured Toggle */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-zinc-900 border border-zinc-800/80">
                <span className="text-xs font-semibold text-zinc-300">Feature this category</span>
                <input
                  type="checkbox"
                  checked={newIsFeatured}
                  onChange={(e) => setNewIsFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#e0b343] rounded cursor-pointer"
                />
              </div>

              <div className="flex items-center pt-2">
                <button
                  type="submit"
                  disabled={creating}
                  className="flex items-center gap-1.5 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-[rgba(197,168,90,0.1)]"
                >
                  {creating ? (
                    <>
                      <FiLoader size={14} className="animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <LuPlus size={14} />
                      <span>Create Category</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsCreateModalOpen(false)}
                  className="border border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all ml-3"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Dark Theme Modal Overlay: Edit Category */}
      {editingCategory && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 w-full max-w-sm shadow-2xl relative text-left">
            <button
              onClick={() => setEditingCategory(null)}
              className="absolute top-6 right-6 text-zinc-500 hover:text-white transition-colors"
            >
              <FiX size={18} />
            </button>

            <h3 className="text-base font-bold text-white">Edit Category</h3>

            <form onSubmit={handleEditSubmit} className="mt-5 space-y-5">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-zinc-400">Category Name *</label>
                <input
                  type="text"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] text-sm font-semibold text-white"
                  required
                />
              </div>

              {/* Edit Icon Image Upload */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-zinc-400">Category Icon Image</label>
                <div className="flex items-center gap-3">
                  {editIconPreview ? (
                    <div className="w-12 h-12 rounded-xl bg-zinc-900 border border-zinc-800 overflow-hidden relative group">
                      <img src={editIconPreview} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  ) : null}
                  <label className="flex-1 cursor-pointer bg-zinc-900 hover:bg-zinc-900/80 border border-zinc-800/80 border-dashed rounded-2xl p-3 flex items-center justify-center gap-2 text-xs font-semibold text-zinc-400 hover:text-white transition-all">
                    <FiUploadCloud size={16} className="text-[#e0b343]" />
                    <span>{editIconFile ? editIconFile.name : "Replace icon image"}</span>
                    <input type="file" accept="image/*" onChange={handleEditFileChange} className="hidden" />
                  </label>
                </div>
              </div>

              {/* Is Featured Toggle */}
              <div className="flex items-center justify-between p-3 rounded-2xl bg-zinc-900 border border-zinc-800/80">
                <span className="text-xs font-semibold text-zinc-300">Feature this category</span>
                <input
                  type="checkbox"
                  checked={editIsFeatured}
                  onChange={(e) => setEditIsFeatured(e.target.checked)}
                  className="w-4 h-4 accent-[#e0b343] rounded cursor-pointer"
                />
              </div>

              <div className="flex items-center pt-2">
                <button
                  type="submit"
                  disabled={updating}
                  className="flex items-center gap-1.5 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 px-5 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-[rgba(197,168,90,0.1)]"
                >
                  {updating ? (
                    <>
                      <FiLoader size={14} className="animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <span>Save Changes</span>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setEditingCategory(null)}
                  className="border border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all ml-3"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingCategory && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 w-full max-w-sm shadow-2xl relative text-left">
            <h3 className="text-base font-bold text-white">Delete Category</h3>
            <p className="text-xs text-zinc-400 mt-2">
              Are you sure you want to delete <span className="text-white font-bold">{deletingCategory.name}</span>? This action cannot be undone.
            </p>

            <div className="flex items-center mt-6">
              <button
                type="button"
                onClick={handleDeleteSubmit}
                disabled={deleting}
                className="flex items-center gap-1.5 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all"
              >
                {deleting ? (
                  <>
                    <FiLoader size={14} className="animate-spin" />
                    <span>Deleting...</span>
                  </>
                ) : (
                  <>
                    <FiTrash2 size={14} />
                    <span>Delete</span>
                  </>
                )}
              </button>
              <button
                type="button"
                onClick={() => setDeletingCategory(null)}
                className="border border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all ml-3"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
