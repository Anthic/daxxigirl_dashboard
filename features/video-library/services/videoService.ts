import { apiClient, USE_REAL_API, simulateApiCall } from "@/services/apiClient";
import { VideoLibraryData, VideoItem } from "../types";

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
  {
    id: "vid-3",
    title: "Culinary Journeys: Tokyo",
    genre: "Documentary",
    creator: "Aiko Tanaka",
    views: 147830,
    likes: 26609,
    revenue: 591,
    duration: "58m",
    size: "2.4 GB",
    status: "Published",
    visibility: "Free",
    thumbnail: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=300&auto=format&fit=crop&q=60",
    createdAt: "2024-12-12",
  },
  {
    id: "vid-4",
    title: "Midnight Fugue",
    genre: "Thriller",
    creator: "James Okafor",
    views: 82640,
    likes: 14875,
    revenue: 331,
    duration: "1h 55m",
    size: "950 MB",
    status: "Review",
    visibility: "Premium",
    thumbnail: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=300&auto=format&fit=crop&q=60",
    createdAt: "2024-12-10",
  },
  {
    id: "vid-5",
    title: "Desert Storm Live",
    genre: "Music",
    creator: "Sophie Laurent",
    views: 321750,
    likes: 57915,
    revenue: 1287,
    duration: "3h 12m",
    size: "3.2 GB",
    status: "Published",
    visibility: "Premium",
    thumbnail: "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=300&auto=format&fit=crop&q=60",
    createdAt: "2024-12-08",
  },
  {
    id: "vid-6",
    title: "The Last Frontier",
    genre: "Adventure",
    creator: "Noah Williams",
    views: 58920,
    likes: 10605,
    revenue: 236,
    duration: "1h 38m",
    size: "1.8 GB",
    status: "Draft",
    visibility: "Free",
    thumbnail: "https://images.unsplash.com/photo-1454496522488-7a8e488e8606?w=300&auto=format&fit=crop&q=60",
    createdAt: "2024-12-05",
  },
  {
    id: "vid-7",
    title: "Urban Ballet",
    genre: "Dance",
    creator: "Priya Sharma",
    views: 104380,
    likes: 18788,
    revenue: 418,
    duration: "47m",
    size: "720 MB",
    status: "Published",
    visibility: "Free",
    thumbnail: "https://images.unsplash.com/photo-1508700115892-45ecd05ae2ad?w=300&auto=format&fit=crop&q=60",
    createdAt: "2024-12-01",
  },
  {
    id: "vid-8",
    title: "Quantum Minds",
    genre: "Education",
    creator: "Dr. Alan Park",
    views: 67210,
    likes: 12097,
    revenue: 269,
    duration: "2h 24m",
    size: "2.1 GB",
    status: "Archived",
    visibility: "Premium",
    thumbnail: "https://images.unsplash.com/photo-1451187580459-43490279c0fa?w=300&auto=format&fit=crop&q=60",
    createdAt: "2024-11-28",
  },
];

export const getVideos = async (search?: string, status?: string): Promise<VideoLibraryData> => {
  if (USE_REAL_API) {
    const response = await apiClient.get<VideoLibraryData>("/videos", {
      params: { search, status },
    });
    return response.data;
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
  if (USE_REAL_API) {
    await apiClient.delete(`/videos/${id}`);
    return true;
  }

  mockVideos = mockVideos.filter((v) => v.id !== id);
  return simulateApiCall(true);
};

export const createVideo = async (video: Omit<VideoItem, "id" | "views" | "likes" | "createdAt" | "visibility">): Promise<VideoItem> => {
  if (USE_REAL_API) {
    const response = await apiClient.post<VideoItem>("/videos", video);
    return response.data;
  }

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
