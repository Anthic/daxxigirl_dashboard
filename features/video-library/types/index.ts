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
  status: "Published" | "Review" | "Draft" | "Archived" | "PUBLISH" | "DRAFT" | "REVIEW" | "ARCHIVED";
  visibility: "Premium" | "Free" | "PREMIUM" | "FREE";
  thumbnail: string;
  trailer?: string;       // S3 trailer URL (.mp4)
  hlsUrl?: string;        // S3 HLS master.m3u8 URL
  previewUrl?: string;    // S3 raw mp4 fallback URL
  encodingStatus?: "PENDING" | "PROCESSING" | "READY" | "COMPLETED" | "FAILED";
  createdAt: string;
}

export interface VideoLibraryData {
  videos: VideoItem[];
  totalCount: number;
  page?: number;
  totalPage?: number;
}
