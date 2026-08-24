"use client";

import { useEffect, useState } from "react";
import { 
  getRevenueReports, 
  getRevenueKPIs, 
  getAudienceAnalytics,
  MonthlyRevenueReport, 
  RevenueKPIs,
  AudienceAnalytics
} from "../services/revenueService";
import { 
  FiFileText, 
  FiDownload, 
  FiArrowUpRight, 
  FiArrowDownRight,
  FiUsers
} from "react-icons/fi";
import { toast } from "sonner";

export default function RevenueReportView() {
  const [reports, setReports] = useState<MonthlyRevenueReport[]>([]);
  const [kpis, setKpis] = useState<RevenueKPIs>({
    mrr: "$0",
    arr: "$0",
    arpu: "$0.00",
    churnRate: "0.0%",
    newMrr: "$0",
    paymentDistribution: [],
  });
  const [audience, setAudience] = useState<AudienceAnalytics>({
    audienceBreakdown: [],
    totalUsers: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [reportsData, kpisData, audienceData] = await Promise.all([
          getRevenueReports(),
          getRevenueKPIs(),
          getAudienceAnalytics(),
        ]);
        setReports(reportsData);
        setKpis(kpisData);
        setAudience(audienceData);
      } catch (err: any) {
        console.error(err);
        toast.error("Failed to load revenue data");
      } finally {
        setLoading(false);
      }
    }
    load();
  }, []);

  const handleExport = (format: string) => {
    toast.info(`Exporting financial analytics in ${format} format...`);
  };

  // SVG Line Chart Constants (600x200 Coordinate Space)
  const chartWidth = 600;
  const chartHeight = 200;
  const paddingLeft = 50;
  const paddingRight = 50;
  const paddingTop = 20;
  const paddingBottom = 30;

  const getX = (index: number) => {
    const total = reports.length > 1 ? reports.length - 1 : 1;
    const usableWidth = chartWidth - paddingLeft - paddingRight;
    return paddingLeft + (index / total) * usableWidth;
  };

  const validRevenues = reports.map((r) => Number(r.revenue) || 0);
  const validSubs = reports.map((r) => Number(r.subscribers) || 0);

  const maxRevenue = validRevenues.length > 0 ? Math.max(...validRevenues, 10000) : 10000;
  const maxSubs = validSubs.length > 0 ? Math.max(...validSubs, 100) : 100;

  const getRevenueY = (value?: number) => {
    const num = Number(value) || 0;
    const usableHeight = chartHeight - paddingTop - paddingBottom;
    const ratio = Math.max(0, Math.min(1, num / (maxRevenue || 1)));
    return chartHeight - paddingBottom - ratio * usableHeight;
  };

  const getSubscribersY = (value?: number) => {
    const num = Number(value) || 0;
    const usableHeight = chartHeight - paddingTop - paddingBottom;
    const ratio = Math.max(0, Math.min(1, num / (maxSubs || 1)));
    return chartHeight - paddingBottom - ratio * usableHeight;
  };

  // Generate SVG Path definitions
  const revenuePoints = reports.map((r, i) => `${getX(i)},${getRevenueY(r.revenue)}`);
  const revenuePath = revenuePoints.length > 0 ? `M ${revenuePoints.join(" L ")}` : "";

  const subscriberPoints = reports.map((r, i) => `${getX(i)},${getSubscribersY(r.subscribers)}`);
  const subscriberPath = subscriberPoints.length > 0 ? `M ${subscriberPoints.join(" L ")}` : "";

  // Dynamic Payment Distribution Colors & Slices from Backend API
  const distributionColors = ["#e0b343", "#c5a85a", "#9e7b28", "#5b5b5b", "#8b5cf6", "#38c186"];
  const distributionItems = kpis.paymentDistribution || [];
  const totalDistributionPct = distributionItems.reduce((acc, item) => acc + (Number(item.percentage) || 0), 0);

  const circumference = 439.82; // 2 * PI * 70
  let cumulativeOffset = 0;

  // Dynamic Audience Channels
  const audienceChannels = audience.audienceBreakdown && audience.audienceBreakdown.length > 0
    ? audience.audienceBreakdown
    : [
        { channel: "EMAIL", percentage: 55 },
        { channel: "GOOGLE", percentage: 35 },
        { channel: "FACEBOOK", percentage: 10 },
      ];

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-950">Revenue Reports</h2>
          <p className="text-xs font-semibold text-zinc-400 mt-1">
            Financial performance and business metrics
          </p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            onClick={() => handleExport("PDF")}
            className="flex items-center gap-1.5 border border-zinc-200/80 hover:bg-zinc-50 text-zinc-500 hover:text-zinc-800 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            <FiFileText size={14} />
            <span>PDF</span>
          </button>
          <button
            onClick={() => handleExport("Excel")}
            className="flex items-center gap-1.5 border border-zinc-200/80 hover:bg-zinc-50 text-zinc-500 hover:text-zinc-800 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            <FiDownload size={14} />
            <span>Excel</span>
          </button>
        </div>
      </div>

      {/* Top KPI Cards Grid */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {/* Card 1: MRR */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-4 shadow-sm flex flex-col justify-between">
          <span className="text-[11px] font-bold text-zinc-400">MRR</span>
          <h4 className="text-lg font-bold text-zinc-950 mt-1">{kpis.mrr}</h4>
          <div className="flex items-center gap-0.5 text-[#38c186] font-bold text-[10px] mt-2">
            <FiArrowUpRight size={12} />
            <span>MRR Growth</span>
          </div>
        </div>

        {/* Card 2: ARR */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-4 shadow-sm flex flex-col justify-between">
          <span className="text-[11px] font-bold text-zinc-400">ARR</span>
          <h4 className="text-lg font-bold text-zinc-950 mt-1">{kpis.arr}</h4>
          <div className="flex items-center gap-0.5 text-[#38c186] font-bold text-[10px] mt-2">
            <FiArrowUpRight size={12} />
            <span>Annual Run</span>
          </div>
        </div>

        {/* Card 3: ARPU */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-4 shadow-sm flex flex-col justify-between">
          <span className="text-[11px] font-bold text-zinc-400">ARPU</span>
          <h4 className="text-lg font-bold text-zinc-950 mt-1">{kpis.arpu}</h4>
          <div className="flex items-center gap-0.5 text-[#38c186] font-bold text-[10px] mt-2">
            <FiArrowUpRight size={12} />
            <span>Avg / User</span>
          </div>
        </div>

        {/* Card 4: Churn Rate */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-4 shadow-sm flex flex-col justify-between">
          <span className="text-[11px] font-bold text-zinc-400">Churn Rate</span>
          <h4 className="text-lg font-bold text-zinc-950 mt-1">{kpis.churnRate}</h4>
          <div className="flex items-center gap-0.5 text-zinc-400 font-bold text-[10px] mt-2">
            <span>Retention Rate</span>
          </div>
        </div>

        {/* Card 5: New MRR */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-4 shadow-sm flex flex-col justify-between">
          <span className="text-[11px] font-bold text-zinc-400">New MRR</span>
          <h4 className="text-lg font-bold text-zinc-950 mt-1">{kpis.newMrr}</h4>
          <div className="flex items-center gap-0.5 text-[#38c186] font-bold text-[10px] mt-2">
            <FiArrowUpRight size={12} />
            <span>This Month</span>
          </div>
        </div>

        {/* Card 6: Active Tiers */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-4 shadow-sm flex flex-col justify-between">
          <span className="text-[11px] font-bold text-zinc-400">Tiers</span>
          <h4 className="text-lg font-bold text-zinc-950 mt-1">
            {kpis.paymentDistribution && kpis.paymentDistribution.length > 0 ? `${kpis.paymentDistribution.length} Plans` : "Active"}
          </h4>
          <div className="flex items-center gap-0.5 text-[#38c186] font-bold text-[10px] mt-2">
            <FiArrowUpRight size={12} />
            <span>Monetized</span>
          </div>
        </div>
      </div>

      {/* Middle Section: Line Chart & Pie Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Card: Revenue vs Subscribers */}
        <div className="bg-white rounded-3xl border border-zinc-200/50 p-6 shadow-sm lg:col-span-2 space-y-6 flex flex-col justify-between">
          <h3 className="text-base font-bold text-zinc-950">Revenue vs Subscribers</h3>

          {loading ? (
            <div className="h-56 bg-zinc-50 rounded-2xl animate-pulse" />
          ) : (
            <div className="w-full">
              <div className="w-full h-56 relative select-none">
                <svg className="w-full h-full" viewBox="0 0 600 200" preserveAspectRatio="none">
                  {[0, 0.25, 0.5, 0.75, 1].map((val, idx) => {
                    const y = paddingTop + val * (chartHeight - paddingTop - paddingBottom);
                    return (
                      <line
                        key={idx}
                        x1={paddingLeft}
                        y1={y}
                        x2={chartWidth - paddingRight}
                        y2={y}
                        stroke="#f3f4f6"
                        strokeDasharray="2 3"
                        strokeWidth={1}
                      />
                    );
                  })}
                  <text x={10} y={getRevenueY(100000) + 4} className="text-[9px] font-bold fill-zinc-400">$100k</text>
                  <text x={10} y={getRevenueY(75000) + 4} className="text-[9px] font-bold fill-zinc-400">$75k</text>
                  <text x={10} y={getRevenueY(50000) + 4} className="text-[9px] font-bold fill-zinc-400">$50k</text>
                  <text x={10} y={getRevenueY(25000) + 4} className="text-[9px] font-bold fill-zinc-400">$25k</text>
                  <text x={10} y={getRevenueY(0) + 4} className="text-[9px] font-bold fill-zinc-400">$0k</text>
                  <path d={revenuePath} fill="none" stroke="#c5a85a" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  <path d={subscriberPath} fill="none" stroke="#8b5cf6" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
                  {reports.map((r, i) => (
                    <g key={i} className="group cursor-pointer">
                      <circle cx={getX(i)} cy={getRevenueY(r.revenue)} r={3} fill="#c5a85a" className="transition-transform group-hover:scale-150" />
                      <circle cx={getX(i)} cy={getSubscribersY(r.subscribers)} r={3} fill="#8b5cf6" className="transition-transform group-hover:scale-150" />
                    </g>
                  ))}
                  {reports.map((r, i) => (
                    <text key={i} x={getX(i)} y={chartHeight - 8} textAnchor="middle" className="text-[9px] font-bold fill-zinc-400">{r.month}</text>
                  ))}
                </svg>
              </div>

              {/* Chart Legend */}
              <div className="flex items-center gap-5 justify-center mt-2 text-[10px] font-bold text-zinc-500">
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-0.5 bg-[#c5a85a] relative flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#c5a85a]" />
                  </span>
                  <span>Revenue</span>
                </div>
                <div className="flex items-center gap-1.5">
                  <span className="w-2.5 h-0.5 bg-[#8b5cf6] relative flex items-center justify-center">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#8b5cf6]" />
                  </span>
                  <span>Subscribers</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Card: Payment Distribution (Dynamic Pie Chart) */}
        <div className="bg-white rounded-3xl border border-zinc-200/50 p-6 shadow-sm flex flex-col justify-between">
          <h3 className="text-base font-bold text-zinc-950">Payment Distribution</h3>

          {/* Dynamic SVG Pie Chart Layout */}
          <div className="flex items-center justify-between gap-2 mt-4">
            <div className="w-36 h-36 shrink-0 relative">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
                {/* Neutral background circle if no purchases yet */}
                {totalDistributionPct === 0 ? (
                  <circle
                    cx="100"
                    cy="100"
                    r="70"
                    fill="transparent"
                    stroke="#27272a"
                    strokeWidth="24"
                    strokeDasharray="439.82 439.82"
                  />
                ) : (
                  distributionItems.map((item, idx) => {
                    const pct = Number(item.percentage) || 0;
                    if (pct <= 0) return null;
                    const sliceLength = (pct / 100) * circumference;
                    const currentOffset = cumulativeOffset;
                    cumulativeOffset += sliceLength;
                    const color = distributionColors[idx % distributionColors.length];

                    return (
                      <circle
                        key={idx}
                        cx="100"
                        cy="100"
                        r="70"
                        fill="transparent"
                        stroke={color}
                        strokeWidth="24"
                        strokeDasharray={`${sliceLength} ${circumference}`}
                        strokeDashoffset={-currentOffset}
                        className="transition-all duration-500"
                      />
                    );
                  })
                )}
              </svg>
            </div>

            {/* List metrics legend (Real Plans from Database) */}
            <div className="flex-1 space-y-2.5 pl-4 text-xs font-bold">
              {distributionItems.length > 0 ? (
                distributionItems.map((item, idx) => {
                  const color = distributionColors[idx % distributionColors.length];
                  return (
                    <div key={idx} className="flex items-center justify-between text-zinc-500">
                      <div className="flex items-center gap-2 truncate max-w-[130px]">
                        <span
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: color }}
                        />
                        <span className="truncate text-zinc-800" title={item.plan}>
                          {item.plan}
                        </span>
                      </div>
                      <span className="text-zinc-600 font-semibold">{item.percentage}%</span>
                    </div>
                  );
                })
              ) : (
                <div className="text-xs text-zinc-400 font-semibold py-2">
                  No subscription plans created yet.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Card: User Acquisition Channels (Dynamic Bar Chart) */}
      <div className="bg-white rounded-3xl border border-zinc-200/50 p-6 shadow-sm space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-base font-bold text-zinc-950">User Acquisition Channels</h3>
          <div className="flex items-center gap-1 text-xs font-semibold text-zinc-400">
            <FiUsers size={14} />
            <span>Total: {audience.totalUsers} registered users</span>
          </div>
        </div>

        <div className="w-full overflow-x-auto">
          <div className="min-w-[500px] h-[200px] relative px-4">
            {/* Grid coordinate markers */}
            <div className="absolute inset-0 flex flex-col justify-between text-[9px] font-bold text-zinc-400/80 pointer-events-none pb-8 pl-10 pr-2">
              <div className="border-b border-dashed border-zinc-150 w-full pb-1 flex justify-between">
                <span>100%</span>
              </div>
              <div className="border-b border-dashed border-zinc-150 w-full pb-1 flex justify-between">
                <span>75%</span>
              </div>
              <div className="border-b border-dashed border-zinc-150 w-full pb-1 flex justify-between">
                <span>50%</span>
              </div>
              <div className="border-b border-dashed border-zinc-150 w-full pb-1 flex justify-between">
                <span>25%</span>
              </div>
              <div className="flex justify-between">
                <span>0%</span>
              </div>
            </div>

            {/* Channels columns block */}
            <div className="absolute bottom-8 left-14 right-2 top-0 flex justify-around items-end">
              {audienceChannels.map((c, idx) => {
                const colors = ["#8b5cf6", "#e0b343", "#38c186", "#c5a85a", "#9e7b28"];
                const barColor = colors[idx % colors.length];
                const heightPx = Math.max(12, (c.percentage / 100) * 130);

                return (
                  <div key={idx} className="flex flex-col items-center group relative w-24">
                    <div
                      className="w-14 rounded-t-lg transition-all duration-500 hover:brightness-110 flex items-center justify-center text-[10px] font-bold text-white shadow-sm"
                      style={{ height: `${heightPx}px`, backgroundColor: barColor }}
                    >
                      {c.percentage}%
                    </div>
                    <span className="text-[11px] font-bold text-zinc-700 mt-2 uppercase tracking-wider">
                      {c.channel}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Dynamic Legend */}
        <div className="flex items-center gap-6 justify-center text-[11px] font-bold text-zinc-500 pt-2 border-t border-zinc-100">
          {audienceChannels.map((c, idx) => {
            const colors = ["#8b5cf6", "#e0b343", "#38c186", "#c5a85a", "#9e7b28"];
            const barColor = colors[idx % colors.length];
            return (
              <div key={idx} className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-md" style={{ backgroundColor: barColor }} />
                <span>{c.channel}: {c.percentage}%</span>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
