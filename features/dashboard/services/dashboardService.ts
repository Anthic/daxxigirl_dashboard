import { apiClient } from "@/services/apiClient";
import { DashboardData } from "../types";

export const getDashboardData = async (): Promise<DashboardData> => {
  const [overviewRes, activityRes, uploadsRes, trendRes, planRes] = await Promise.all([
    apiClient.get("/dashboard/summary"),
    apiClient.get("/dashboard/activity-feed"),
    apiClient.get("/dashboard/recent-uploads"),
    apiClient.get("/dashboard/revenue-trend"),
    apiClient.get("/dashboard/revenue-by-plan"),
  ]);

  const statsData = overviewRes.data?.data?.stats;
  const totalVideos = statsData?.totalVideos ?? 0;
  const totalUsers = statsData?.totalUsers ?? 0;
  const premiumMembers = statsData?.premiumMembers ?? 0;
  const monthlyRevenue = statsData?.monthlyRevenue ?? 0;
  const storageUsed = statsData?.storageUsed ?? "0 GB";

  const formattedStats = [
    {
      id: "stat-videos",
      title: "Total Videos",
      value: totalVideos.toLocaleString(),
      change: statsData?.videosChange ?? "0%",
      isPositive: true,
      footnote: `+${statsData?.newVideosThisMonth ?? 0} this month`,
      icon: "video" as const,
      color: "yellow" as const,
    },
    {
      id: "stat-users",
      title: "Total Users",
      value: totalUsers.toLocaleString(),
      change: statsData?.usersChange ?? "0%",
      isPositive: true,
      footnote: `${statsData?.newUsersThisMonth ?? 0} new today`,
      icon: "users" as const,
      color: "purple" as const,
    },
    {
      id: "stat-members",
      title: "Premium Members",
      value: premiumMembers.toLocaleString(),
      change: "5.1%",
      isPositive: true,
      footnote: "Active subscribers",
      icon: "premium" as const,
      color: "gold" as const,
    },
    {
      id: "stat-revenue",
      title: "Monthly Revenue",
      value:
        monthlyRevenue >= 1000
          ? `$${(monthlyRevenue / 1000).toFixed(1)}K`
          : `$${monthlyRevenue.toFixed(2)}`,
      change: "18.3%",
      isPositive: true,
      footnote: "MRR growing",
      icon: "revenue" as const,
      color: "green" as const,
    },
    {
      id: "stat-transactions",
      title: "Transactions",
      value: `${premiumMembers}`,
      change: "2.1%",
      isPositive: false,
      footnote: "Active records",
      icon: "transaction" as const,
      color: "red" as const,
    },
    {
      id: "stat-storage",
      title: "Storage Used",
      value: storageUsed,
      change: "78%",
      isPositive: false,
      footnote: "Platform storage",
      icon: "storage" as const,
      color: "orange" as const,
    },
  ];

  const rawUploads = uploadsRes.data?.data ?? [];
  const formattedUploads = rawUploads.map((v: any) => ({
    id: v.id,
    title: v.title,
    genre: v.genre || "General",
    creator: "Admin",
    views: v.viewCount ?? 0,
    status: v.status === "PUBLISH" ? "Published" : v.status,
    thumbnail: v.thumbnail || "https://images.unsplash.com/photo-1536440136628-849c177e76a1?w=150&auto=format&fit=crop&q=60",
  }));

  const revenueTrend = trendRes.data?.data ?? [];
  const revenueByPlan = planRes.data?.data ?? [];
  const activityFeed = activityRes.data?.data ?? [];

  return {
    stats: formattedStats,
    revenueTrend,
    activityFeed,
    revenueByPlan,
    recentUploads: formattedUploads,
  };
};
