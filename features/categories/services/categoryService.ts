import { apiClient, USE_REAL_API, simulateApiCall } from "@/services/apiClient";

export interface Category {
  id: string;
  name: string;
  isFeatured?: boolean;
  featured?: boolean;
  icon?: string;
  emoji?: string;
  _count?: {
    videos: number;
  };
  videoCount?: number;
  slug?: string;
  description?: string;
  color?: string;
  progress?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface CreateCategoryPayload {
  name: string;
  isFeatured?: boolean;
  iconFile?: File | null;
  icon?: string;
}

export interface UpdateCategoryPayload {
  name?: string;
  isFeatured?: boolean;
  iconFile?: File | null;
  icon?: string;
}

let mockCategories: Category[] = [
  {
    id: "cat-1",
    name: "Drama",
    slug: "drama",
    videoCount: 1842,
    description: "Character-driven realistic stories.",
    emoji: "🎭",
    featured: true,
    isFeatured: true,
    color: "from-purple-500 to-indigo-500",
    progress: 75,
  },
  {
    id: "cat-2",
    name: "Sci-Fi",
    slug: "sci-fi",
    videoCount: 934,
    description: "Futuristic science and technology concepts.",
    emoji: "🚀",
    featured: true,
    isFeatured: true,
    color: "from-blue-500 to-cyan-500",
    progress: 50,
  },
  {
    id: "cat-3",
    name: "Documentary",
    slug: "documentary",
    videoCount: 1127,
    description: "Educational and factual records of events.",
    emoji: "🎬",
    featured: false,
    isFeatured: false,
    color: "from-green-500 to-emerald-500",
    progress: 65,
  },
  {
    id: "cat-4",
    name: "Thriller",
    slug: "thriller",
    videoCount: 756,
    description: "High suspense and tension.",
    emoji: "🔪",
    featured: false,
    isFeatured: false,
    color: "from-red-500 to-orange-500",
    progress: 40,
  },
  {
    id: "cat-5",
    name: "Music",
    slug: "music",
    videoCount: 2341,
    description: "Musical performances and audio visual journeys.",
    emoji: "🎵",
    featured: true,
    isFeatured: true,
    color: "from-amber-500 to-yellow-500",
    progress: 90,
  },
];

const normalizeCategory = (item: any): Category => {
  const isFeatured = item.isFeatured ?? item.featured ?? false;
  const videoCount = item._count?.videos ?? item.videoCount ?? 0;
  return {
    ...item,
    featured: isFeatured,
    isFeatured,
    videoCount,
    emoji: item.emoji || "📁",
    color: item.color || "from-amber-500 to-yellow-500",
    progress: item.progress ?? Math.min(100, Math.max(10, videoCount * 5)),
  };
};

export const getCategories = async (search?: string): Promise<Category[]> => {
  if (USE_REAL_API) {
    try {
      const response = await apiClient.get<{ success: boolean; data: any[] }>("/categories", {
        params: search && search.trim() ? { search: search.trim() } : undefined,
      });
      const list = response.data?.data || response.data;
      if (Array.isArray(list)) {
        return list.map(normalizeCategory);
      }
    } catch (error) {
      console.warn("Failed to fetch categories from real API, falling back to mock data:", error);
    }
  }
  let filtered = [...mockCategories];
  if (search && search.trim()) {
    filtered = filtered.filter((c) => c.name.toLowerCase().includes(search.toLowerCase().trim()));
  }
  return simulateApiCall(filtered.map(normalizeCategory), 200);
};

export const getCategoryById = async (id: string): Promise<Category> => {
  if (USE_REAL_API) {
    const response = await apiClient.get<{ success: boolean; data: any }>(`/categories/${id}`);
    const data = response.data?.data || response.data;
    return normalizeCategory(data);
  }
  const item = mockCategories.find((c) => c.id === id);
  if (!item) throw new Error("Category not found");
  return normalizeCategory(item);
};

export const createCategory = async (payload: CreateCategoryPayload | string): Promise<Category> => {
  const dataObj: CreateCategoryPayload = typeof payload === "string" ? { name: payload } : payload;

  if (USE_REAL_API) {
    const formData = new FormData();
    const jsonMeta = {
      name: dataObj.name,
      isFeatured: dataObj.isFeatured ?? false,
      ...(dataObj.icon && !dataObj.iconFile ? { icon: dataObj.icon } : {}),
    };
    formData.append("data", JSON.stringify(jsonMeta));
    if (dataObj.iconFile) {
      formData.append("icon", dataObj.iconFile);
    }

    const response = await apiClient.post<{ success: boolean; data: any }>("/categories", formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return normalizeCategory(response.data?.data || response.data);
  }

  const newCat: Category = {
    id: `cat-${Date.now()}`,
    name: dataObj.name,
    slug: dataObj.name.toLowerCase().replace(/\s+/g, "-"),
    videoCount: 0,
    description: "Global category segment.",
    emoji: "📁",
    featured: dataObj.isFeatured ?? false,
    isFeatured: dataObj.isFeatured ?? false,
    color: "from-zinc-500 to-slate-500",
    progress: 10,
  };
  mockCategories = [newCat, ...mockCategories];
  return simulateApiCall(normalizeCategory(newCat), 200);
};

export const updateCategory = async (id: string, payload: UpdateCategoryPayload): Promise<Category> => {
  if (USE_REAL_API) {
    const formData = new FormData();
    const jsonMeta: any = {};
    if (payload.name !== undefined) jsonMeta.name = payload.name;
    if (payload.isFeatured !== undefined) jsonMeta.isFeatured = payload.isFeatured;
    if (payload.icon && !payload.iconFile) jsonMeta.icon = payload.icon;

    formData.append("data", JSON.stringify(jsonMeta));
    if (payload.iconFile) {
      formData.append("icon", payload.iconFile);
    }

    const response = await apiClient.patch<{ success: boolean; data: any }>(`/categories/${id}`, formData, {
      headers: { "Content-Type": "multipart/form-data" },
    });
    return normalizeCategory(response.data?.data || response.data);
  }

  const index = mockCategories.findIndex((c) => c.id === id);
  if (index !== -1) {
    mockCategories[index] = {
      ...mockCategories[index],
      ...payload,
      isFeatured: payload.isFeatured ?? mockCategories[index].isFeatured,
      featured: payload.isFeatured ?? mockCategories[index].featured,
    };
    return simulateApiCall(normalizeCategory(mockCategories[index]), 200);
  }
  throw new Error("Category not found");
};

export const deleteCategory = async (id: string): Promise<void> => {
  if (USE_REAL_API) {
    await apiClient.delete(`/categories/${id}`);
    return;
  }
  mockCategories = mockCategories.filter((c) => c.id !== id);
  await simulateApiCall(undefined, 200);
};
