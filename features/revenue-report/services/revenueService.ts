import { apiClient } from "@/services/apiClient";

export interface MonthlyRevenueReport {
  month: string;
  revenue: number; // in USD
  subscribers: number; // active counts
}

export interface RevenueKPIs {
  mrr: string;
  arr: string;
  arpu: string;
  churnRate: string;
  newMrr: string;
  paymentDistribution: { plan: string; percentage: number }[];
}

export const getRevenueReports = async (): Promise<MonthlyRevenueReport[]> => {
  try {
    const res = await apiClient.get<{ statusCode: number; success: boolean; data: MonthlyRevenueReport[] }>(
      "/dashboard/revenue-trend"
    );
    if (res.data?.data && Array.isArray(res.data.data)) {
      return res.data.data;
    }
  } catch (err) {
    console.error("Failed to fetch revenue trend:", err);
  }
  return [];
};

export const getRevenueKPIs = async (): Promise<RevenueKPIs> => {
  try {
    const res = await apiClient.get<{ statusCode: number; success: boolean; data: RevenueKPIs }>(
      "/subscriptions/revenue-reports"
    );
    if (res.data?.data) {
      return res.data.data;
    }
  } catch (err) {
    console.error("Failed to fetch revenue reports:", err);
  }

  return {
    mrr: "$0",
    arr: "$0",
    arpu: "$0.00",
    churnRate: "0.0%",
    newMrr: "$0",
    paymentDistribution: [],
  };
};

export interface AudienceAnalytics {
  audienceBreakdown: { channel: string; percentage: number }[];
  totalUsers: number;
}

export const getAudienceAnalytics = async (): Promise<AudienceAnalytics> => {
  try {
    const res = await apiClient.get<{ statusCode: number; success: boolean; data: AudienceAnalytics }>(
      "/subscriptions/analytics/audience"
    );
    if (res.data?.data) {
      return res.data.data;
    }
  } catch (err) {
    console.error("Failed to fetch audience analytics:", err);
  }

  return {
    audienceBreakdown: [
      { channel: "EMAIL", percentage: 55 },
      { channel: "GOOGLE", percentage: 35 },
      { channel: "FACEBOOK", percentage: 10 },
    ],
    totalUsers: 0,
  };
};

