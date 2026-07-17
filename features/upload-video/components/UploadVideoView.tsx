"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { createVideo, getVideos, deleteVideo } from "../../video-library/services/videoService";
import { VideoItem } from "../../video-library/types";
import { LuLoader } from "react-icons/lu";
import { FiVideo, FiImage, FiPlay, FiFileText, FiSend, FiCheckCircle, FiEdit2, FiTrash2 } from "react-icons/fi";

export default function UploadVideoView() {
  const router = useRouter();
  
  // Tab states
  const [activeTab, setActiveTab] = useState<"Upload New Video" | "Manage Videos">("Upload New Video");

  // Video management list state
  const [videos, setVideos] = useState<VideoItem[]>([]);
  const [loadingVideos, setLoadingVideos] = useState(false);

  // Form states
  const [title, setTitle] = useState("");
  const [publishDate, setPublishDate] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("");
  const [genre, setGenre] = useState("");
  const [language, setLanguage] = useState("");
  const [ageRestriction, setAgeRestriction] = useState("");
  const [visibility, setVisibility] = useState("");
  const [tags, setTags] = useState(["drama", "drama"]);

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

  // Fetch videos for the Manage Videos tab
  const loadManageVideos = async () => {
    setLoadingVideos(true);
    try {
      const data = await getVideos();
      setVideos(data.videos);
    } catch (e) {
      console.error(e);
    } finally {
      setLoadingVideos(false);
    }
  };

  useEffect(() => {
    if (activeTab === "Manage Videos") {
      loadManageVideos();
    }
  }, [activeTab]);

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

  const handlePublishSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!videoFile && title.length === 0) {
      alert("Please select a video file or enter a title.");
      return;
    }

    setUploading(true);
    setProgress(0);

    // Progress simulation
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          clearInterval(interval);
          finishUpload();
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  const finishUpload = async () => {
    try {
      await createVideo({
        title: title || "New Video",
        creator: "Super Admin",
        genre: genre || "Drama",
        status: "Published",
        duration: "12:00",
        size: "450 MB",
        thumbnail: "https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?w=300&auto=format&fit=crop&q=60",
      });
      setCompleted(true);
      setTimeout(() => {
        setCompleted(false);
        setUploading(false);
        setActiveTab("Manage Videos");
      }, 1000);
    } catch (e) {
      console.error(e);
      setUploading(false);
    }
  };

  const handleDeleteVideo = async (id: string) => {
    if (confirm("Are you sure you want to delete this video?")) {
      const success = await deleteVideo(id);
      if (success) {
        loadManageVideos();
      }
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Toggle Navigation */}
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

      {activeTab === "Upload New Video" ? (
        <>
          {!uploading && !completed ? (
            <form onSubmit={handlePublishSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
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
                        value={category}
                        onChange={(e) => setCategory(e.target.value)}
                        className="w-full bg-zinc-100/70 border border-transparent rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] focus:bg-white text-sm font-semibold text-zinc-500 bg-white"
                      >
                        <option value="">Select Category</option>
                        <option value="Drama">Drama</option>
                        <option value="Sci-Fi">Sci-Fi</option>
                        <option value="Documentary">Documentary</option>
                      </select>
                    </div>

                    {/* Genre */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-zinc-400">Genre</label>
                      <select
                        value={genre}
                        onChange={(e) => setGenre(e.target.value)}
                        className="w-full bg-zinc-100/70 border border-transparent rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] focus:bg-white text-sm font-semibold text-zinc-500 bg-white"
                      >
                        <option value="">Select Genre</option>
                        <option value="Drama">Drama</option>
                        <option value="Sci-Fi">Sci-Fi</option>
                        <option value="Documentary">Documentary</option>
                      </select>
                    </div>

                    {/* Language */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-zinc-400">Language</label>
                      <select
                        value={language}
                        onChange={(e) => setLanguage(e.target.value)}
                        className="w-full bg-zinc-100/70 border border-transparent rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] focus:bg-white text-sm font-semibold text-zinc-500 bg-white"
                      >
                        <option value="">Select Language</option>
                        <option value="English">English</option>
                        <option value="Spanish">Spanish</option>
                        <option value="Japanese">Japanese</option>
                      </select>
                    </div>

                    {/* Age Restriction */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-zinc-400">Age Restriction</label>
                      <select
                        value={ageRestriction}
                        onChange={(e) => setAgeRestriction(e.target.value)}
                        className="w-full bg-zinc-100/70 border border-transparent rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] focus:bg-white text-sm font-semibold text-zinc-500 bg-white"
                      >
                        <option value="">Select Restriction</option>
                        <option value="13+">13+</option>
                        <option value="16+">16+</option>
                        <option value="18+">18+</option>
                      </select>
                    </div>

                    {/* Visibility */}
                    <div className="flex flex-col gap-2">
                      <label className="text-xs font-bold text-zinc-400">Visibility</label>
                      <select
                        value={visibility}
                        onChange={(e) => setVisibility(e.target.value)}
                        className="w-full bg-zinc-100/70 border border-transparent rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] focus:bg-white text-sm font-semibold text-zinc-500 bg-white"
                      >
                        <option value="">Select Visibility</option>
                        <option value="Public">Public</option>
                        <option value="Private">Private</option>
                      </select>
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
                  <h3 className="text-base font-bold text-zinc-950">Media Files</h3>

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
                        {videoFile ? videoFile.name : "Upload Video File"}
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
                        {thumbnailFile ? thumbnailFile.name : "Upload Thumbnail"}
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
                        {trailerFile ? trailerFile.name : "Upload Trailer"}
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
                      type="submit"
                      className="flex-1 flex items-center justify-center gap-1.5 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 font-bold px-3 py-2.5 rounded-xl text-xs transition-all shadow-md shadow-[rgba(197,168,90,0.1)]"
                    >
                      <FiFileText size={14} />
                      <span>Save as Draft</span>
                    </button>
                    <button
                      type="submit"
                      className="flex-1 flex items-center justify-center gap-1.5 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 font-bold px-3 py-2.5 rounded-xl text-xs transition-all shadow-md shadow-[rgba(197,168,90,0.1)]"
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
                      <span className="text-zinc-400">Avg. Upload Time</span>
                      <span className="text-[#c5a85a]">4.2 min</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Avg. Views/Day</span>
                      <span className="text-[#c5a85a]">12,400</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Encoding Queue</span>
                      <span className="text-[#c5a85a]">3 videos</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-zinc-400">Storage Left</span>
                      <span className="text-[#c5a85a]">430 GB</span>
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
                Please keep this window open. Do not refresh.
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
                Your details have been successfully published. Redirecting to Library...
              </p>
            </div>
          )}
        </>
      ) : (
        /* MANAGE VIDEOS TAB CONTENT */
        <div className="bg-white p-6 rounded-3xl border border-zinc-200/50 shadow-sm overflow-hidden">
          {loadingVideos ? (
            <div className="space-y-4 animate-pulse">
              {[...Array(6)].map((_, i) => (
                <div key={i} className="h-16 bg-zinc-50 rounded-2xl border border-zinc-200/50" />
              ))}
            </div>
          ) : videos.length === 0 ? (
            <div className="py-16 text-center">
              <p className="text-sm font-bold text-zinc-400">No videos found.</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[950px]">
                <thead>
                  <tr className="border-b border-zinc-100 text-zinc-400 text-xs font-bold">
                    <th className="pb-4 font-semibold">Thumbnail</th>
                    <th className="pb-4 font-semibold">Video Name</th>
                    <th className="pb-4 font-semibold">Category</th>
                    <th className="pb-4 font-semibold">Views</th>
                    <th className="pb-4 font-semibold">Likes</th>
                    <th className="pb-4 font-semibold">Revenue</th>
                    <th className="pb-4 font-semibold">Upload Date</th>
                    <th className="pb-4 font-semibold">Status</th>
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

                      {/* Video Name */}
                      <td className="py-3.5 whitespace-nowrap text-sm font-bold text-zinc-900 pr-4">
                        {video.title}
                      </td>

                      {/* Category */}
                      <td className="py-3.5 whitespace-nowrap text-xs font-semibold text-zinc-400 pr-4">
                        {video.genre}
                      </td>

                      {/* Views */}
                      <td className="py-3.5 whitespace-nowrap text-sm font-bold text-[#c5a85a] pr-4">
                        {video.views.toLocaleString()}
                      </td>

                      {/* Likes */}
                      <td className="py-3.5 whitespace-nowrap text-xs font-semibold text-zinc-500 pr-4">
                        {video.likes.toLocaleString()}
                      </td>

                      {/* Revenue */}
                      <td className="py-3.5 whitespace-nowrap text-sm font-bold text-[#38c186] pr-4">
                        ${(video.revenue || 0).toLocaleString()}
                      </td>

                      {/* Upload Date */}
                      <td className="py-3.5 whitespace-nowrap text-xs font-semibold text-zinc-400 pr-4">
                        {video.createdAt}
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

                      {/* Actions */}
                      <td className="py-3.5 whitespace-nowrap text-right">
                        <div className="flex items-center justify-end gap-2.5">
                          <button
                            onClick={() => alert(`Editing ${video.title}...`)}
                            className="p-1.5 text-zinc-400 hover:text-[#c5a85a] hover:bg-zinc-50 rounded-lg transition-all"
                            title="Edit"
                          >
                            <FiEdit2 size={14} />
                          </button>
                          <button
                            onClick={() => handleDeleteVideo(video.id)}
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
        </div>
      )}
    </div>
  );
}
