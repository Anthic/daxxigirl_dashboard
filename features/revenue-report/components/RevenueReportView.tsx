"use client";

import { useEffect, useState } from "react";
import { 
  getRevenueReports, 
  getRevenueKPIs, 
  MonthlyRevenueReport, 
  RevenueKPIs 
} from "../services/revenueService";
import { 
  FiFileText, 
  FiDownload, 
  FiArrowUpRight, 
  FiArrowDownRight 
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
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      try {
        const [reportsData, kpisData] = await Promise.all([
          getRevenueReports(),
          getRevenueKPIs(),
        ]);
        setReports(reportsData);
        setKpis(kpisData);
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

  const maxRevenue = Math.max(...reports.map((r) => r.revenue), 10000);
  const maxSubs = Math.max(...reports.map((r) => r.subscribers), 100);

  const getRevenueY = (value: number) => {
    const usableHeight = chartHeight - paddingTop - paddingBottom;
    const ratio = value / (maxRevenue || 1);
    return chartHeight - paddingBottom - ratio * usableHeight;
  };

  const getSubscribersY = (value: number) => {
    const usableHeight = chartHeight - paddingTop - paddingBottom;
    const ratio = value / (maxSubs || 1);
    return chartHeight - paddingBottom - ratio * usableHeight;
  };

  // Generate SVG Path definitions
  const revenuePoints = reports.map((r, i) => `${getX(i)},${getRevenueY(r.revenue)}`);
  const revenuePath = revenuePoints.length > 0 ? `M ${revenuePoints.join(" L ")}` : "";

  const subscriberPoints = reports.map((r, i) => `${getX(i)},${getSubscribersY(r.subscribers)}`);
  const subscriberPath = subscriberPoints.length > 0 ? `M ${subscriberPoints.join(" L ")}` : "";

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
          <button
            onClick={() => handleExport("CSV")}
            className="flex items-center gap-1.5 border border-zinc-200/80 hover:bg-zinc-50 text-zinc-500 hover:text-zinc-800 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer"
          >
            <FiDownload size={14} />
            <span>CSV</span>
          </button>
        </div>
      </div>

      {/* Metrics Cards strip */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
        {/* Card 1: MRR */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm hover:shadow-md transition-shadow duration-300">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">MRR</span>
          <h4 className="text-lg font-black text-zinc-950 mt-1">{kpis.mrr}</h4>
          <div className="flex items-center gap-0.5 text-[#38c186] font-bold text-[10px] mt-2">
            <FiArrowUpRight size={12} />
            <span>MRR Growth</span>
          </div>
        </div>

        {/* Card 2: ARR */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm hover:shadow-md transition-shadow duration-300">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">ARR</span>
          <h4 className="text-lg font-black text-zinc-950 mt-1">{kpis.arr}</h4>
          <div className="flex items-center gap-0.5 text-[#38c186] font-bold text-[10px] mt-2">
            <FiArrowUpRight size={12} />
            <span>Annual Run</span>
          </div>
        </div>

        {/* Card 3: ARPU */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm hover:shadow-md transition-shadow duration-300">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">ARPU</span>
          <h4 className="text-lg font-black text-zinc-950 mt-1">{kpis.arpu}</h4>
          <div className="flex items-center gap-0.5 text-[#38c186] font-bold text-[10px] mt-2">
            <FiArrowUpRight size={12} />
            <span>Avg / User</span>
          </div>
        </div>

        {/* Card 4: Churn Rate */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm hover:shadow-md transition-shadow duration-300">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Churn Rate</span>
          <h4 className="text-lg font-black text-zinc-950 mt-1">{kpis.churnRate}</h4>
          <div className="flex items-center gap-0.5 text-[#38c186] font-bold text-[10px] mt-2">
            <FiArrowDownRight size={12} />
            <span>Retention Rate</span>
          </div>
        </div>

        {/* Card 5: New MRR */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm hover:shadow-md transition-shadow duration-300">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">New MRR</span>
          <h4 className="text-lg font-black text-zinc-950 mt-1">{kpis.newMrr}</h4>
          <div className="flex items-center gap-0.5 text-[#38c186] font-bold text-[10px] mt-2">
            <FiArrowUpRight size={12} />
            <span>This Month</span>
          </div>
        </div>

        {/* Card 6: Active Plans */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm hover:shadow-md transition-shadow duration-300">
          <span className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider block">Tiers</span>
          <h4 className="text-lg font-black text-zinc-950 mt-1">
            {kpis.paymentDistribution.length > 0 ? `${kpis.paymentDistribution.length} Plans` : "Active"}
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
              {/* Responsive Wrapper for Line Chart */}
              <div className="w-full h-56 relative select-none">
                <svg className="w-full h-full" viewBox="0 0 600 200" preserveAspectRatio="none">
                  {/* Grid Lines */}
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

                  {/* Left Revenue Axis Text Labels */}
                  <text x={10} y={getRevenueY(100000) + 4} className="text-[9px] font-bold fill-zinc-400">$100k</text>
                  <text x={10} y={getRevenueY(75000) + 4} className="text-[9px] font-bold fill-zinc-400">$75k</text>
                  <text x={10} y={getRevenueY(50000) + 4} className="text-[9px] font-bold fill-zinc-400">$50k</text>
                  <text x={10} y={getRevenueY(25000) + 4} className="text-[9px] font-bold fill-zinc-400">$25k</text>
                  <text x={10} y={getRevenueY(0) + 4} className="text-[9px] font-bold fill-zinc-400">$0k</text>

                  {/* Right Subscribers Axis Text Labels */}
                  <text x={chartWidth - 35} y={getSubscribersY(3000) + 4} className="text-[9px] font-bold fill-zinc-400">3000</text>
                  <text x={chartWidth - 35} y={getSubscribersY(2250) + 4} className="text-[9px] font-bold fill-zinc-400">2250</text>
                  <text x={chartWidth - 35} y={getSubscribersY(1500) + 4} className="text-[9px] font-bold fill-zinc-400">1500</text>
                  <text x={chartWidth - 35} y={getSubscribersY(750) + 4} className="text-[9px] font-bold fill-zinc-400">750</text>
                  <text x={chartWidth - 35} y={getSubscribersY(0) + 4} className="text-[9px] font-bold fill-zinc-400">0</text>

                  {/* Gold Revenue Line Path */}
                  <path
                    d={revenuePath}
                    fill="none"
                    stroke="#c5a85a"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Purple Subscribers Line Path */}
                  <path
                    d={subscriberPath}
                    fill="none"
                    stroke="#8b5cf6"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Data Point Circles & Interactive coordinate rings */}
                  {reports.map((r, i) => (
                    <g key={i} className="group cursor-pointer">
                      <circle
                        cx={getX(i)}
                        cy={getRevenueY(r.revenue)}
                        r={3}
                        fill="#c5a85a"
                        className="transition-transform group-hover:scale-150"
                      />
                      <circle
                        cx={getX(i)}
                        cy={getSubscribersY(r.subscribers)}
                        r={3}
                        fill="#8b5cf6"
                        className="transition-transform group-hover:scale-150"
                      />
                    </g>
                  ))}

                  {/* Bottom Months Labels */}
                  {reports.map((r, i) => (
                    <text
                      key={i}
                      x={getX(i)}
                      y={chartHeight - 8}
                      textAnchor="middle"
                      className="text-[9px] font-bold fill-zinc-400"
                    >
                      {r.month}
                    </text>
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

        {/* Right Card: Payment Distribution */}
        <div className="bg-white rounded-3xl border border-zinc-200/50 p-6 shadow-sm flex flex-col justify-between">
          <h3 className="text-base font-bold text-zinc-950">Payment Distribution</h3>

          {/* SVG Pie Chart Layout */}
          <div className="flex items-center justify-between gap-2 mt-4">
            <div className="w-36 h-36 shrink-0 relative">
              <svg className="w-full h-full -rotate-90" viewBox="0 0 200 200">
                {/* Standard: 34% (strokeDasharray length 149.5, color #9e7b28) */}
                <circle
                  cx="100"
                  cy="100"
                  r="70"
                  fill="transparent"
                  stroke="#9e7b28"
                  strokeWidth="24"
                  strokeDasharray="149.5 439.8"
                  strokeDashoffset="0"
                />

                {/* Premium: 27% (strokeDasharray length 118.7, color #e0b343) */}
                <circle
                  cx="100"
                  cy="100"
                  r="70"
                  fill="transparent"
                  stroke="#e0b343"
                  strokeWidth="24"
                  strokeDasharray="118.7 439.8"
                  strokeDashoffset="-149.5"
                />

                {/* Basic: 28% (strokeDasharray length 123.1, color #5b5b5b) */}
                <circle
                  cx="100"
                  cy="100"
                  r="70"
                  fill="transparent"
                  stroke="#5b5b5b"
                  strokeWidth="24"
                  strokeDasharray="123.1 439.8"
                  strokeDashoffset="-268.2"
                />

                {/* Enterprise: 11% (strokeDasharray length 48.4, color #f2d179) */}
                <circle
                  cx="100"
                  cy="100"
                  r="70"
                  fill="transparent"
                  stroke="#f2d179"
                  strokeWidth="24"
                  strokeDasharray="48.4 439.8"
                  strokeDashoffset="-391.3"
                />
              </svg>
            </div>

            {/* List metrics legend */}
            <div className="flex-1 space-y-2.5 pl-4 text-xs font-bold">
              <div className="flex items-center justify-between text-zinc-500">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#5b5b5b] shrink-0" />
                  <span>Basic</span>
                </div>
                <span className="text-zinc-800">28%</span>
              </div>
              <div className="flex items-center justify-between text-zinc-500">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#9e7b28] shrink-0" />
                  <span>Standard</span>
                </div>
                <span className="text-zinc-800">34%</span>
              </div>
              <div className="flex items-center justify-between text-zinc-500">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#e0b343] shrink-0" />
                  <span>Premium</span>
                </div>
                <span className="text-zinc-800">27%</span>
              </div>
              <div className="flex items-center justify-between text-zinc-500">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#f2d179] shrink-0" />
                  <span>Enterprise</span>
                </div>
                <span className="text-zinc-800">11%</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Card: User Acquisition Channels */}
      <div className="bg-white rounded-3xl border border-zinc-200/50 p-6 shadow-sm space-y-6">
        <h3 className="text-base font-bold text-zinc-950">User Acquisition Channels</h3>

        <div className="w-full overflow-x-auto">
          <div className="min-w-[600px] h-[220px] relative px-4">
            {/* Grid coordinate markers */}
            <div className="absolute inset-0 flex flex-col justify-between text-[9px] font-bold text-zinc-400/80 pointer-events-none pb-8 pl-10 pr-2">
              <div className="border-b border-dashed border-zinc-150 w-full pb-1 flex justify-between">
                <span>600</span>
              </div>
              <div className="border-b border-dashed border-zinc-150 w-full pb-1 flex justify-between">
                <span>450</span>
              </div>
              <div className="border-b border-dashed border-zinc-150 w-full pb-1 flex justify-between">
                <span>300</span>
              </div>
              <div className="border-b border-dashed border-zinc-150 w-full pb-1 flex justify-between">
                <span>150</span>
              </div>
              <div className="flex justify-between">
                <span>0</span>
              </div>
            </div>

            {/* Channels columns block */}
            <div className="absolute bottom-8 left-14 right-2 top-0 flex justify-around items-end">
              {/* Jul */}
              <div className="flex flex-col items-center group relative w-20">
                <div className="w-12 bg-[#8b5cf6] rounded-t-md transition-all duration-500 hover:brightness-110" style={{ height: `${(320 / 600) * 140}px` }} />
                <span className="text-[10px] font-bold text-zinc-400 mt-2">Jul</span>
              </div>

              {/* Aug */}
              <div className="flex flex-col items-center group relative w-20">
                <div className="w-12 bg-[#8b5cf6] rounded-t-md transition-all duration-500 hover:brightness-110" style={{ height: `${(360 / 600) * 140}px` }} />
                <span className="text-[10px] font-bold text-zinc-400 mt-2">Aug</span>
              </div>

              {/* Sep */}
              <div className="flex flex-col items-center group relative w-20">
                <div className="w-12 bg-[#8b5cf6] rounded-t-md transition-all duration-500 hover:brightness-110" style={{ height: `${(410 / 600) * 140}px` }} />
                <span className="text-[10px] font-bold text-zinc-400 mt-2">Sep</span>
              </div>

              {/* Oct */}
              <div className="flex flex-col items-center group relative w-20">
                <div className="w-12 bg-[#8b5cf6] rounded-t-md transition-all duration-500 hover:brightness-110" style={{ height: `${(430 / 600) * 140}px` }} />
                <span className="text-[10px] font-bold text-zinc-400 mt-2">Oct</span>
              </div>

              {/* Nov */}
              <div className="flex flex-col items-center group relative w-20">
                <div className="w-12 bg-[#8b5cf6] rounded-t-md transition-all duration-500 hover:brightness-110" style={{ height: `${(480 / 600) * 140}px` }} />
                <span className="text-[10px] font-bold text-zinc-400 mt-2">Nov</span>
              </div>

              {/* Dec */}
              <div className="flex flex-col items-center group relative w-20">
                <div className="w-12 bg-[#8b5cf6] rounded-t-md transition-all duration-500 hover:brightness-110" style={{ height: `${(530 / 600) * 140}px` }} />
                <span className="text-[10px] font-bold text-zinc-400 mt-2">Dec</span>
              </div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-5 justify-center text-[10px] font-bold text-zinc-500">
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 bg-[#c5a85a] rounded-sm" />
            <span>Organic</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 bg-[#9e7b28] rounded-sm" />
            <span>Paid</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3 h-3 bg-[#8b5cf6] rounded-sm" />
            <span>Referral</span>
          </div>
        </div>
      </div>
    </div>
  );
}
