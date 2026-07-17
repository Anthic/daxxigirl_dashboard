"use client";

import { useEffect, useState } from "react";
import { getDashboardData } from "../services/dashboardService";
import { DashboardData } from "../types";
import StatsGrid from "./StatsGrid";
import RevenueTrendChart from "./RevenueTrendChart";
import ActivityFeed from "./ActivityFeed";
import RevenuePlanChart from "./RevenuePlanChart";
import RecentUploads from "./RecentUploads";

export default function DashboardView() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const dashboardData = await getDashboardData();
        setData(dashboardData);
      } catch (error) {
        console.error("Failed to load dashboard data", error);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  if (loading || !data) {
    return (
      <div className="space-y-6 animate-pulse">
        {/* KPI Skeleton Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-6">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl p-6 border border-zinc-200/50 h-32" />
          ))}
        </div>

        {/* Charts Skeleton Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-zinc-200/50 h-[400px]" />
          <div className="lg:col-span-1 bg-white rounded-2xl p-6 border border-zinc-200/50 h-[400px]" />
        </div>

        {/* Bottom Skeleton Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-1 bg-white rounded-2xl p-6 border border-zinc-200/50 h-[420px]" />
          <div className="lg:col-span-2 bg-white rounded-2xl p-6 border border-zinc-200/50 h-[420px]" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 6 Metric Cards Grid */}
      <StatsGrid stats={data.stats} />

      {/* Charts & Feed Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RevenueTrendChart data={data.revenueTrend} />
        </div>
        <div className="lg:col-span-1">
          <ActivityFeed activities={data.activityFeed} />
        </div>
      </div>

      {/* Distribution & Uploads Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1">
          <RevenuePlanChart data={data.revenueByPlan} />
        </div>
        <div className="lg:col-span-2">
          <RecentUploads uploads={data.recentUploads} />
        </div>
      </div>
    </div>
  );
}
