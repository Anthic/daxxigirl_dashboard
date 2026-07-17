import { simulateApiCall } from "@/services/apiClient";

export interface MonthlyTrend {
  month: string;
  views: number; // in millions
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

// Data Sources matching mockup screenshots
const mockViewsTrend: MonthlyTrend[] = [
  { month: "Jan", views: 3.0 },
  { month: "Feb", views: 3.3 },
  { month: "Mar", views: 3.6 },
  { month: "Apr", views: 4.0 },
  { month: "May", views: 4.4 },
  { month: "Jun", views: 4.8 },
  { month: "Jul", views: 5.2 },
  { month: "Aug", views: 5.6 },
  { month: "Sep", views: 6.1 },
  { month: "Oct", views: 6.5 },
  { month: "Nov", views: 6.9 },
  { month: "Dec", views: 7.2 },
];

const mockContentReports: ContentReportItem[] = [
  {
    rank: "#1",
    title: "Desert Storm Live",
    views: 321750,
    watchHours: "48,262h",
    retention: 84,
    revenue: 1287,
  },
  {
    rank: "#2",
    title: "The Art of Silence",
    views: 284910,
    watchHours: "40,162h",
    retention: 79,
    revenue: 1139,
  },
  {
    rank: "#3",
    title: "Neon Horizons",
    views: 193420,
    watchHours: "32,988h",
    retention: 78,
    revenue: 774,
  },
  {
    rank: "#4",
    title: "Urban Ballet",
    views: 104380,
    watchHours: "8,198h",
    retention: 71,
    revenue: 418,
  },
  {
    rank: "#5",
    title: "Culinary Journeys",
    views: 147830,
    watchHours: "14,346h",
    retention: 82,
    revenue: 591,
  },
];

const mockSubscriberGrowth: SubscriberGrowthPoint[] = [
  { month: "Jan", subscribers: 1100 },
  { month: "Feb", subscribers: 1300 },
  { month: "Mar", subscribers: 1400 },
  { month: "Apr", subscribers: 1350 },
  { month: "May", subscribers: 1550 },
  { month: "Jun", subscribers: 1700 },
  { month: "Jul", subscribers: 1850 },
  { month: "Aug", subscribers: 1800 },
  { month: "Sep", subscribers: 2050 },
  { month: "Oct", subscribers: 2200 },
  { month: "Nov", subscribers: 2400 },
  { month: "Dec", subscribers: 2800 },
];

const mockRegionStats: RegionStat[] = [
  { region: "United States", percentage: 34 },
  { region: "United Kingdom", percentage: 18 },
  { region: "Germany", percentage: 11 },
  { region: "Japan", percentage: 9 },
  { region: "Canada", percentage: 7 },
  { region: "Others", percentage: 21 },
];

const mockEngagement: EngagementStat = {
  likes: "18.4K",
  comments: "2,840",
  shareRate: "12.4%",
  saves: "4,210",
  rewatches: "31.2%",
  rating: "4.7",
};

export const getMonthlyViewsTrend = async (): Promise<MonthlyTrend[]> => {
  return simulateApiCall(mockViewsTrend, 150);
};

export const getContentReports = async (): Promise<ContentReportItem[]> => {
  return simulateApiCall(mockContentReports, 150);
};

export const getSubscriberGrowth = async (): Promise<SubscriberGrowthPoint[]> => {
  return simulateApiCall(mockSubscriberGrowth, 150);
};

export const getRegionStats = async (): Promise<RegionStat[]> => {
  return simulateApiCall(mockRegionStats, 150);
};

export const getEngagementStats = async (): Promise<EngagementStat> => {
  return simulateApiCall(mockEngagement, 150);
};
