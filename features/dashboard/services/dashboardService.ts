import { apiClient, USE_REAL_API, simulateApiCall } from "@/services/apiClient";
import { DashboardData } from "../types";

const mockDashboardData: DashboardData = {
  stats: [
    {
      id: "stat-videos",
      title: "Total Videos",
      value: "14,820",
      change: "12.4%",
      isPositive: true,
      footnote: "+248 this month",
      icon: "video",
      color: "yellow",
    },
    {
      id: "stat-users",
      title: "Total Users",
      value: "31,360",
      change: "8.7%",
      isPositive: true,
      footnote: "890 new today",
      icon: "users",
      color: "purple",
    },
    {
      id: "stat-members",
      title: "Premium Members",
      value: "12,620",
      change: "5.1%",
      isPositive: true,
      footnote: "96.2% renewal rate",
      icon: "premium",
      color: "gold",
    },
    {
      id: "stat-revenue",
      title: "Monthly Revenue",
      value: "$94.6K",
      change: "18.3%",
      isPositive: true,
      footnote: "MRR growing",
      icon: "revenue",
      color: "green",
    },
    {
      id: "stat-transactions",
      title: "Transactions",
      value: "4,892",
      change: "2.1%",
      isPositive: false,
      footnote: "17 failed",
      icon: "transaction",
      color: "red",
    },
    {
      id: "stat-storage",
      title: "Storage Used",
      value: "1.72 TB",
      change: "78%",
      isPositive: false,
      footnote: "430 GB remaining",
      icon: "storage",
      color: "orange",
    },
  ],
  revenueTrend: [
    { month: "Jan", revenue: 40000 },
    { month: "Feb", revenue: 48000 },
    { month: "Mar", revenue: 45000 },
    { month: "Apr", revenue: 52000 },
    { month: "May", revenue: 50000 },
    { month: "Jun", revenue: 53000 },
    { month: "Jul", revenue: 55000 },
    { month: "Aug", revenue: 52000 },
    { month: "Sep", revenue: 60000 },
    { month: "Oct", revenue: 63000 },
    { month: "Nov", revenue: 70000 },
    { month: "Dec", revenue: 85000 },
  ],
  activityFeed: [
    {
      id: "act-1",
      type: "user",
      title: "New user registered",
      detail: "Sophie Belmont",
      time: "2 min ago",
    },
    {
      id: "act-2",
      type: "video_upload",
      title: "Video uploaded",
      detail: '"Neon Horizons 2" — Marcus Chen',
      time: "18 min ago",
    },
    {
      id: "act-3",
      type: "subscription",
      title: "Subscription purchased",
      detail: "Enterprise Annual — $999",
      time: "34 min ago",
    },
    {
      id: "act-4",
      type: "payment",
      title: "Payment received",
      detail: "TXN-84920 — $399.00",
      time: "1 hr ago",
    },
    {
      id: "act-5",
      type: "plan_update",
      title: "Plan updated",
      detail: "Standard pricing adjusted",
      time: "3 hrs ago",
    },
    {
      id: "act-6",
      type: "video_remove",
      title: "Video removed",
      detail: '"Old Archive S1E4" deleted',
      time: "5 hrs ago",
    },
  ],
  revenueByPlan: [
    { name: "Basic", value: 28, color: "#2A2D34" },
    { name: "Standard", value: 34, color: "#C5A85A" },
    { name: "Premium", value: 38, color: "#F7F5F0" },
  ],
  recentUploads: [
    {
      id: "upl-1",
      title: "The Art of Silence",
      genre: "Drama",
      creator: "Elena Vasquez",
      views: 284910,
      status: "Published",
      thumbnail: "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=150&auto=format&fit=crop&q=60",
    },
    {
      id: "upl-2",
      title: "Neon Horizons",
      genre: "Sci-Fi",
      creator: "Marcus Chen",
      views: 193420,
      status: "Published",
      thumbnail: "https://images.unsplash.com/photo-1478760329108-5c3ed9d495a0?w=150&auto=format&fit=crop&q=60",
    },
    {
      id: "upl-3",
      title: "Culinary Journeys: Tokyo",
      genre: "Documentary",
      creator: "Aiko Tanaka",
      views: 147830,
      status: "Published",
      thumbnail: "https://images.unsplash.com/photo-1504674900247-0877df9cc836?w=150&auto=format&fit=crop&q=60",
    },
    {
      id: "upl-4",
      title: "Midnight Fugue",
      genre: "Thriller",
      creator: "David Finch",
      views: 124190,
      status: "Published",
      thumbnail: "https://images.unsplash.com/photo-1509198397868-475647b2a1e5?w=150&auto=format&fit=crop&q=60",
    },
  ],
};

export const getDashboardData = async (): Promise<DashboardData> => {
  if (USE_REAL_API) {
    try {
      const response = await apiClient.get<DashboardData>("/dashboard/summary");
      return response.data;
    } catch {
      return simulateApiCall(mockDashboardData, 800);
    }
  }
  return simulateApiCall(mockDashboardData, 800);
};
