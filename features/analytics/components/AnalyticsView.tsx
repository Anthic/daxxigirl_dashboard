"use client";

import { useEffect, useState } from "react";
import { 
  getMonthlyViewsTrend, 
  getContentReports, 
  getSubscriberGrowth, 
  getRegionStats, 
  getEngagementStats,
  getAnalyticsOverview,
  MonthlyTrend,
  ContentReportItem,
  SubscriberGrowthPoint,
  RegionStat,
  EngagementStat,
  AnalyticsOverview
} from "../services/analyticsService";
import { 
  FiEye, 
  FiPlay, 
  FiClock, 
  FiTrendingUp, 
  FiHeart, 
  FiMessageSquare, 
  FiSend, 
  FiBookmark, 
  FiRefreshCw, 
  FiStar,
  FiArrowUpRight, 
  FiArrowDownRight 
} from "react-icons/fi";

export default function AnalyticsView() {
  const [activeTab, setActiveTab] = useState<"Overview" | "Content" | "Audience" | "Engagement">("Overview");
  
  // States
  const [loading, setLoading] = useState(true);
  const [overview, setOverview] = useState<AnalyticsOverview>({
    totalViews: 0,
    watchHours: "0 hours",
    avgSession: "0 min",
    completionRate: "0.0%",
  });
  const [monthlyTrends, setMonthlyTrends] = useState<MonthlyTrend[]>([]);
  const [contentReports, setContentReports] = useState<ContentReportItem[]>([]);
  const [subGrowth, setSubGrowth] = useState<SubscriberGrowthPoint[]>([]);
  const [regions, setRegions] = useState<RegionStat[]>([]);
  const [engagement, setEngagement] = useState<EngagementStat | null>(null);

  const loadAllStats = async () => {
    setLoading(true);
    try {
      const [overviewData, trends, content, growth, geo, eng] = await Promise.all([
        getAnalyticsOverview(),
        getMonthlyViewsTrend(),
        getContentReports(),
        getSubscriberGrowth(),
        getRegionStats(),
        getEngagementStats(),
      ]);
      setOverview(overviewData);
      setMonthlyTrends(trends);
      setContentReports(content);
      setSubGrowth(growth);
      setRegions(geo);
      setEngagement(eng);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAllStats();
  }, []);

  // SVG Helper: X coordinate for 12 data points
  const getXCoordinate = (index: number, width: number, paddingL: number, paddingR: number) => {
    const usableWidth = width - paddingL - paddingR;
    return paddingL + (index / 11) * usableWidth;
  };

  // SVG Helper: Y coordinate for View Trends (0.0M to 8.0M)
  const getTrendYCoordinate = (val: number, height: number, paddingT: number, paddingB: number) => {
    const usableHeight = height - paddingT - paddingB;
    const ratio = val / 8.0;
    return height - paddingB - ratio * usableHeight;
  };

  // SVG Helper: Y coordinate for Subscriber growth (0 to 3000)
  const getGrowthYCoordinate = (val: number, height: number, paddingT: number, paddingB: number) => {
    const usableHeight = height - paddingT - paddingB;
    const ratio = val / 3000;
    return height - paddingB - ratio * usableHeight;
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div>
        <h2 className="text-xl font-bold text-zinc-950">Analytics</h2>
        <p className="text-xs font-semibold text-zinc-400 mt-1">Deep platform performance insights</p>
      </div>

      {/* Tabs Capsule Navigation */}
      <div className="flex items-center gap-3 bg-zinc-50 border border-zinc-150 rounded-xl p-1 w-fit select-none">
        {(["Overview", "Content", "Audience", "Engagement"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all ${
              activeTab === tab
                ? "bg-[#e0b343] text-zinc-950 shadow-sm"
                : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="space-y-6 animate-pulse">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="h-28 bg-white rounded-2xl border border-zinc-200/50" />
            ))}
          </div>
          <div className="h-64 bg-white rounded-3xl border border-zinc-200/50" />
        </div>
      ) : (
        <>
          {/* TAB 1: OVERVIEW */}
          {activeTab === "Overview" && (
            <div className="space-y-6">
              {/* Metric Cards Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                {/* Total Views */}
                <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex flex-col justify-between h-28 hover:shadow-md transition-shadow duration-300">
                  <div className="flex items-center justify-between">
                    <div className="w-8 h-8 rounded-full bg-[#fcf8ed] flex items-center justify-center text-[#c5a85a]">
                      <FiEye size={16} />
                    </div>
                    <span className="text-[#38c186] font-bold text-[10px] flex items-center gap-0.5">
                      <FiArrowUpRight size={12} />
                      <span>Live</span>
                    </span>
                  </div>
                  <div className="mt-2">
                    <h4 className="text-lg font-black text-zinc-950">
                      {overview.totalViews >= 1000000
                        ? `${(overview.totalViews / 1000000).toFixed(1)}M`
                        : overview.totalViews >= 1000
                        ? `${(overview.totalViews / 1000).toFixed(1)}K`
                        : overview.totalViews.toLocaleString()}
                    </h4>
                    <p className="text-[10px] font-bold text-zinc-400 mt-0.5">Total Views</p>
                  </div>
                </div>

                {/* Watch Hours */}
                <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex flex-col justify-between h-28 hover:shadow-md transition-shadow duration-300">
                  <div className="flex items-center justify-between">
                    <div className="w-8 h-8 rounded-full bg-[#fcf8ed] flex items-center justify-center text-[#c5a85a]">
                      <FiPlay size={16} />
                    </div>
                    <span className="text-[#38c186] font-bold text-[10px] flex items-center gap-0.5">
                      <FiArrowUpRight size={12} />
                      <span>Streamed</span>
                    </span>
                  </div>
                  <div className="mt-2">
                    <h4 className="text-lg font-black text-zinc-950">{overview.watchHours}</h4>
                    <p className="text-[10px] font-bold text-zinc-400 mt-0.5">Watch Hours</p>
                  </div>
                </div>

                {/* Avg Session */}
                <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex flex-col justify-between h-28 hover:shadow-md transition-shadow duration-300">
                  <div className="flex items-center justify-between">
                    <div className="w-8 h-8 rounded-full bg-[#fcf8ed] flex items-center justify-center text-[#c5a85a]">
                      <FiClock size={16} />
                    </div>
                    <span className="text-[#38c186] font-bold text-[10px] flex items-center gap-0.5">
                      <FiArrowUpRight size={12} />
                      <span>Session</span>
                    </span>
                  </div>
                  <div className="mt-2">
                    <h4 className="text-lg font-black text-zinc-950">{overview.avgSession}</h4>
                    <p className="text-[10px] font-bold text-zinc-400 mt-0.5">Avg Session</p>
                  </div>
                </div>

                {/* Completion Rate */}
                <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex flex-col justify-between h-28 hover:shadow-md transition-shadow duration-300">
                  <div className="flex items-center justify-between">
                    <div className="w-8 h-8 rounded-full bg-[#fcf8ed] flex items-center justify-center text-[#c5a85a]">
                      <FiTrendingUp size={16} />
                    </div>
                    <span className="text-[#38c186] font-bold text-[10px] flex items-center gap-0.5">
                      <FiArrowUpRight size={12} />
                      <span>Retention</span>
                    </span>
                  </div>
                  <div className="mt-2">
                    <h4 className="text-lg font-black text-zinc-950">{overview.completionRate}</h4>
                    <p className="text-[10px] font-bold text-zinc-400 mt-0.5">Completion Rate</p>
                  </div>
                </div>
              </div>

              {/* Monthly View Trends Chart */}
              <div className="bg-white rounded-3xl border border-zinc-200/50 p-6 shadow-sm space-y-6">
                <h3 className="text-base font-bold text-zinc-950">Monthly View Trends</h3>

                {/* SVG Area Chart */}
                <div className="w-full relative">
                  <div className="h-56 w-full relative">
                    <svg className="w-full h-full" viewBox="0 0 800 200" preserveAspectRatio="none">
                      <defs>
                        <linearGradient id="purpleGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#8b5cf6" stopOpacity="0.2" />
                          <stop offset="100%" stopColor="#8b5cf6" stopOpacity="0.0" />
                        </linearGradient>
                      </defs>

                      {/* Grid Lines */}
                      {[0, 0.25, 0.5, 0.75, 1].map((val, idx) => {
                        const y = 20 + val * 150;
                        return (
                          <line
                            key={idx}
                            x1={50}
                            y1={y}
                            x2={750}
                            y2={y}
                            stroke="#f3f4f6"
                            strokeDasharray="2 3"
                            strokeWidth={1}
                          />
                        );
                      })}

                      {/* Left Labels */}
                      <text x={10} y={getTrendYCoordinate(8.0, 200, 20, 30) + 4} className="text-[9px] font-bold fill-zinc-400">8.0M</text>
                      <text x={10} y={getTrendYCoordinate(6.0, 200, 20, 30) + 4} className="text-[9px] font-bold fill-zinc-400">6.0M</text>
                      <text x={10} y={getTrendYCoordinate(4.0, 200, 20, 30) + 4} className="text-[9px] font-bold fill-zinc-400">4.0M</text>
                      <text x={10} y={getTrendYCoordinate(2.0, 200, 20, 30) + 4} className="text-[9px] font-bold fill-zinc-400">2.0M</text>
                      <text x={10} y={getTrendYCoordinate(0.0, 200, 20, 30) + 4} className="text-[9px] font-bold fill-zinc-400">0.0M</text>

                      {/* Area Fill */}
                      <path
                        d={`M 50,170 ${monthlyTrends.map((t, i) => `L ${getXCoordinate(i, 800, 50, 50)},${getTrendYCoordinate(t.views, 200, 20, 30)}`).join(" ")} L 750,170 Z`}
                        fill="url(#purpleGradient)"
                      />

                      {/* Stroke Line */}
                      <path
                        d={`M ${monthlyTrends.map((t, i) => `${getXCoordinate(i, 800, 50, 50)},${getTrendYCoordinate(t.views, 200, 20, 30)}`).join(" L ")}`}
                        fill="none"
                        stroke="#8b5cf6"
                        strokeWidth={2}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                      />

                      {/* Bottom X Labels */}
                      {monthlyTrends.map((t, i) => (
                        <text
                          key={i}
                          x={getXCoordinate(i, 800, 50, 50)}
                          y={190}
                          textAnchor="middle"
                          className="text-[9px] font-bold fill-zinc-400"
                        >
                          {t.month}
                        </text>
                      ))}
                    </svg>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: CONTENT */}
          {activeTab === "Content" && (
            <div className="bg-white rounded-3xl border border-zinc-200/50 p-6 shadow-sm space-y-6">
              <h3 className="text-base font-bold text-zinc-950">Top Performing Content</h3>

              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse min-w-[700px]">
                  <thead>
                    <tr className="border-b border-zinc-100 text-zinc-400 text-xs font-bold">
                      <th className="px-6 py-4 font-semibold w-16">#</th>
                      <th className="px-6 py-4 font-semibold">Title</th>
                      <th className="px-6 py-4 font-semibold">Total Views</th>
                      <th className="px-6 py-4 font-semibold">Watch Hours</th>
                      <th className="px-6 py-4 font-semibold">Retention</th>
                      <th className="px-6 py-4 font-semibold">Revenue</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-zinc-150/40">
                    {contentReports.map((item) => (
                      <tr key={item.rank} className="hover:bg-zinc-50/20 transition-colors">
                        <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-[#c5a85a]">
                          {item.rank}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-zinc-900">
                          {item.title}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-[#c5a85a]">
                          {item.views.toLocaleString()}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-xs font-semibold text-zinc-400">
                          {item.watchHours}
                        </td>
                        {/* Retention Progress Bar */}
                        <td className="px-6 py-4 whitespace-nowrap">
                          <div className="flex items-center gap-3">
                            <div className="w-32 bg-zinc-100 h-2 rounded-full overflow-hidden border border-zinc-200/50 shrink-0">
                              <div 
                                className="bg-[#c5a85a] h-full rounded-full" 
                                style={{ width: `${item.retention}%` }}
                              />
                            </div>
                            <span className="text-xs font-bold text-zinc-800">{item.retention}%</span>
                          </div>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-[#38c186]">
                          ${item.revenue.toLocaleString()}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* TAB 3: AUDIENCE */}
          {activeTab === "Audience" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Left Column: Subscriber Growth */}
              <div className="bg-white rounded-3xl border border-zinc-200/50 p-6 shadow-sm flex flex-col justify-between h-[340px]">
                <h3 className="text-base font-bold text-zinc-950">Subscriber Growth</h3>

                {/* SVG Gold Area Chart */}
                <div className="w-full h-56 relative select-none mt-4">
                  <svg className="w-full h-full" viewBox="0 0 400 200" preserveAspectRatio="none">
                    <defs>
                      <linearGradient id="goldGradient" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#e0b343" stopOpacity="0.15" />
                        <stop offset="100%" stopColor="#e0b343" stopOpacity="0.0" />
                      </linearGradient>
                    </defs>

                    {/* Left coordinate labels */}
                    <text x={10} y={getGrowthYCoordinate(3000, 200, 20, 30) + 4} className="text-[8px] font-bold fill-zinc-400">3000</text>
                    <text x={10} y={getGrowthYCoordinate(2250, 200, 20, 30) + 4} className="text-[8px] font-bold fill-zinc-400">2250</text>
                    <text x={10} y={getGrowthYCoordinate(1500, 200, 20, 30) + 4} className="text-[8px] font-bold fill-zinc-400">1500</text>
                    <text x={10} y={getGrowthYCoordinate(750, 200, 20, 30) + 4} className="text-[8px] font-bold fill-zinc-400">750</text>
                    <text x={10} y={getGrowthYCoordinate(0, 200, 20, 30) + 4} className="text-[8px] font-bold fill-zinc-400">0</text>

                    {/* Area path */}
                    <path
                      d={`M 40,170 ${subGrowth.map((g, i) => `L ${getXCoordinate(i, 400, 40, 20)},${getGrowthYCoordinate(g.subscribers, 200, 20, 30)}`).join(" ")} L 380,170 Z`}
                      fill="url(#goldGradient)"
                    />

                    {/* Stroke line path */}
                    <path
                      d={`M ${subGrowth.map((g, i) => `${getXCoordinate(i, 400, 40, 20)},${getGrowthYCoordinate(g.subscribers, 200, 20, 30)}`).join(" L ")}`}
                      fill="none"
                      stroke="#c5a85a"
                      strokeWidth={2}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />

                    {/* Month labels bottom */}
                    {subGrowth.map((g, i) => (
                      <text
                        key={i}
                        x={getXCoordinate(i, 400, 40, 20)}
                        y={190}
                        textAnchor="middle"
                        className="text-[8px] font-bold fill-zinc-400"
                      >
                        {g.month}
                      </text>
                    ))}
                  </svg>
                </div>
              </div>

              {/* Right Column: Top Regions */}
              <div className="bg-white rounded-3xl border border-zinc-200/50 p-6 shadow-sm flex flex-col justify-between h-[340px]">
                <h3 className="text-base font-bold text-zinc-950">Top Regions</h3>

                <div className="flex-1 flex flex-col justify-center gap-3.5 mt-2">
                  {regions.map((r) => (
                    <div key={r.region} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs font-bold">
                        <span className="text-zinc-500">{r.region}</span>
                        <span className="text-zinc-800">{r.percentage}%</span>
                      </div>
                      <div className="w-full bg-zinc-100 h-2 rounded-full overflow-hidden border border-zinc-200/50">
                        <div
                          className="bg-[#c5a85a] h-full rounded-full"
                          style={{ width: `${r.percentage}%` }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB 4: ENGAGEMENT */}
          {activeTab === "Engagement" && engagement && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {/* Avg Likes */}
              <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex flex-col justify-between h-28 hover:shadow-md transition-shadow duration-300">
                <div className="w-8 h-8 rounded-full bg-pink-50 flex items-center justify-center text-pink-500">
                  <FiHeart size={16} />
                </div>
                <div className="mt-2">
                  <h4 className="text-lg font-black text-zinc-950">{engagement.likes}</h4>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className="text-[10px] font-bold text-zinc-400">Avg Likes/Video</p>
                    <p className="text-[10px] font-bold text-[#c5a85a]">All-time average</p>
                  </div>
                </div>
              </div>

              {/* Comments */}
              <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex flex-col justify-between h-28 hover:shadow-md transition-shadow duration-300">
                <div className="w-8 h-8 rounded-full bg-purple-50 flex items-center justify-center text-purple-500">
                  <FiMessageSquare size={16} />
                </div>
                <div className="mt-2">
                  <h4 className="text-lg font-black text-zinc-950">{engagement.comments}</h4>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className="text-[10px] font-bold text-zinc-400">Comments/Video</p>
                    <p className="text-[10px] font-bold text-[#c5a85a]">All-time average</p>
                  </div>
                </div>
              </div>

              {/* Share Rate */}
              <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex flex-col justify-between h-28 hover:shadow-md transition-shadow duration-300">
                <div className="w-8 h-8 rounded-full bg-green-50 flex items-center justify-center text-green-500">
                  <FiSend size={16} />
                </div>
                <div className="mt-2">
                  <h4 className="text-lg font-black text-zinc-950">{engagement.shareRate}</h4>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className="text-[10px] font-bold text-zinc-400">Share Rate</p>
                    <p className="text-[10px] font-bold text-[#c5a85a]">All-time average</p>
                  </div>
                </div>
              </div>

              {/* Saves */}
              <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex flex-col justify-between h-28 hover:shadow-md transition-shadow duration-300">
                <div className="w-8 h-8 rounded-full bg-amber-50 flex items-center justify-center text-amber-500">
                  <FiBookmark size={16} />
                </div>
                <div className="mt-2">
                  <h4 className="text-lg font-black text-zinc-950">{engagement.saves}</h4>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className="text-[10px] font-bold text-zinc-400">Saves/Video</p>
                    <p className="text-[10px] font-bold text-[#c5a85a]">All-time average</p>
                  </div>
                </div>
              </div>

              {/* Re-watches */}
              <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex flex-col justify-between h-28 hover:shadow-md transition-shadow duration-300">
                <div className="w-8 h-8 rounded-full bg-yellow-50 flex items-center justify-center text-yellow-600">
                  <FiRefreshCw size={16} />
                </div>
                <div className="mt-2">
                  <h4 className="text-lg font-black text-zinc-950">{engagement.rewatches}</h4>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className="text-[10px] font-bold text-zinc-400">Re-watches</p>
                    <p className="text-[10px] font-bold text-[#c5a85a]">All-time average</p>
                  </div>
                </div>
              </div>

              {/* Rating Avg */}
              <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex flex-col justify-between h-28 hover:shadow-md transition-shadow duration-300">
                <div className="w-8 h-8 rounded-full bg-yellow-50 flex items-center justify-center text-yellow-500">
                  <FiStar size={16} />
                </div>
                <div className="mt-2">
                  <h4 className="text-lg font-black text-zinc-950">{engagement.rating}★</h4>
                  <div className="flex items-center justify-between mt-0.5">
                    <p className="text-[10px] font-bold text-zinc-400">Rating Avg</p>
                    <p className="text-[10px] font-bold text-[#c5a85a]">All-time average</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}
