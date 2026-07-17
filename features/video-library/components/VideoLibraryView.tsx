"use client";

import { useEffect, useState } from "react";
import { getVideos, deleteVideo } from "../services/videoService";
import { VideoItem } from "../types";
import { LuSearch } from "react-icons/lu";
import { FiDownload, FiEye, FiEdit2, FiTrash2, FiChevronLeft, FiChevronRight } from "react-icons/fi";
import { useRouter } from "next/navigation";

export default function VideoLibraryView() {
  const router = useRouter();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);

  const loadVideos = async () => {
    setLoading(true);
    try {
      const data = await getVideos(search, status);
      setVideos(data.videos);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      loadVideos();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [search, status]);

  const handleDelete = async (id: string) => {
    if (confirm("Are you sure you want to delete this video?")) {
      const success = await deleteVideo(id);
      if (success) {
        loadVideos();
      }
    }
  };

  return (
    <div className="space-y-6 bg-white p-6 rounded-3xl border border-zinc-200/50 shadow-sm">
      {/* Top Filter and Search Bar */}
      <div className="flex flex-col xl:flex-row items-center justify-between gap-4">
        {/* Search Input */}
        <div className="relative w-full xl:w-80">
          <LuSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input
            type="text"
            placeholder="Search videos or creators..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 text-sm bg-zinc-100/70 border border-transparent rounded-2xl focus:outline-none focus:border-[#e0b343] focus:bg-white transition-all font-semibold placeholder-zinc-400 text-zinc-800"
          />
        </div>

        {/* Filter Buttons & Export */}
        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto xl:justify-end">
          <div className="flex items-center bg-zinc-50 border border-zinc-100 rounded-xl p-1 shrink-0">
            {["All", "Published", "Review", "Draft", "Archived"].map((item) => (
              <button
                key={item}
                onClick={() => setStatus(item)}
                className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
                  status === item
                    ? "bg-[#e0b343] text-zinc-950 shadow-sm"
                    : "text-zinc-500 hover:text-zinc-800"
                }`}
              >
                {item}
              </button>
            ))}
          </div>

          <button
            onClick={() => alert("Exporting list...")}
            className="flex items-center gap-1.5 border border-[#e0b343]/30 text-[#e0b343] hover:bg-[#e0b343]/5 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ml-auto xl:ml-0"
          >
            <FiDownload size={14} />
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* Videos List Table Layout */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-16 bg-zinc-50 rounded-2xl border border-zinc-200/50" />
          ))}
        </div>
      ) : videos.length === 0 ? (
        <div className="py-16 text-center">
          <p className="text-sm font-bold text-zinc-400">No videos found matching your filters.</p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse min-w-[1000px]">
            <thead>
              <tr className="border-b border-zinc-100 text-zinc-400 text-xs font-bold">
                <th className="pb-4 font-semibold">Thumbnail</th>
                <th className="pb-4 font-semibold">Title</th>
                <th className="pb-4 font-semibold">Category</th>
                <th className="pb-4 font-semibold">Creator</th>
                <th className="pb-4 font-semibold">Date</th>
                <th className="pb-4 font-semibold">Duration</th>
                <th className="pb-4 font-semibold">Views</th>
                <th className="pb-4 font-semibold">Status</th>
                <th className="pb-4 font-semibold">Visibility</th>
                <th className="pb-4 font-semibold text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-100/50">
              {videos.map((video) => (
                <tr key={video.id} className="hover:bg-zinc-50/30 transition-colors group">
                  {/* Thumbnail */}
                  <td className="py-3.5 whitespace-nowrap">
                    <div className="w-16 h-10 rounded-lg overflow-hidden bg-zinc-900 border border-zinc-100 shrink-0 relative">
                      <img src={video.thumbnail} alt={video.title} className="w-full h-full object-cover" />
                    </div>
                  </td>

                  {/* Title */}
                  <td className="py-3.5 whitespace-nowrap text-sm font-bold text-zinc-900 pr-4">
                    {video.title}
                  </td>

                  {/* Category */}
                  <td className="py-3.5 whitespace-nowrap text-xs font-semibold text-zinc-400 pr-4">
                    {video.genre}
                  </td>

                  {/* Creator */}
                  <td className="py-3.5 whitespace-nowrap text-sm font-bold text-zinc-900 pr-4">
                    {video.creator}
                  </td>

                  {/* Date */}
                  <td className="py-3.5 whitespace-nowrap text-xs font-semibold text-zinc-400 pr-4">
                    {video.createdAt}
                  </td>

                  {/* Duration */}
                  <td className="py-3.5 whitespace-nowrap text-xs font-semibold text-zinc-400 pr-4">
                    {video.duration}
                  </td>

                  {/* Views */}
                  <td className="py-3.5 whitespace-nowrap text-sm font-bold text-[#c5a85a] pr-4">
                    {video.views.toLocaleString()}
                  </td>

                  {/* Status Badge */}
                  <td className="py-3.5 whitespace-nowrap pr-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${
                        video.status === "Published"
                          ? "bg-[#edfbf4] text-[#38c186]"
                          : video.status === "Review"
                            ? "bg-amber-50 text-amber-600 border border-amber-100/30"
                            : video.status === "Draft"
                              ? "bg-zinc-100 text-zinc-500"
                              : "bg-blue-50 text-blue-600 border border-blue-100/30"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          video.status === "Published"
                            ? "bg-[#38c186]"
                            : video.status === "Review"
                              ? "bg-amber-500"
                              : video.status === "Draft"
                                ? "bg-zinc-400"
                                : "bg-blue-500"
                        }`}
                      />
                      <span>{video.status}</span>
                    </span>
                  </td>

                  {/* Visibility Badge */}
                  <td className="py-3.5 whitespace-nowrap pr-4">
                    <span
                      className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${
                        video.visibility === "Premium"
                          ? "bg-[#fcf8ed] text-[#c5a85a]"
                          : "bg-zinc-100 text-zinc-500"
                      }`}
                    >
                      <span
                        className={`w-1.5 h-1.5 rounded-full ${
                          video.visibility === "Premium" ? "bg-[#c5a85a]" : "bg-zinc-400"
                        }`}
                      />
                      <span>{video.visibility}</span>
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="py-3.5 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-2.5">
                      <button
                        onClick={() => alert(`Previewing ${video.title}...`)}
                        className="p-1.5 text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 rounded-lg transition-all"
                        title="Preview"
                      >
                        <FiEye size={15} />
                      </button>
                      <button
                        onClick={() => alert(`Editing ${video.title}...`)}
                        className="p-1.5 text-zinc-400 hover:text-[#c5a85a] hover:bg-zinc-50 rounded-lg transition-all"
                        title="Edit"
                      >
                        <FiEdit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(video.id)}
                        className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        title="Delete"
                      >
                        <FiTrash2 size={15} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Pagination Footer */}
      <div className="flex items-center justify-between pt-6 border-t border-zinc-100">
        <span className="text-xs font-bold text-zinc-400">
          Showing {videos.length} of {videos.length} videos
        </span>

        <div className="flex items-center gap-2">
          <button
            disabled
            className="w-8 h-8 rounded-full border border-zinc-100 flex items-center justify-center text-zinc-400 hover:bg-zinc-50 transition-all disabled:opacity-40"
          >
            <FiChevronLeft size={16} />
          </button>
          
          <button
            onClick={() => setCurrentPage(1)}
            className={`w-7 h-7 flex items-center justify-center font-bold rounded-full text-xs transition-all ${
              currentPage === 1
                ? "bg-[#e0b343] text-zinc-950"
                : "text-zinc-400 hover:text-zinc-800"
            }`}
          >
            1
          </button>
          <button
            onClick={() => setCurrentPage(2)}
            className={`w-7 h-7 flex items-center justify-center font-bold rounded-full text-xs transition-all ${
              currentPage === 2
                ? "bg-[#e0b343] text-zinc-950"
                : "text-zinc-400 hover:text-zinc-800"
            }`}
          >
            2
          </button>
          <button
            onClick={() => setCurrentPage(3)}
            className={`w-7 h-7 flex items-center justify-center font-bold rounded-full text-xs transition-all ${
              currentPage === 3
                ? "bg-[#e0b343] text-zinc-950"
                : "text-zinc-400 hover:text-zinc-800"
            }`}
          >
            3
          </button>

          <button
            onClick={() => alert("Next page...")}
            className="w-8 h-8 rounded-full border border-zinc-100 flex items-center justify-center text-zinc-400 hover:bg-zinc-50 transition-all"
          >
            <FiChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
