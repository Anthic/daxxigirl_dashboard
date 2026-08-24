import { apiClient } from "@/services/apiClient";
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

export const getAdminQuickStats = async (): Promise<AdminQuickStats> => {
  try {
    const response = await apiClient.get<{ success: boolean; data: AdminQuickStats }>("/videos/admin-stats");
    if (response.data?.data) {
      return response.data.data;
    }
  } catch (e) {
    console.warn("Failed to fetch admin stats:", e);
  }
  return {
    totalVideos: 0,
    encodingQueue: 0,
    avgViewsPerVideo: 0,
  };
};

export const getCategories = async (): Promise<CategoryOption[]> => {
  try {
    const response = await apiClient.get<{ success: boolean; data: CategoryOption[] }>("/categories");
    if (response.data?.data) {
      return response.data.data;
    }
  } catch (e) {
    console.warn("Failed to fetch categories:", e);
  }
  return [];
};

export const getSeriesList = async (): Promise<SeriesOption[]> => {
  try {
    const response = await apiClient.get<{ success: boolean; data: any }>("/series");
    const resData = response.data?.data;
    if (Array.isArray(resData)) {
      return resData;
    }
    if (resData && Array.isArray(resData.data)) {
      return resData.data;
    }
  } catch (e) {
    console.warn("Failed to fetch series list:", e);
  }
  return [];
};

export interface CreateSeriesPayload {
  title: string;
  description: string;
  thumbnail: string;
  bannerUrl: string;
  categoryId: string;
}

export const createSeries = async (payload: CreateSeriesPayload): Promise<SeriesOption> => {
  const response = await apiClient.post<{ success: boolean; data: SeriesOption }>("/series", payload);
  return response.data?.data;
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
  const response = await apiClient.get<any>("/videos", {
    params: {
      searchTerm: search || undefined,
      status: status === "All" ? undefined : status,
      page,
      limit,
    },
  });

  const rawList = response.data?.data || [];
  const mapped: VideoItem[] = rawList.map((item: any) => {
    let formattedStatus = "Published";
    if (item.status === "PUBLISH" || item.status === "Published") formattedStatus = "Published";
    else if (item.status === "DRAFT" || item.status === "Draft") formattedStatus = "Draft";
    else if (item.status === "REVIEW" || item.status === "Review") formattedStatus = "Review";
    else if (item.status === "ARCHIVED" || item.status === "Archived") formattedStatus = "Archived";

    let formattedVis = "Premium";
    if (item.visibility === "FREE" || item.visibility === "Free") formattedVis = "Free";
    else formattedVis = "Premium";

    return {
      id: item.id,
      title: item.title,
      genre: item.genre || item.category?.name || "General",
      creator: item.creator?.name || "Dexxigirl",
      views: item.viewCount || 0,
      likes: item._count?.likes || item.likes?.length || 0,
      revenue: item.revenue || 0,
      duration: item.duration || "10:00",
      size: "450 MB",
      status: formattedStatus as VideoItem["status"],
      visibility: formattedVis as VideoItem["visibility"],
      thumbnail: item.thumbnail || "/images/placeholder.jpg",
      trailer: item.trailer || undefined,
      hlsUrl: item.hlsUrl || undefined,
      previewUrl: item.previewUrl || undefined,
      encodingStatus: item.encodingStatus || "COMPLETED",
      createdAt: item.createdAt ? new Date(item.createdAt).toISOString().split("T")[0] : "",
    };
  });

  return {
    videos: mapped,
    totalCount: response.data.meta?.total ?? mapped.length,
    page: response.data.meta?.page ?? page,
    totalPage: response.data.meta?.totalPage ?? 1,
  };
};

export const createVideo = async (
  payload: any
): Promise<any> => {
  if (payload instanceof FormData) {
    return uploadRealVideo(payload);
  }
  const response = await apiClient.post("/videos", payload);
  return response.data;
};

export const deleteVideo = async (id: string): Promise<boolean> => {
  await apiClient.delete(`/videos/${id}`);
  return true;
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
  const backendPayload: any = { ...updates };
  if (updates.status) {
    if (updates.status === "Published") backendPayload.status = "PUBLISH";
    else backendPayload.status = updates.status.toUpperCase();
  }
  if (updates.visibility) {
    backendPayload.visibility = updates.visibility.toUpperCase();
  }

  const response = await apiClient.patch(`/videos/${id}`, backendPayload, {
    headers: { "Content-Type": "application/json" },
  });
  return response.data;
};

export const exportVideosToCSV = (videos: VideoItem[]): void => {
  if (!videos || videos.length === 0) return;

  const headers = ["ID", "Title", "Category", "Creator", "Views", "Likes", "Revenue ($)", "Duration", "Status", "Visibility", "Created Date"];
  const rows = videos.map((v) => [
    `"${v.id}"`,
    `"${(v.title || "").replace(/"/g, '""')}"`,
    `"${(v.genre || "").replace(/"/g, '""')}"`,
    `"${(v.creator || "").replace(/"/g, '""')}"`,
    v.views,
    v.likes,
    v.revenue,
    `"${v.duration}"`,
    `"${v.status}"`,
    `"${v.visibility}"`,
    `"${v.createdAt}"`,
  ]);

  const csvContent = "\uFEFF" + [headers.join(","), ...rows.map((e) => e.join(","))].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", `dexxigirl_videos_${new Date().toISOString().split("T")[0]}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
};
