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
  const [error, setError] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const dashboardData = await getDashboardData();
      setData(dashboardData);
    } catch (err: any) {
      console.error("Failed to load dashboard data", err);
      setError(err?.message || "Failed to load dashboard data. Please make sure you are logged in.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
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

  if (error || !data) {
    return (
      <div className="p-8 bg-white border border-red-100 rounded-3xl text-center space-y-4 shadow-sm">
        <div className="w-12 h-12 rounded-2xl bg-red-50 text-red-500 mx-auto flex items-center justify-center font-bold text-xl">!</div>
        <div>
          <h3 className="text-base font-bold text-zinc-900">Session Expired or Failed to Load Data</h3>
          <p className="text-xs text-zinc-500 mt-1 max-w-md mx-auto">{error || "Please log in again to access the admin dashboard."}</p>
        </div>
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => window.location.href = "/login"}
            className="px-4 py-2 bg-[#e0b343] text-zinc-950 rounded-xl text-xs font-bold hover:bg-[#c5a85a] transition-all shadow-sm"
          >
            Go to Login
          </button>
          <button
            onClick={loadData}
            className="px-4 py-2 border border-zinc-200 text-zinc-700 rounded-xl text-xs font-bold hover:bg-zinc-50 transition-all"
          >
            Retry
          </button>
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
