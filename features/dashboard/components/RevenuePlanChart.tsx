"use client";

import { useEffect, useState } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer } from "recharts";
import { RevenueByPlanData } from "../types";

interface RevenuePlanChartProps {
  data: RevenueByPlanData[];
}

export default function RevenuePlanChart({ data }: RevenuePlanChartProps) {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  if (!isMounted) {
    return (
      <div className="bg-white rounded-2xl p-6 border border-zinc-200/50 shadow-sm h-[420px] flex items-center justify-center">
        <div className="text-zinc-400 text-sm animate-pulse">Loading Chart...</div>
      </div>
    );
  }

  // Calculate totals and percentages if needed, though we use the raw value
  return (
    <div className="bg-white rounded-2xl p-6 border border-zinc-200/50 shadow-sm flex flex-col justify-between h-[420px]">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-zinc-950">Revenue by Plan</h2>
        <p className="text-xs font-semibold text-zinc-400 mt-1">
          Subscription distribution
        </p>
      </div>

      {/* Donut Chart Canvas */}
      <div className="flex-1 w-full h-56 relative flex items-center justify-center mt-4">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie
              data={data}
              cx="50%"
              cy="50%"
              innerRadius={65}
              outerRadius={90}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="#fff" strokeWidth={2} />
              ))}
            </Pie>
          </PieChart>
        </ResponsiveContainer>

        {/* Center Text inside Donut */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
          <span className="text-sm font-semibold text-zinc-400">Total Plans</span>
          <span className="text-2xl font-black text-zinc-950 mt-0.5">100%</span>
        </div>
      </div>

      {/* Legends aligned horizontally at the bottom */}
      <div className="flex items-center justify-center gap-6 mt-4 border-t border-zinc-100 pt-4">
        {data.map((item, index) => (
          <div key={item.name} className="flex items-center gap-2">
            <span
              className="w-3 h-3 rounded-full shrink-0 border border-zinc-300/40"
              style={{ backgroundColor: item.color }}
            />
            <span className="text-xs font-bold text-zinc-800">
              {item.name} <span className="text-zinc-400 ml-1">{item.value}%</span>
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
