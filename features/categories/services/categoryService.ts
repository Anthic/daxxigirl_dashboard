import { simulateApiCall } from "@/services/apiClient";

export interface Category {
  id: string;
  name: string;
  slug: string;
  videoCount: number;
  description: string;
  emoji: string;
  featured: boolean;
  color: string;
  progress: number; // percentage filled (0-100)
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
    color: "from-amber-500 to-yellow-500",
    progress: 90,
  },
  {
    id: "cat-6",
    name: "Adventure",
    slug: "adventure",
    videoCount: 618,
    description: "Exploration, outdoor sports, and journeys.",
    emoji: "🏔️",
    featured: false,
    color: "from-teal-500 to-cyan-500",
    progress: 30,
  },
  {
    id: "cat-7",
    name: "Education",
    slug: "education",
    videoCount: 1489,
    description: "Learning resources, tutorials, and insights.",
    emoji: "📚",
    featured: false,
    color: "from-lime-500 to-green-500",
    progress: 80,
  },
  {
    id: "cat-8",
    name: "Dance",
    slug: "dance",
    videoCount: 423,
    description: "Choreography, performance arts, and rhythm.",
    emoji: "💃",
    featured: false,
    color: "from-pink-500 to-rose-500",
    progress: 20,
  },
];

export const getCategories = async (search?: string): Promise<Category[]> => {
  let filtered = [...mockCategories];
  if (search) {
    filtered = filtered.filter((c) => c.name.toLowerCase().includes(search.toLowerCase()));
  }
  return simulateApiCall(filtered, 200);
};

export const createCategory = async (name: string): Promise<Category> => {
  const newCat: Category = {
    id: `cat-${Date.now()}`,
    name,
    slug: name.toLowerCase().replace(/\s+/g, "-"),
    videoCount: 0,
    description: "Global category segment.",
    emoji: "📁",
    featured: false,
    color: "from-zinc-500 to-slate-500",
    progress: 10,
  };
  mockCategories = [newCat, ...mockCategories];
  return simulateApiCall(newCat, 200);
};
