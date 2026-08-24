"use client";

import React, { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import {
  createVideo,
  createSeries,
  deleteVideo,
  getAdminQuickStats,
  getCategories,
  getSeriesList,
  getVideos,
  uploadRealVideo,
  updateVideo,
  AdminQuickStats,
  CategoryOption,
  SeriesOption,
} from "../../video-library/services/videoService";
import { VideoItem } from "../../video-library/types";
import { LuLoader } from "react-icons/lu";
import {
  FiVideo,
  FiImage,
  FiPlay,
  FiFileText,
  FiSend,
  FiCheckCircle,
  FiTrash2,
  FiSearch,
  FiFilter,
  FiChevronLeft,
  FiChevronRight,
  FiEdit2,
  FiX,
  FiEye,
} from "react-icons/fi";
import { toast } from "sonner";
import VideoPreviewModal from "@/components/ui/VideoPreviewModal";
import { useVideoPreview } from "@/hooks/useVideoPreview";

export default function UploadVideoView() {
  const router = useRouter();

  // Tab states
  const [activeTab, setActiveTab] = useState<"Upload New Video" | "Manage Videos">("Upload New Video");

  // Video management list state
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loadingVideos, setLoadingVideos] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);

  // Dynamic Metadata Lists
  const [categories, setCategories] = useState<CategoryOption[]>([]);
  const [seriesList, setSeriesList] = useState<SeriesOption[]>([]);
  const [quickStats, setQuickStats] = useState<AdminQuickStats>({
    totalVideos: 0,
    encodingQueue: 0,
    avgViewsPerVideo: 0,
  });

  // Form states
  const [title, setTitle] = useState("");
  const [publishDate, setPublishDate] = useState("");
  const [description, setDescription] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [genre, setGenre] = useState("Drama");
  const [language, setLanguage] = useState("English");
  const [ageRestriction, setAgeRestriction] = useState("18+");
  const [duration, setDuration] = useState("12:00");
  const [tags, setTags] = useState<string[]>(["drama", "trending"]);

  // Series & Episode selection
  const [selectedSeriesId, setSelectedSeriesId] = useState("");
  const [selectedSeasonId, setSelectedSeasonId] = useState("");

  // Toggle states
  const [featured, setFeatured] = useState(false);
  const [premium, setPremium] = useState(true);

  // File states
  const [videoFile, setVideoFile] = useState<File | null>(null);
  const [thumbnailFile, setThumbnailFile] = useState<File | null>(null);
  const [trailerFile, setTrailerFile] = useState<File | null>(null);

  // Upload progress states
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [completed, setCompleted] = useState(false);

  // Edit modal state
  const [editVideo, setEditVideo] = useState<VideoItem | null>(null);
  const [editSaving, setEditSaving] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [editGenre, setEditGenre] = useState("");
  const [editStatus, setEditStatus] = useState("");
  const [editVisibility, setEditVisibility] = useState("");
  const [editDuration, setEditDuration] = useState("");

  // Video preview modal — reusable hook
  const { previewVideo, openPreview, closePreview } = useVideoPreview();

  // Series Modal state
  const [isSeriesModalOpen, setIsSeriesModalOpen] = useState(false);
  const [seriesTitle, setSeriesTitle] = useState("");
  const [seriesDescription, setSeriesDescription] = useState("");
  const [seriesThumbnail, setSeriesThumbnail] = useState("");
  const [seriesBanner, setSeriesBanner] = useState("");
  const [seriesCategoryId, setSeriesCategoryId] = useState("");
  const [seriesSubmitting, setSeriesSubmitting] = useState(false);

  const handleCreateSeriesSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!seriesTitle.trim()) return;

    setSeriesSubmitting(true);
    try {
      const created = await createSeries({
        title: seriesTitle,
        description: seriesDescription || `${seriesTitle} series description`,
        thumbnail: seriesThumbnail || "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=400",
        bannerUrl: seriesBanner || "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=800",
        categoryId: seriesCategoryId || categoryId || (categories[0]?.id ?? ""),
      });
      if (created) {
        setSeriesList((prev) => [created, ...prev]);
        setSelectedSeriesId(created.id);
        toast.success(`Series "${created.title}" created successfully!`);
        setIsSeriesModalOpen(false);
        setSeriesTitle("");
        setSeriesDescription("");
        setSeriesThumbnail("");
        setSeriesBanner("");
      }
    } catch (err: any) {
      console.error(err);
      toast.error(err.message || "Failed to create series");
    } finally {
      setSeriesSubmitting(false);
    }
  };

  // Fetch quick stats, categories, and series on mount
  const fetchInitialData = async () => {
    try {
      const [statsData, catData, seriesData] = await Promise.all([
        getAdminQuickStats(),
        getCategories(),
        getSeriesList(),
      ]);
      setQuickStats(statsData);
      setCategories(catData);
      setSeriesList(seriesData);
      if (catData.length > 0 && !categoryId) {
        setCategoryId(catData[0].id);
      }
    } catch (e) {
      console.error("Error loading upload initial data:", e);
    }
  };

  useEffect(() => {
    fetchInitialData();
  }, []);

  // Fetch videos for the Manage Videos tab
  const loadManageVideos = async (page = 1, search = searchQuery, status = statusFilter) => {
    setLoadingVideos(true);
    try {
      const data = await getVideos(search, status, page, 10);
      setVideos(data.videos);
      setTotalCount(data.totalCount);
      setTotalPages(data.totalPage || 1);
      setCurrentPage(page);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingVideos(false);
    }
  };

  useEffect(() => {
    if (activeTab === "Manage Videos") {
      loadManageVideos(currentPage, searchQuery, statusFilter);
    }
  }, [activeTab, currentPage, statusFilter]);

  // Handlers for file selections
  const handleVideoSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setVideoFile(e.target.files[0]);
      if (!title) {
        setTitle(e.target.files[0].name.replace(/\.[^/.]+$/, ""));
      }
    }
  };

  const handleThumbnailSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setThumbnailFile(e.target.files[0]);
    }
  };

  const handleTrailerSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      setTrailerFile(e.target.files[0]);
    }
  };

  const handlePublishSubmit = async (e: React.FormEvent, statusOverride?: string) => {
    e.preventDefault();

    if (!videoFile) {
      toast.error("Please select a main video file.");
      return;
    }
    if (!thumbnailFile) {
      toast.error("Please select a thumbnail image file.");
      return;
    }
    if (!trailerFile) {
      toast.error("Please select a trailer video file.");
      return;
    }
    if (!categoryId) {
      toast.error("Please select a Category.");
      return;
    }

    setUploading(true);
    setProgress(10);

    try {
      const formData = new FormData();
      formData.append("video", videoFile);
      formData.append("thumbnail", thumbnailFile);
      formData.append("trailer", trailerFile);

      const metadata = {
        title: title || videoFile.name,
        description: description || "New video release",
        categoryId: categoryId,
        genre: genre || "Drama",
        language: language || "English",
        ageRestriction: ageRestriction || "18+",
        visibility: premium ? "PREMIUM" : "FREE",
        status: statusOverride || "PUBLISH",
        isFeatured: featured,
        tag: tags,
        duration: duration || "12:00",
        seasonId: selectedSeasonId || undefined,
        publishedDate: publishDate || new Date().toISOString(),
      };

      formData.append("data", JSON.stringify(metadata));

      await uploadRealVideo(formData, (pct) => setProgress(pct));

      setCompleted(true);
      toast.success("Video uploaded! HLS encoding in progress in background.");

      // Refresh Quick Stats & Reset Form
      await fetchInitialData();
      setTitle("");
      setDescription("");
      setVideoFile(null);
      setThumbnailFile(null);
      setTrailerFile(null);

      setTimeout(() => {
        setCompleted(false);
        setUploading(false);
        setCurrentPage(1);
        setActiveTab("Manage Videos");
      }, 1200);
    } catch (err: any) {
      toast.error(err.message || "Failed to upload video. Please try again.");
      setUploading(false);
    }
  };

  const handleDeleteVideo = async (id: string) => {
    if (confirm("Are you sure you want to delete this video?")) {
      const success = await deleteVideo(id);
      if (success) {
        toast.success("Video deleted successfully.");
        await fetchInitialData();
        loadManageVideos(currentPage);
      }
    }
  };

  const openEdit = (video: VideoItem) => {
    setEditVideo(video);
    setEditTitle(video.title);
    setEditDescription("");
    setEditGenre(video.genre);
    setEditStatus(video.status);
    setEditVisibility(video.visibility);
    setEditDuration(video.duration);
  };

  const handleSaveEdit = async () => {
    if (!editVideo) return;
    setEditSaving(true);
    try {
      await updateVideo(editVideo.id, {
        title: editTitle,
        genre: editGenre,
        status: editStatus as any,
        visibility: editVisibility as any,
        duration: editDuration,
      });
      toast.success("Video updated successfully.");
      setEditVideo(null);
      loadManageVideos(currentPage);
    } catch (err: any) {
      toast.error(err.message || "Failed to update video.");
    } finally {
      setEditSaving(false);
    }
  };

  // openPreview and closePreview come from useVideoPreview() hook above

  const renderEncodingBadge = (encodingStatus?: string) => {
    switch (encodingStatus) {
      case "PROCESSING":
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800 animate-pulse flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-ping" />
            Encoding...
          </span>
        );
      case "PENDING":
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-zinc-100 text-zinc-600">
            Pending
          </span>
        );
      case "FAILED":
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-100 text-rose-700">
            Failed
          </span>
        );
      case "COMPLETED":
      case "READY":
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
            HLS Ready
          </span>
        );
    }
  };

  // Selected series object for episode dropdown
  const activeSeries = seriesList.find((s) => s.id === selectedSeriesId);

  return (
    <>
    <div className="space-y-6">
      {/* Header Toggle Navigation */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <button
            onClick={() => setActiveTab("Upload New Video")}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "Upload New Video"
                ? "bg-[#e0b343] text-zinc-950 shadow-sm"
                : "bg-[#f3f4f6] hover:bg-zinc-200/80 text-zinc-500"
            }`}
          >
            Upload New Video
          </button>
          <button
            onClick={() => setActiveTab("Manage Videos")}
            className={`px-5 py-2 rounded-xl text-xs font-bold transition-all ${
              activeTab === "Manage Videos"
                ? "bg-[#e0b343] text-zinc-950 shadow-sm"
                : "bg-[#f3f4f6] hover:bg-zinc-200/80 text-zinc-500"
            }`}
          >
            Manage Videos
          </button>
        </div>
      </div>

      {activeTab === "Upload New Video" ? (
        <>
          {!uploading && !completed ? (
            <form onSubmit={(e) => handlePublishSubmit(e, "PUBLISH")} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
              {/* LEFT COLUMN: Details + Files */}
              <div className="lg:col-span-2 space-y-8 bg-white p-6 rounded-3xl border border-zinc-200/50 shadow-sm">
                {/* Section: Video Details */}
                <div className="space-y-6">
                  <h3 className="text-base font-bold text-zinc-950">Video Details</h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Video Title */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-zinc-400">Video Title</label>
                      <input
                        type="text"
                        placeholder="Enter video title..."
                        value={title}
                        onChange={(e) => setTitle(e.target.value)}
                        className="w-full bg-zinc-100/70 border border-transparent rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] focus:bg-white text-sm font-semibold text-zinc-800"
                        required
                      />
                    </div>

                    {/* Publish Date */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-zinc-400">Publish Date</label>
                      <input
                        type="date"
                        value={publishDate}
                        onChange={(e) => setPublishDate(e.target.value)}
                        className="w-full bg-zinc-100/70 border border-transparent rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] focus:bg-white text-sm font-semibold text-zinc-800"
                      />
                    </div>
                  </div>

                  {/* Description */}
                  <div className="flex flex-col gap-2">
                    <label className="text-xs font-bold text-zinc-400">Description</label>
                    <textarea
                      placeholder="Enter description..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={3}
                      className="w-full bg-zinc-100/70 border border-transparent rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] focus:bg-white text-sm font-semibold text-zinc-800 resize-none"
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Category */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-zinc-400">Category</label>
                      <select
                        value={categoryId}
                        onChange={(e) => setCategoryId(e.target.value)}
                        className="w-full bg-zinc-100/70 border border-transparent rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] focus:bg-white text-sm font-semibold text-zinc-700 bg-white"
                        required
                      >
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Genre */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-zinc-400">Genre</label>
                      <input
                        type="text"
                        placeholder="e.g. Drama, Sci-Fi, Thriller"
                        value={genre}
                        onChange={(e) => setGenre(e.target.value)}
                        className="w-full bg-zinc-100/70 border border-transparent rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] focus:bg-white text-sm font-semibold text-zinc-800"
                      />
                    </div>

                    {/* Series Selection (Optional) */}
                    <div className="flex flex-col gap-2">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-bold text-zinc-400">Series (Optional)</label>
                        <button
                          type="button"
                          onClick={() => {
                            setSeriesCategoryId(categoryId || categories[0]?.id || "");
                            setIsSeriesModalOpen(true);
                          }}
                          className="text-[11px] font-bold text-[#e0b343] hover:underline cursor-pointer flex items-center gap-1"
                        >
                          + New Series
                        </button>
                      </div>
                      <select
                        value={selectedSeriesId}
                        onChange={(e) => {
                          setSelectedSeriesId(e.target.value);
                          setSelectedSeasonId("");
                        }}
                        className="w-full bg-zinc-100/70 border border-transparent rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] focus:bg-white text-sm font-semibold text-zinc-700 bg-white"
                      >
                        <option value="">Standalone Video (No Series)</option>
                        {seriesList.map((s) => (
                          <option key={s.id} value={s.id}>
                            {s.title}
                          </option>
                        ))}
                      </select>
                    </div>

                    {/* Season / Episode Selection */}
                    {activeSeries && activeSeries.seasons && activeSeries.seasons.length > 0 && (
                      <div className="flex flex-col gap-2">
                        <label className="text-xs font-bold text-zinc-400">Season / Episode Assignment</label>
                        <select
                          value={selectedSeasonId}
                          onChange={(e) => setSelectedSeasonId(e.target.value)}
                          className="w-full bg-zinc-100/70 border border-transparent rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] focus:bg-white text-sm font-semibold text-zinc-700 bg-white"
                        >
                          <option value="">Select Season</option>
                          {activeSeries.seasons.map((season) => (
                            <option key={season.id} value={season.id}>
                              Season {season.seasonNumber} {season.title ? `- ${season.title}` : ""}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}

                    {/* Language */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-zinc-400">Language</label>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full bg-zinc-100/70 border border-transparent rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] focus:bg-white text-sm font-semibold text-zinc-700 bg-white"
                      >
                        <option value="English">English</option>
                        <option value="Spanish">Spanish</option>
                        <option value="Japanese">Japanese</option>
                        <option value="German">German</option>
                        <option value="French">French</option>
                      </select>
                    </div>

                    {/* Age Restriction */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-zinc-400">Age Restriction</label>
                      <select
                        value={ageRestriction}
                        onChange={(e) => setAgeRestriction(e.target.value)}
                        className="w-full bg-zinc-100/70 border border-transparent rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] focus:bg-white text-sm font-semibold text-zinc-700 bg-white"
                      >
                        <option value="13+">13+</option>
                        <option value="16+">16+</option>
                        <option value="18+">18+</option>
                      </select>
                    </div>

                    {/* Duration */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-zinc-400">Duration (hh:mm)</label>
                      <input
                        type="text"
                        placeholder="e.g. 01:45"
                        value={duration}
                        onChange={(e) => setDuration(e.target.value)}
                        className="w-full bg-zinc-100/70 border border-transparent rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] focus:bg-white text-sm font-semibold text-zinc-800"
                      />
                    </div>

                    {/* Tags */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-zinc-400">Tags (comma separated)</label>
                      <div className="flex flex-wrap gap-1.5 items-center bg-zinc-100/70 border border-transparent rounded-2xl py-2 px-3 w-full min-h-[42px]">
                        {tags.map((tag, idx) => (
                          <span
                            key={idx}
                            className="bg-white text-zinc-500 border border-zinc-200 px-2 py-0.5 rounded-full text-xs font-bold flex items-center gap-1 select-none"
                          >
                            <span>{tag}</span>
                            <span
                              onClick={() => setTags(tags.filter((_, i) => i !== idx))}
                              className="text-zinc-400 cursor-pointer hover:text-zinc-600 font-extrabold"
                            >
                              ×
                            </span>
                          </span>
                        ))}
                        <input
                          type="text"
                          placeholder="Add tag..."
                          onKeyDown={(e) => {
                            if (e.key === "," || e.key === "Enter") {
                              e.preventDefault();
                              const val = (e.target as HTMLInputElement).value.trim();
                              if (val) {
                                setTags([...tags, val]);
                                (e.target as HTMLInputElement).value = "";
                              }
                            }
                          }}
                          className="bg-transparent border-none outline-none text-xs font-semibold flex-1 min-w-[60px] text-zinc-800"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section: Media Files */}
                <div className="space-y-6 pt-6 border-t border-zinc-100">
                  <h3 className="text-base font-bold text-zinc-950">Media Files (Required)</h3>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    {/* Upload Video File */}
                    <div className="border border-dashed border-[#e0b343]/50 bg-[#fcfbf9] rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer relative hover:bg-[#fcfbf9]/60 transition-all group min-h-[140px]">
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleVideoSelect}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <div className="p-3 bg-[rgba(197,168,90,0.06)] rounded-full text-[#c5a85a] transition-transform duration-300 group-hover:scale-110">
                        <FiVideo size={20} />
                      </div>
                      <p className="text-xs font-bold text-zinc-800 mt-3 truncate max-w-full px-2">
                        {videoFile ? videoFile.name : "Upload Main Video"}
                      </p>
                    </div>

                    {/* Upload Thumbnail */}
                    <div className="border border-dashed border-zinc-200 bg-white rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer relative hover:bg-zinc-50/50 transition-all group min-h-[140px]">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleThumbnailSelect}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <div className="p-3 bg-zinc-50 border border-zinc-100 rounded-full text-zinc-400 transition-transform duration-300 group-hover:scale-110">
                        <FiImage size={20} />
                      </div>
                      <p className="text-xs font-bold text-zinc-500 mt-3 truncate max-w-full px-2">
                        {thumbnailFile ? thumbnailFile.name : "Upload Thumbnail Image"}
                      </p>
                    </div>

                    {/* Upload Trailer */}
                    <div className="border border-dashed border-zinc-200 bg-white rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer relative hover:bg-zinc-50/50 transition-all group min-h-[140px]">
                      <input
                        type="file"
                        accept="video/*"
                        onChange={handleTrailerSelect}
                        className="absolute inset-0 opacity-0 cursor-pointer"
                      />
                      <div className="p-3 bg-zinc-50 border border-zinc-100 rounded-full text-zinc-400 transition-transform duration-300 group-hover:scale-110">
                        <FiPlay size={20} />
                      </div>
                      <p className="text-xs font-bold text-zinc-500 mt-3 truncate max-w-full px-2">
                        {trailerFile ? trailerFile.name : "Upload Trailer Video"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* RIGHT COLUMN: Settings + Stats */}
              <div className="space-y-6">
                {/* Card: Publish Settings */}
                <div className="bg-[#fcfbf9] rounded-3xl border border-zinc-200/50 p-6 shadow-sm space-y-6">
                  <h3 className="text-base font-bold text-[#c5a85a]">Publish Settings</h3>

                  <div className="space-y-4">
                    {/* Featured */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-700">Mark as Featured</span>
                      <div
                        onClick={() => setFeatured(!featured)}
                        className={`w-11 h-6 rounded-full flex items-center p-0.5 cursor-pointer transition-colors ${
                          featured ? "bg-[#e0b343] justify-end" : "bg-zinc-200 justify-start"
                        }`}
                      >
                        <div className="w-5 h-5 bg-white rounded-full shadow-md" />
                      </div>
                    </div>

                    {/* Premium */}
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-zinc-700">Premium Content</span>
                      <div
                        onClick={() => setPremium(!premium)}
                        className={`w-11 h-6 rounded-full flex items-center p-0.5 cursor-pointer transition-colors ${
                          premium ? "bg-[#e0b343] justify-end" : "bg-zinc-200 justify-start"
                        }`}
                      >
                        <div className="w-5 h-5 bg-white rounded-full shadow-md" />
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-3 pt-2">
                    <button
                      type="button"
                      onClick={(e) => handlePublishSubmit(e, "DRAFT")}
                      className="flex-1 flex items-center justify-center gap-1.5 bg-zinc-200 hover:bg-zinc-300 text-zinc-800 font-bold px-3 py-2.5 rounded-xl text-xs transition-all cursor-pointer"
                    >
                      <FiFileText size={14} />
                      <span>Save Draft</span>
                    </button>
                    <button
                      type="submit"
                      className="flex-1 flex items-center justify-center gap-1.5 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 font-bold px-3 py-2.5 rounded-xl text-xs transition-all shadow-md shadow-[rgba(197,168,90,0.1)] cursor-pointer"
                    >
                      <FiSend size={14} />
                      <span>Publish Now</span>
                    </button>
                  </div>
                </div>

                {/* Card: Quick Stats */}
                <div className="bg-white rounded-3xl border border-zinc-200/50 p-6 shadow-sm space-y-4">
                  <h3 className="text-base font-bold text-zinc-950">Quick Stats</h3>

                  <div className="space-y-3.5 text-xs font-bold">
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Total Videos</span>
                      <span className="text-[#c5a85a] font-extrabold">{quickStats.totalVideos}</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Encoding Queue</span>
                      <span className="text-[#c5a85a] font-extrabold">{quickStats.encodingQueue} processing</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Avg. Views/Video</span>
                      <span className="text-[#c5a85a] font-extrabold">{quickStats.avgViewsPerVideo.toLocaleString()}</span>
                    </div>
                  </div>
                </div>
              </div>
            </form>
          ) : uploading && !completed ? (
            <div className="max-w-xl mx-auto bg-white rounded-3xl border border-zinc-200/50 p-8 shadow-sm text-center py-16 flex flex-col items-center justify-center">
              <LuLoader size={48} className="text-[#c5a85a] animate-spin mb-6" />
              <h3 className="text-lg font-bold text-zinc-800">Uploading Video Asset...</h3>
              <p className="text-xs font-semibold text-zinc-400 mt-1">
                Transcoding and HLS packaging will begin immediately after upload.
              </p>

              <div className="w-full bg-zinc-100 h-2.5 rounded-full overflow-hidden mt-6 border border-zinc-200/50">
                <div
                  className="bg-[#e0b343] h-full rounded-full transition-all duration-200"
                  style={{ width: `${progress}%` }}
                />
              </div>
              <span className="text-sm font-bold text-zinc-600 mt-2">{progress}%</span>
            </div>
          ) : (
            <div className="max-w-xl mx-auto bg-white rounded-3xl border border-zinc-200/50 p-8 shadow-sm text-center py-16 flex flex-col items-center justify-center">
              <FiCheckCircle size={54} className="text-[#38c186] mb-6 animate-bounce" />
              <h3 className="text-xl font-bold text-zinc-800">Upload Complete!</h3>
              <p className="text-sm font-semibold text-zinc-400 mt-1.5">
                Your video asset has been sent to the backend. Redirecting to Library...
              </p>
            </div>
          )}
        </>
      ) : (
        /* MANAGE VIDEOS TAB CONTENT */
        <div className="bg-white p-6 rounded-3xl border border-zinc-200/50 shadow-sm overflow-hidden space-y-6">
          {/* Controls: Search & Status Filter */}
          <div className="flex flex-col md:flex-row items-center justify-between gap-4 border-b border-zinc-100 pb-4">
            {/* Search Input */}
            <div className="relative flex items-center w-full md:w-80">
              <span className="absolute left-3.5 text-zinc-400">
                <FiSearch size={16} />
              </span>
              <input
                type="text"
                placeholder="Search by video title..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  loadManageVideos(1, e.target.value, statusFilter);
                }}
                className="w-full bg-zinc-100/70 border border-transparent rounded-2xl py-2 pl-10 pr-4 focus:outline-none focus:border-[#e0b343] focus:bg-white text-xs font-semibold text-zinc-800"
              />
            </div>

            {/* Status Filter */}
            <div className="flex items-center gap-2 w-full md:w-auto">
              <span className="text-xs font-bold text-zinc-400 flex items-center gap-1">
                <FiFilter size={14} /> Filter Status:
              </span>
              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value);
                  loadManageVideos(1, searchQuery, e.target.value);
                }}
                className="bg-zinc-100/70 border border-transparent rounded-xl py-1.5 px-3 text-xs font-semibold text-zinc-700 focus:outline-none focus:border-[#e0b343] bg-white"
              >
                <option value="All">All Statuses</option>
                <option value="PUBLISH">Published</option>
                <option value="DRAFT">Draft</option>
                <option value="REVIEW">Review</option>
                <option value="ARCHIVED">Archived</option>
              </select>
            </div>
          </div>

          {loadingVideos ? (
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
            <div className="space-y-6">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[950px]">
                  <thead>
                    <tr className="border-b border-zinc-100 text-zinc-400 text-xs font-bold">
                      <th className="pb-4 font-semibold">Thumbnail</th>
                      <th className="pb-4 font-semibold">Video Title</th>
                      <th className="pb-4 font-semibold">Category / Genre</th>
                      <th className="pb-4 font-semibold">HLS Encoding</th>
                      <th className="pb-4 font-semibold">Views</th>
                      <th className="pb-4 font-semibold">Likes</th>
                      <th className="pb-4 font-semibold">Upload Date</th>
                      <th className="pb-4 font-semibold">Status</th>
                      <th className="pb-4 font-semibold text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-100/50">
                    {videos.map((video) => (
                      <tr key={video.id} className="hover:bg-zinc-50/30 transition-colors group">
                        <td className="py-4 pr-4">
                          <div className="w-14 h-9 rounded-lg bg-zinc-100 overflow-hidden relative border border-zinc-200/60">
                            <img
                              src={video.thumbnail}
                              alt={video.title}
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </td>
                        <td className="py-4 pr-4 text-xs font-bold text-zinc-900">{video.title}</td>
                        <td className="py-4 pr-4 text-xs font-semibold text-zinc-500">{video.genre}</td>
                        <td className="py-4 pr-4">{renderEncodingBadge(video.encodingStatus)}</td>
                        <td className="py-4 pr-4 text-xs font-semibold text-zinc-600">
                          {video.views.toLocaleString()}
                        </td>
                        <td className="py-4 pr-4 text-xs font-semibold text-zinc-600">
                          {video.likes.toLocaleString()}
                        </td>
                        <td className="py-4 pr-4 text-xs font-semibold text-zinc-400">{video.createdAt}</td>
                        <td className="py-4 pr-4">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                              video.status === "Published" || video.status === "PUBLISH"
                                ? "bg-emerald-50 text-emerald-600"
                                : video.status === "Draft" || video.status === "DRAFT"
                                ? "bg-zinc-100 text-zinc-600"
                                : "bg-amber-50 text-amber-600"
                            }`}
                          >
                            {video.status}
                          </span>
                        </td>
                        <td className="py-4 text-right">
                          <div className="flex items-center justify-end gap-1">
                            <button
                              onClick={() => openPreview({
                                id: video.id,
                                title: video.title,
                                genre: video.genre,
                                duration: video.duration,
                                thumbnail: video.thumbnail,
                                trailer: video.trailer,
                                hlsUrl: video.hlsUrl,
                                views: video.views,
                                likes: video.likes,
                                encodingStatus: video.encodingStatus,
                                status: video.status,
                              })}
                              className="p-1.5 text-zinc-400 hover:text-blue-500 rounded-lg hover:bg-blue-50 transition-colors cursor-pointer"
                              title="Preview Video"
                            >
                              <FiEye size={15} />
                            </button>
                            <button
                              onClick={() => openEdit(video)}
                              className="p-1.5 text-zinc-400 hover:text-[#c5a85a] rounded-lg hover:bg-[#fcfbf9] transition-colors cursor-pointer"
                              title="Edit Video"
                            >
                              <FiEdit2 size={15} />
                            </button>
                            <button
                              onClick={() => handleDeleteVideo(video.id)}
                              className="p-1.5 text-zinc-400 hover:text-red-500 rounded-lg hover:bg-zinc-100 transition-colors cursor-pointer"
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

              {/* Pagination Controls */}
              <div className="flex items-center justify-between pt-4 border-t border-zinc-100">
                <span className="text-xs font-semibold text-zinc-500">
                  Page <span className="font-bold text-zinc-800">{currentPage}</span> of{" "}
                  <span className="font-bold text-zinc-800">{totalPages}</span> ({totalCount} total videos)
                </span>
                <div className="flex items-center gap-2">
                  <button
                    disabled={currentPage <= 1}
                    onClick={() => loadManageVideos(currentPage - 1)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-all"
                  >
                    <FiChevronLeft size={14} />
                    <span>Previous</span>
                  </button>
                  <button
                    disabled={currentPage >= totalPages}
                    onClick={() => loadManageVideos(currentPage + 1)}
                    className="flex items-center gap-1 px-3 py-1.5 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-700 hover:bg-zinc-100 disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed transition-all"
                  >
                    <span>Next</span>
                    <FiChevronRight size={14} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      )}
    </div>
    {/* ── Edit Video Modal ──────────────────────────────────── */}
      {editVideo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm" onClick={() => setEditVideo(null)}>
          <div className="bg-white rounded-3xl shadow-2xl p-8 w-full max-w-lg mx-4 space-y-5" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-center justify-between">
              <h2 className="text-base font-bold text-zinc-950">Edit Video</h2>
              <button onClick={() => setEditVideo(null)} className="text-zinc-400 hover:text-zinc-700 cursor-pointer"><FiX size={20} /></button>
            </div>

            <div className="flex gap-3 items-start">
              <div className="w-16 h-10 rounded-xl overflow-hidden border border-zinc-200 flex-shrink-0">
                <img src={editVideo.thumbnail} alt={editVideo.title} className="w-full h-full object-cover" />
              </div>
              <div className="flex flex-col gap-0.5">
                <p className="text-xs font-bold text-zinc-800">{editVideo.title}</p>
                <p className="text-[10px] font-semibold text-zinc-400">{editVideo.createdAt}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-400">Title</label>
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full bg-zinc-100 rounded-2xl py-2 px-4 text-sm font-semibold text-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#e0b343]"
                />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400">Genre</label>
                  <input
                    value={editGenre}
                    onChange={(e) => setEditGenre(e.target.value)}
                    className="w-full bg-zinc-100 rounded-2xl py-2 px-4 text-sm font-semibold text-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#e0b343]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400">Duration</label>
                  <input
                    value={editDuration}
                    onChange={(e) => setEditDuration(e.target.value)}
                    className="w-full bg-zinc-100 rounded-2xl py-2 px-4 text-sm font-semibold text-zinc-800 focus:outline-none focus:ring-2 focus:ring-[#e0b343]"
                    placeholder="e.g. 1:45:00"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) => setEditStatus(e.target.value)}
                    className="w-full bg-zinc-100 rounded-2xl py-2 px-4 text-sm font-semibold text-zinc-700 focus:outline-none focus:ring-2 focus:ring-[#e0b343]"
                  >
                    <option value="PUBLISH">Published</option>
                    <option value="DRAFT">Draft</option>
                    <option value="REVIEW">Review</option>
                    <option value="ARCHIVED">Archived</option>
                  </select>
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400">Visibility</label>
                  <select
                    value={editVisibility}
                    onChange={(e) => setEditVisibility(e.target.value)}
                    className="w-full bg-zinc-100 rounded-2xl py-2 px-4 text-sm font-semibold text-zinc-700 focus:outline-none focus:ring-2 focus:ring-[#e0b343]"
                  >
                    <option value="PREMIUM">Premium</option>
                    <option value="FREE">Free</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="flex gap-3 pt-2">
              <button
                onClick={() => setEditVideo(null)}
                className="flex-1 py-2.5 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-600 hover:bg-zinc-50 transition-all cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={handleSaveEdit}
                disabled={editSaving}
                className="flex-1 py-2.5 rounded-xl bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
              >
                {editSaving ? <LuLoader size={14} className="animate-spin" /> : null}
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ── Create Series Modal ───────────────────────── */}
      {isSeriesModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl relative text-left">
            <button
              onClick={() => setIsSeriesModalOpen(false)}
              className="absolute top-6 right-6 text-zinc-500 hover:text-white transition-colors cursor-pointer"
            >
              <FiX size={18} />
            </button>

            <h3 className="text-base font-bold text-white">Create New Series</h3>

            <form onSubmit={handleCreateSeriesSubmit} className="mt-6 space-y-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-400">Series Title *</label>
                <input
                  type="text"
                  placeholder="e.g. Stranger Nights, Love in Paris"
                  value={seriesTitle}
                  onChange={(e) => setSeriesTitle(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] text-sm font-semibold text-white placeholder-zinc-600"
                  required
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-400">Description</label>
                <textarea
                  placeholder="Short summary of this series..."
                  value={seriesDescription}
                  onChange={(e) => setSeriesDescription(e.target.value)}
                  rows={3}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] text-sm font-semibold text-white placeholder-zinc-600 resize-none"
                />
              </div>

              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-zinc-400">Category *</label>
                <select
                  value={seriesCategoryId}
                  onChange={(e) => setSeriesCategoryId(e.target.value)}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] text-sm font-semibold text-white"
                  required
                >
                  {categories.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400">Thumbnail Image URL</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={seriesThumbnail}
                    onChange={(e) => setSeriesThumbnail(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800/80 rounded-2xl py-2 px-3 text-xs font-semibold text-white placeholder-zinc-600 focus:outline-none focus:border-[#e0b343]"
                  />
                </div>
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-400">Banner Image URL</label>
                  <input
                    type="url"
                    placeholder="https://..."
                    value={seriesBanner}
                    onChange={(e) => setSeriesBanner(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800/80 rounded-2xl py-2 px-3 text-xs font-semibold text-white placeholder-zinc-600 focus:outline-none focus:border-[#e0b343]"
                  />
                </div>
              </div>

              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setIsSeriesModalOpen(false)}
                  className="flex-1 py-2.5 rounded-xl border border-zinc-800 text-xs font-bold text-zinc-400 hover:bg-zinc-900 transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={seriesSubmitting}
                  className="flex-1 py-2.5 rounded-xl bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
                >
                  {seriesSubmitting ? <LuLoader size={14} className="animate-spin" /> : null}
                  Create Series
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ── Video Preview Modal — reusable component ──────────── */}
      <VideoPreviewModal video={previewVideo} onClose={closePreview} />
    </>
  );
}
