"use client";

import { useEffect, useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { RevenueTrendData } from "../types";

interface RevenueTrendChartProps {
  data: RevenueTrendData[];
}

export default function RevenueTrendChart({ data }: RevenueTrendChartProps) {
  const [isMounted, setIsMounted] = useState(false);
  const [activeTab, setActiveTab] = useState<"monthly" | "quarterly" | "annual">("monthly");

  // Prevent SSR hydration mismatches with recharts
  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-zinc-200/50 shadow-sm h-[400px] flex items-center justify-center">
        <div className="text-zinc-400 text-sm animate-pulse">Loading Chart...</div>
      </div>
    );
  }

  // Format Y-axis ticks to $k notation
  const formatYAxis = (tickItem: number) => {
    return `$${tickItem / 1000}k`;
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-zinc-200/50 shadow-sm flex flex-col justify-between h-[400px]">
      {/* Chart Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-zinc-950">Revenue Trend</h2>
          <p className="text-xs font-semibold text-zinc-400 mt-1">
            Annual performance 2024
          </p>
        </div>

        {/* View Toggle Filters */}
        <div className="flex items-center gap-1.5 bg-zinc-50 p-1 rounded-xl border border-zinc-100">
          <button
            onClick={() => setActiveTab("monthly")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
              activeTab === "monthly"
                ? "bg-[#e0b343] text-zinc-950 shadow-sm"
                : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            Monthly
          </button>
          <button
            onClick={() => setActiveTab("quarterly")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
              activeTab === "quarterly"
                ? "bg-[#e0b343] text-zinc-950 shadow-sm"
                : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            Quarterly
          </button>
          <button
            onClick={() => setActiveTab("annual")}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all duration-200 ${
              activeTab === "annual"
                ? "bg-[#e0b343] text-zinc-950 shadow-sm"
                : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            Annual
          </button>
        </div>
      </div>

      {/* Chart Canvas */}
      <div className="flex-1 w-full mt-6 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            {/* Defs for gradients */}
            <defs>
              <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#c5a85a" stopOpacity={0.2} />
                <stop offset="95%" stopColor="#c5a85a" stopOpacity={0.0} />
              </linearGradient>
            </defs>

            {/* Grid Lines */}
            <CartesianGrid
              strokeDasharray="4 4"
              vertical={false}
              stroke="#f1f1f4"
            />

            {/* Axis */}
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#a1a1aa", fontSize: 11, fontWeight: 500 }}
              dy={10}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#a1a1aa", fontSize: 11, fontWeight: 500 }}
              tickFormatter={formatYAxis}
              domain={[0, 100000]}
              ticks={[0, 25000, 50000, 75000, 100000]}
            />

            {/* Tooltip */}
            <Tooltip
              content={({ active, payload }) => {
                if (active && payload && payload.length) {
                  return (
                    <div className="bg-zinc-950 text-white px-3 py-2 rounded-lg border border-zinc-800 shadow-xl text-xs font-semibold">
                      <p className="text-zinc-400">{payload[0].payload.month}</p>
                      <p className="text-[#e0b343] mt-0.5">
                        ${payload[0].value?.toLocaleString()}
                      </p>
                    </div>
                  );
                }
                return null;
              }}
            />

            {/* Area Line */}
            <Area
              type="monotone"
              dataKey="revenue"
              stroke="#c5a85a"
              strokeWidth={2.5}
              fillOpacity={1}
              fill="url(#colorRevenue)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
