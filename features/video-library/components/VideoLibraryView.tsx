"use client";

import { useEffect, useState } from "react";
import { getVideos, deleteVideo, updateVideo, exportVideosToCSV } from "../services/videoService";
import { VideoItem } from "../types";
import { LuSearch, LuLoader } from "react-icons/lu";
import { 
  FiDownload, 
  FiEye, 
  FiEdit2, 
  FiTrash2, 
  FiChevronLeft, 
  FiChevronRight, 
  FiX, 
  FiCheck,
  FiPlay,
  FiFilm
} from "react-icons/fi";
import { toast } from "sonner";
import { useRouter } from "next/navigation";

export default function VideoLibraryView() {
  const router = useRouter();
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Modal States
  const [previewVideo, setPreviewVideo] = useState<VideoItem | null>(null);
  const [editVideo, setEditVideo] = useState<VideoItem | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editStatus, setEditStatus] = useState<VideoItem["status"]>("Published");
  const [editVisibility, setEditVisibility] = useState<VideoItem["visibility"]>("Premium");
  const [savingEdit, setSavingEdit] = useState(false);

  const loadVideos = async () => {
    setLoading(true);
    try {
      const data = await getVideos(search, status, currentPage, 10);
      setVideos(data.videos);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPage || 1);
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message || "Failed to load video library");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      loadVideos();
    }, 300);

    return () => clearTimeout(delayDebounce);
  }, [search, status, currentPage]);

  const handleDelete = async (id: string, title: string) => {
    try {
      await deleteVideo(id);
      toast.success(`Video "${title}" deleted successfully`);
      if (previewVideo && previewVideo.id === id) setPreviewVideo(null);
      loadVideos();
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message || "Failed to delete video");
    }
  };

  const handleExport = () => {
    if (videos.length === 0) {
      toast.error("No videos available to export");
      return;
    }
    exportVideosToCSV(videos);
    toast.success(`Exported ${videos.length} videos to CSV successfully`);
  };

  const openEditModal = (video: VideoItem) => {
    setEditVideo(video);
    setEditTitle(video.title);
    setEditStatus(video.status);
    setEditVisibility(video.visibility);
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editVideo) return;

    setSavingEdit(true);
    try {
      await updateVideo(editVideo.id, {
        title: editTitle,
        status: editStatus,
        visibility: editVisibility,
      });
      toast.success("Video updated successfully");
      setEditVideo(null);
      loadVideos();
    } catch (err: any) {
      console.error(err);
      toast.error(err?.message || "Failed to update video");
    } finally {
      setSavingEdit(false);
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
            onChange={(e) => {
              setSearch(e.target.value);
              setCurrentPage(1);
            }}
            className="w-full pl-11 pr-4 py-2.5 text-sm bg-zinc-100/70 border border-transparent rounded-2xl focus:outline-none focus:border-[#e0b343] focus:bg-white transition-all font-semibold placeholder-zinc-400 text-zinc-800"
          />
        </div>

        {/* Filter Buttons & Export */}
        <div className="flex flex-wrap items-center gap-3 w-full xl:w-auto xl:justify-end">
          <div className="flex items-center bg-zinc-50 border border-zinc-100 rounded-xl p-1 shrink-0">
            {["All", "Published", "Review", "Draft", "Archived"].map((item) => (
              <button
                key={item}
                onClick={() => {
                  setStatus(item);
                  setCurrentPage(1);
                }}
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
            onClick={handleExport}
            className="flex items-center gap-1.5 border border-[#e0b343]/30 text-[#e0b343] hover:bg-[#e0b343]/10 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0 ml-auto xl:ml-0 cursor-pointer"
            title="Export to CSV"
          >
            <FiDownload size={14} />
            <span>Export CSV</span>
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
                        onClick={() => setPreviewVideo(video)}
                        className="p-1.5 text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 rounded-lg transition-all"
                        title="Preview Video Details"
                      >
                        <FiEye size={15} />
                      </button>
                      <button
                        onClick={() => openEditModal(video)}
                        className="p-1.5 text-zinc-400 hover:text-[#c5a85a] hover:bg-zinc-50 rounded-lg transition-all"
                        title="Edit Video"
                      >
                        <FiEdit2 size={14} />
                      </button>
                      <button
                        onClick={() => handleDelete(video.id, video.title)}
                        className="p-1.5 text-zinc-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-all"
                        title="Delete Video"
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
          Showing {videos.length} of {totalCount} videos
        </span>

        <div className="flex items-center gap-2">
          <button
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={currentPage <= 1}
            className="w-8 h-8 rounded-full border border-zinc-100 flex items-center justify-center text-zinc-400 hover:bg-zinc-50 transition-all disabled:opacity-40"
          >
            <FiChevronLeft size={16} />
          </button>
          
          {[...Array(Math.min(totalPages, 5))].map((_, idx) => {
            const pageNum = idx + 1;
            return (
              <button
                key={pageNum}
                onClick={() => setCurrentPage(pageNum)}
                className={`w-7 h-7 flex items-center justify-center font-bold rounded-full text-xs transition-all ${
                  currentPage === pageNum
                    ? "bg-[#e0b343] text-zinc-950"
                    : "text-zinc-400 hover:text-zinc-800"
                }`}
              >
                {pageNum}
              </button>
            );
          })}

          <button
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={currentPage >= totalPages}
            className="w-8 h-8 rounded-full border border-zinc-100 flex items-center justify-center text-zinc-400 hover:bg-zinc-50 transition-all disabled:opacity-40"
          >
            <FiChevronRight size={16} />
          </button>
        </div>
      </div>

      {/* Video Details Preview Modal */}
      {previewVideo && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl relative text-left text-white">
            <button
              onClick={() => setPreviewVideo(null)}
              className="absolute top-6 right-6 text-zinc-500 hover:text-white transition-colors"
            >
              <FiX size={18} />
            </button>

            <div className="w-full h-48 bg-zinc-900 rounded-2xl overflow-hidden mb-5 relative border border-zinc-800">
              <img src={previewVideo.thumbnail} alt={previewVideo.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-transparent to-transparent" />
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-[#e0b343] text-zinc-950">
                  {previewVideo.visibility}
                </span>
                <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold bg-zinc-900/80 text-white backdrop-blur-sm">
                  {previewVideo.duration}
                </span>
              </div>
            </div>

            <h3 className="text-lg font-bold text-white">{previewVideo.title}</h3>
            <p className="text-xs text-zinc-400 mt-0.5">{previewVideo.genre} • Uploaded on {previewVideo.createdAt}</p>

            <div className="grid grid-cols-3 gap-3 py-4 my-4 border-y border-zinc-800 text-center">
              <div className="bg-zinc-900/60 p-3 rounded-xl border border-zinc-800/80">
                <p className="text-[10px] font-bold text-zinc-500 uppercase">Views</p>
                <p className="text-sm font-bold text-[#e0b343] mt-0.5">{previewVideo.views.toLocaleString()}</p>
              </div>
              <div className="bg-zinc-900/60 p-3 rounded-xl border border-zinc-800/80">
                <p className="text-[10px] font-bold text-zinc-500 uppercase">Likes</p>
                <p className="text-sm font-bold text-white mt-0.5">{previewVideo.likes.toLocaleString()}</p>
              </div>
              <div className="bg-zinc-900/60 p-3 rounded-xl border border-zinc-800/80">
                <p className="text-[10px] font-bold text-zinc-500 uppercase">Revenue</p>
                <p className="text-sm font-bold text-white mt-0.5">${previewVideo.revenue}</p>
              </div>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                onClick={() => {
                  const toEdit = previewVideo;
                  setPreviewVideo(null);
                  openEditModal(toEdit);
                }}
                className="flex items-center gap-1.5 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 px-4 py-2 rounded-xl text-xs font-bold transition-all"
              >
                <FiEdit2 size={13} />
                <span>Edit Details</span>
              </button>
              <button
                onClick={() => setPreviewVideo(null)}
                className="border border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-white px-4 py-2 rounded-xl text-xs font-bold transition-all"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Video Modal */}
      {editVideo && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 w-full max-w-md shadow-2xl relative text-left text-white">
            <button
              onClick={() => setEditVideo(null)}
              className="absolute top-6 right-6 text-zinc-500 hover:text-white transition-colors"
            >
              <FiX size={18} />
            </button>

            <h3 className="text-base font-bold text-white">Edit Video Information</h3>

            <form onSubmit={handleSaveEdit} className="mt-5 space-y-4">
              <div>
                <label className="text-xs font-bold text-zinc-400">Video Title</label>
                <input
                  type="text"
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full mt-1.5 bg-zinc-900 border border-zinc-800 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] text-sm font-semibold text-white placeholder-zinc-600"
                  required
                />
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-400">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as VideoItem["status"])}
                  className="w-full mt-1.5 bg-zinc-900 border border-zinc-800 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] text-sm font-semibold text-zinc-300"
                >
                  <option value="Published">Published</option>
                  <option value="Review">Review</option>
                  <option value="Draft">Draft</option>
                  <option value="Archived">Archived</option>
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-zinc-400">Visibility</label>
                <select
                  value={editVisibility}
                  onChange={(e) => setEditVisibility(e.target.value as VideoItem["visibility"])}
                  className="w-full mt-1.5 bg-zinc-900 border border-zinc-800 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] text-sm font-semibold text-zinc-300"
                >
                  <option value="Premium">Premium</option>
                  <option value="Free">Free</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setEditVideo(null)}
                  className="border border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-white px-4 py-2 rounded-xl text-xs font-bold transition-all"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={savingEdit}
                  className="flex items-center gap-1.5 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 px-5 py-2 rounded-xl text-xs font-bold transition-all shadow-md"
                >
                  {savingEdit ? <LuLoader size={14} className="animate-spin" /> : <FiCheck size={14} />}
                  <span>Save Changes</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
