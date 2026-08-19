import { apiClient, USE_REAL_API, simulateApiCall } from "@/services/apiClient";
import { VideoLibraryData, VideoItem } from "../types";

export interface AdminQuickStats {
  avgViewsPerVideo: number;
  encodingQueue: number;
  totalVideos: number;
}

export interface CategoryOption {
  id: string;
  name: string;
  icon?: string;
  isFeatured?: boolean;
}

export interface SeriesOption {
  id: string;
  title: string;
  description?: string;
  thumbnail?: string;
  bannerUrl?: string;
  categoryId?: string;
  seasons?: Array<{
    id: string;
    seasonNumber: number;
    title?: string;
  }>;
}

let mockVideos: VideoItem[] = [
  {
    id: "vid-1",
    title: "The Art of Silence",
    genre: "Drama",
    creator: "Elena Vasquez",
    views: 284910,
    likes: 51283,
    revenue: 1140,
    duration: "1h 42m",
    size: "1.2 GB",
    status: "Published",
    visibility: "Premium",
    thumbnail: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=300&auto=format&fit=crop&q=60",
    createdAt: "2024-12-18",
  },
  {
    id: "vid-2",
    title: "Neon Horizons",
    genre: "Sci-Fi",
    creator: "Marcus Chen",
    views: 193420,
    likes: 34815,
    revenue: 774,
    duration: "2h 08m",
    size: "680 MB",
    status: "Published",
    visibility: "Premium",
    thumbnail: "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=300&auto=format&fit=crop&q=60",
    createdAt: "2024-12-15",
  },
];

export const getAdminQuickStats = async (): Promise<AdminQuickStats> => {
  try {
    const response = await apiClient.get<{ success: boolean; data: AdminQuickStats }>("/videos/admin-stats");
    if (response.data?.data) {
      return response.data.data;
    }
  } catch (e) {
    console.warn("Failed to fetch admin stats, using fallback.");
  }
  return {
    totalVideos: mockVideos.length,
    encodingQueue: 1,
    avgViewsPerVideo: 142000,
  };
};

export const getCategories = async (): Promise<CategoryOption[]> => {
  try {
    const response = await apiClient.get<{ success: boolean; data: CategoryOption[] }>("/categories");
    if (response.data?.data) {
      return response.data.data;
    }
  } catch (e) {
    console.warn("Failed to fetch categories.");
  }
  return [
    { id: "cat-1", name: "Drama" },
    { id: "cat-2", name: "Sci-Fi" },
    { id: "cat-3", name: "Documentary" },
    { id: "cat-4", name: "Thriller" },
    { id: "cat-5", name: "Action" },
  ];
};

export const getSeriesList = async (): Promise<SeriesOption[]> => {
  try {
    const response = await apiClient.get<{ success: boolean; data: SeriesOption[] }>("/series");
    if (response.data?.data) {
      return response.data.data;
    }
  } catch (e) {
    console.warn("Failed to fetch series list.");
  }
  return [];
};

export const uploadRealVideo = async (
  formData: FormData,
  onProgress?: (progressPercentage: number) => void
): Promise<any> => {
  const response = await apiClient.post("/videos", formData, {
    headers: {
      "Content-Type": "multipart/form-data",
    },
    onUploadProgress: (progressEvent) => {
      if (progressEvent.total) {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        );
        if (onProgress) onProgress(percentCompleted);
      }
    },
  });
  return response.data;
};

export const getVideos = async (
  search?: string,
  status?: string,
  page = 1,
  limit = 10
): Promise<VideoLibraryData> => {
  if (USE_REAL_API) {
    try {
      const response = await apiClient.get<any>("/videos", {
        params: {
          searchTerm: search || undefined,
          status: status === "All" ? undefined : status,
          page,
          limit,
        },
      });
      if (response.data?.data) {
        const mapped = response.data.data.map((item: any) => ({
          id: item.id,
          title: item.title,
          genre: item.genre || item.category?.name || "General",
          creator: item.creator?.name || "Admin",
          views: item.viewCount || 0,
          likes: item.likes?.length || 0,
          revenue: item.revenue || 0,
          duration: item.duration || "10:00",
          size: "450 MB",
          status: item.status || "Published",
          visibility: item.visibility || "Premium",
          thumbnail: item.thumbnail || "/images/placeholder.jpg",
          trailer: item.trailer || undefined,          // S3 trailer .mp4
          hlsUrl: item.hlsUrl || undefined,            // S3 HLS master.m3u8
          previewUrl: item.previewUrl || undefined,    // S3 raw mp4 fallback
          encodingStatus: item.encodingStatus || "COMPLETED",
          createdAt: new Date(item.createdAt).toISOString().split("T")[0],
        }));
        return {
          videos: mapped,
          totalCount: response.data.meta?.total || mapped.length,
          page: response.data.meta?.page || page,
          totalPage: response.data.meta?.totalPage || 1,
        };
      }
    } catch (e) {
      console.warn("Failed to fetch real videos, using mock data.");
    }
  }

  let filtered = [...mockVideos];
  if (search) {
    filtered = filtered.filter(
      (v) =>
        v.title.toLowerCase().includes(search.toLowerCase()) ||
        v.creator.toLowerCase().includes(search.toLowerCase()) ||
        v.genre.toLowerCase().includes(search.toLowerCase())
    );
  }
  if (status && status !== "All") {
    filtered = filtered.filter((v) => v.status === status);
  }

  return simulateApiCall({
    videos: filtered,
    totalCount: filtered.length,
  });
};

export const deleteVideo = async (id: string): Promise<boolean> => {
  try {
    await apiClient.delete(`/videos/${id}`);
    return true;
  } catch (e) {
    mockVideos = mockVideos.filter((v) => v.id !== id);
    return simulateApiCall(true);
  }
};

export const createVideo = async (
  video: Omit<VideoItem, "id" | "views" | "likes" | "createdAt" | "visibility">
): Promise<VideoItem> => {
  const newVideo: VideoItem = {
    ...video,
    id: `vid-${Date.now()}`,
    views: 0,
    likes: 0,
    revenue: 0,
    visibility: "Premium",
    createdAt: new Date().toISOString().split("T")[0],
  };

  mockVideos = [newVideo, ...mockVideos];
  return simulateApiCall(newVideo);
};

export const updateVideo = async (
  id: string,
  updates: Partial<Pick<VideoItem, "title" | "genre" | "status" | "visibility" | "duration">> & {
    description?: string;
    categoryId?: string;
    isFeatured?: boolean;
    tag?: string[];
    ageRestriction?: string;
    language?: string;
  }
): Promise<any> => {
  const response = await apiClient.patch(`/videos/${id}`, updates, {
    headers: { "Content-Type": "application/json" },
  });
  return response.data;
};
