"use client";

import { useEffect, useState } from "react";
import { getCategories, createCategory, Category } from "../services/categoryService";
import { LuPlus, LuSearch } from "react-icons/lu";
import { FiX, FiMoreHorizontal, FiLoader } from "react-icons/fi";

export default function CategoriesView() {
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  
  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [creating, setCreating] = useState(false);

  const loadCategories = async () => {
    setLoading(true);
    try {
      const data = await getCategories(search);
      setCategories(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      loadCategories();
    }, 200);

    return () => clearTimeout(delayDebounce);
  }, [search]);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCategoryName.trim()) return;

    setCreating(true);
    try {
      await createCategory(newCategoryName);
      setNewCategoryName("");
      setIsModalOpen(false);
      loadCategories();
    } catch (err) {
      console.error(err);
    } finally {
      setCreating(false);
    }
  };

  // Extract color indicator matching the gradient start color for standard vs featured dots
  const getDotBgColor = (colorClass: string) => {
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
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-[rgba(197,168,90,0.1)] self-start sm:self-auto"
        >
          <LuPlus size={16} />
          <span>New Category</span>
        </button>
      </div>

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
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {categories.map((category) => (
            <div
              key={category.id}
              className="bg-white rounded-3xl border border-zinc-200/50 p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300 group"
            >
              {/* Card Top Row */}
              <div className="flex items-center justify-between">
                <span className="text-2xl select-none">{category.emoji}</span>
                <div className="flex items-center gap-1.5">
                  {category.featured && (
                    <span className="bg-[#fcf8ed] text-[#c5a85a] px-2.5 py-0.5 rounded-full text-[10px] font-bold">
                      Featured
                    </span>
                  )}
                  <button className="p-1 text-zinc-400 hover:text-zinc-600 transition-colors">
                    <FiMoreHorizontal size={16} />
                  </button>
                </div>
              </div>

              {/* Title & Count */}
              <div className="mt-4">
                <h4 className="text-sm font-bold text-zinc-950 group-hover:text-[#c5a85a] transition-all">
                  {category.name}
                </h4>
                <p className="text-xs font-semibold text-zinc-400 mt-0.5">
                  {category.videoCount.toLocaleString()} videos
                </p>
              </div>

              {/* Progress Slider Line */}
              <div className="h-1.5 w-full bg-zinc-950 rounded-full overflow-hidden mt-3">
                <div
                  className={`h-full rounded-full bg-gradient-to-r ${category.color}`}
                  style={{ width: `${category.progress}%` }}
                />
              </div>

              {/* Bottom Actions and Status Pill */}
              <div className="mt-4 pt-3 border-t border-zinc-100 flex items-center justify-between">
                <button
                  onClick={() => alert(`Editing ${category.name} Category...`)}
                  className="text-xs font-bold text-[#c5a85a] hover:underline"
                >
                  Edit
                </button>

                <div className="flex items-center gap-1.5">
                  <span className={`w-1.5 h-1.5 rounded-full ${getDotBgColor(category.color)}`} />
                  <span className="text-[10px] font-bold text-zinc-400">
                    {category.featured ? "Featured" : "Standard"}
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Dark Theme Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 w-full max-w-sm shadow-2xl relative text-left">
            {/* Close Button */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 text-zinc-500 hover:text-white transition-colors"
            >
              <FiX size={18} />
            </button>

            <h3 className="text-base font-bold text-white">Add New Category</h3>
            
            <form onSubmit={handleCreateSubmit} className="mt-5 space-y-6">
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-zinc-400">Category Name</label>
                <input
                  type="text"
                  placeholder="e.g. Comedy"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] w-full text-sm font-semibold text-white placeholder-zinc-600"
                  required
                  autoFocus
                />
              </div>

              <div className="flex items-center pt-2">
                <button
                  type="submit"
                  disabled={creating}
                  className="flex items-center gap-1 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-[rgba(197,168,90,0.1)]"
                >
                  {creating ? (
                    <>
                      <FiLoader size={14} className="animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <LuPlus size={14} />
                      <span>Create</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="border border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all ml-3"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
