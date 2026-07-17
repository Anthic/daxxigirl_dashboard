export interface StatCardData {
  id: string;
  title: string;
  value: string;
  change: string;
  isPositive: boolean;
  footnote: string;
  icon: "video" | "users" | "premium" | "revenue" | "transaction" | "storage";
  color: "yellow" | "purple" | "gold" | "green" | "red" | "orange";
}

export interface RevenueTrendData {
  month: string;
  revenue: number;
}

export interface ActivityFeedItem {
  id: string;
  type: "user" | "video_upload" | "subscription" | "payment" | "plan_update" | "video_remove";
  title: string;
  detail: string;
  time: string;
}

export interface RevenueByPlanData {
  name: string;
  value: number;
  color: string;
}

export interface RecentUploadItem {
  id: string;
  title: string;
  genre: string;
  creator: string;
  views: number;
  status: "Published" | "Draft" | "Removed";
  thumbnail: string;
}

export interface DashboardData {
  stats: StatCardData[];
  revenueTrend: RevenueTrendData[];
  activityFeed: ActivityFeedItem[];
  revenueByPlan: RevenueByPlanData[];
  recentUploads: RecentUploadItem[];
}
