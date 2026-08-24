import { apiClient } from "@/services/apiClient";

export interface MonthlyTrend {
  month: string;
  views: number; // in millions/thousands
}

export interface ContentReportItem {
  rank: string;
  title: string;
  views: number;
  watchHours: string;
  retention: number;
  revenue: number;
}

export interface SubscriberGrowthPoint {
  month: string;
  subscribers: number;
}

export interface RegionStat {
  region: string;
  percentage: number;
}

export interface EngagementStat {
  likes: string;
  comments: string;
  shareRate: string;
  saves: string;
  rewatches: string;
  rating: string;
}

export const getMonthlyViewsTrend = async (): Promise<MonthlyTrend[]> => {
  const res = await apiClient.get<{ statusCode: number; success: boolean; data: MonthlyTrend[] }>(
    "/analytics/views-trend"
  );
  return res.data?.data || [];
};

export const getContentReports = async (): Promise<ContentReportItem[]> => {
  const res = await apiClient.get<{ statusCode: number; success: boolean; data: ContentReportItem[] }>(
    "/analytics/top-content"
  );
  return res.data?.data || [];
};

export const getSubscriberGrowth = async (): Promise<SubscriberGrowthPoint[]> => {
  const res = await apiClient.get<{ statusCode: number; success: boolean; data: SubscriberGrowthPoint[] }>(
    "/analytics/subscribers-growth"
  );
  return res.data?.data || [];
};

export const getRegionStats = async (): Promise<RegionStat[]> => {
  const res = await apiClient.get<{ statusCode: number; success: boolean; data: RegionStat[] }>(
    "/analytics/region-stats"
  );
  return res.data?.data || [];
};

export const getEngagementStats = async (): Promise<EngagementStat> => {
  const res = await apiClient.get<{ statusCode: number; success: boolean; data: EngagementStat }>(
    "/analytics/engagement"
  );
  return (
    res.data?.data || {
      likes: "0",
      comments: "0",
      shareRate: "0%",
      saves: "0",
      rewatches: "0%",
      rating: "5.0",
    }
  );
};

export interface AnalyticsOverview {
  totalViews: number;
  watchHours: string;
  avgSession: string;
  completionRate: string;
}

export const getAnalyticsOverview = async (): Promise<AnalyticsOverview> => {
  try {
    const res = await apiClient.get<{ statusCode: number; success: boolean; data: AnalyticsOverview }>(
      "/videos/analytics/overview"
    );
    if (res.data?.data) {
      return res.data.data;
    }
  } catch (err) {
    console.error("Failed to fetch analytics overview:", err);
  }
  return {
    totalViews: 0,
    watchHours: "0 hours",
    avgSession: "0 min",
    completionRate: "0.0%",
  };
};

