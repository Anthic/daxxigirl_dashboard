export interface VideoItem {
  id: string;
  title: string;
  genre: string;
  creator: string;
  views: number;
  likes: number;
  revenue?: number;
  duration: string;
  size: string;
  status: "Published" | "Review" | "Draft" | "Archived";
  visibility: "Premium" | "Free";
  thumbnail: string;
  createdAt: string;
}

export interface VideoLibraryData {
  videos: VideoItem[];
  totalCount: number;
}
