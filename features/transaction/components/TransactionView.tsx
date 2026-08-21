"use client";

import { useEffect, useState } from "react";
import { getTransactions, getTransactionStats, Transaction, TransactionStats } from "../services/transactionService";
import { LuSearch } from "react-icons/lu";
import { 
  FiEye, 
  FiFileText, 
  FiRefreshCw, 
  FiDownload, 
  FiDollarSign, 
  FiAlertCircle, 
  FiClock, 
  FiArrowUpRight, 
  FiArrowDownRight 
} from "react-icons/fi";

export default function TransactionView() {
  const [txns, setTxns] = useState<Transaction[]>([]);
  const [stats, setStats] = useState<TransactionStats>({
    totalCollected: 0,
    failedCount: 0,
    refundedAmount: 0,
    pendingCount: 0,
  });
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("All");

  const loadTransactions = async () => {
    setLoading(true);
    try {
      const [txnsData, statsData] = await Promise.all([
        getTransactions(search, statusFilter),
        getTransactionStats(),
      ]);
      setTxns(txnsData);
      setStats(statsData);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    const delayDebounce = setTimeout(() => {
      loadTransactions();
    }, 250);
    return () => clearTimeout(delayDebounce);
  }, [search, statusFilter]);

  const handleExport = () => {
    alert("Exporting transactional logs to CSV format...");
  };

  const handleSync = () => {
    alert("Synchronizing financial records with payment processor...");
    loadTransactions();
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-950">Transactions</h2>
          <p className="text-xs font-semibold text-zinc-400 mt-1">
            Financial activity and payment records
          </p>
        </div>
        <div className="flex items-center gap-3 self-start sm:self-auto">
          <button
            onClick={handleExport}
            className="flex items-center gap-1.5 border border-zinc-200/80 hover:bg-zinc-50 text-zinc-500 hover:text-zinc-800 px-3.5 py-2 rounded-xl text-xs font-bold transition-all"
          >
            <FiDownload size={14} />
            <span>Export</span>
          </button>
          <button
            onClick={handleSync}
            className="flex items-center gap-1.5 border border-zinc-200/80 hover:bg-zinc-50 text-zinc-500 hover:text-zinc-800 px-3.5 py-2 rounded-xl text-xs font-bold transition-all"
          >
            <FiRefreshCw size={14} />
            <span>Sync</span>
          </button>
        </div>
      </div>

      {/* Metric Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Total Collected */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex flex-col justify-between h-36 hover:shadow-md transition-shadow duration-300">
          <div className="flex items-start justify-between">
            <div className="p-3 rounded-xl bg-[#edfbf4] text-[#38c186] shrink-0">
              <FiDollarSign size={18} />
            </div>
            <div className="flex items-center gap-0.5 text-[#38c186] font-bold text-xs">
              <FiArrowUpRight size={14} />
              <span>14.2%</span>
            </div>
          </div>
          <div className="mt-3">
            <h4 className="text-lg font-black text-zinc-950 tracking-tight">${stats.totalCollected.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</h4>
            <div className="flex items-center justify-between mt-1">
              <p className="text-[10px] font-bold text-zinc-400">Total Collected</p>
              <p className="text-[10px] font-bold text-[#c5a85a]">This month</p>
            </div>
          </div>
        </div>

        {/* Card 2: Failed Payments */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex flex-col justify-between h-36 hover:shadow-md transition-shadow duration-300">
          <div className="flex items-start justify-between">
            <div className="p-3 rounded-xl bg-red-50 text-red-500 shrink-0">
              <FiAlertCircle size={18} />
            </div>
            <div className="flex items-center gap-0.5 text-red-500 font-bold text-xs">
              <FiArrowDownRight size={14} />
              <span>{stats.failedCount} today</span>
            </div>
          </div>
          <div className="mt-3">
            <h4 className="text-lg font-black text-zinc-950 tracking-tight">{stats.failedCount}</h4>
            <div className="flex items-center justify-between mt-1">
              <p className="text-[10px] font-bold text-zinc-400">Failed Payments</p>
              <p className="text-[10px] font-bold text-[#c5a85a]">Needs attention</p>
            </div>
          </div>
        </div>

        {/* Card 3: Refunds Issued */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex flex-col justify-between h-36 hover:shadow-md transition-shadow duration-300">
          <div className="flex items-start">
            <div className="p-3 rounded-xl bg-blue-50 text-blue-500 shrink-0">
              <FiRefreshCw size={18} />
            </div>
          </div>
          <div className="mt-3">
            <h4 className="text-lg font-black text-zinc-950 tracking-tight">${stats.refundedAmount.toFixed(2)}</h4>
            <div className="flex items-center justify-between mt-1">
              <p className="text-[10px] font-bold text-zinc-400">Refunds Issued</p>
              <p className="text-[10px] font-bold text-[#c5a85a]">processed</p>
            </div>
          </div>
        </div>

        {/* Card 4: Pending */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex flex-col justify-between h-36 hover:shadow-md transition-shadow duration-300">
          <div className="flex items-start">
            <div className="p-3 rounded-xl bg-amber-50 text-amber-500 shrink-0">
              <FiClock size={18} />
            </div>
          </div>
          <div className="mt-3">
            <h4 className="text-lg font-black text-zinc-950 tracking-tight">{stats.pendingCount}</h4>
            <div className="flex items-center justify-between mt-1">
              <p className="text-[10px] font-bold text-zinc-400">Pending</p>
              <p className="text-[10px] font-bold text-[#c5a85a]">Awaiting confirmation</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Capsule Bar */}
      <div className="flex flex-col xl:flex-row items-center justify-between gap-4 bg-white p-4 rounded-3xl border border-zinc-200/50 shadow-sm">
        {/* Search */}
        <div className="relative w-full xl:w-80">
          <LuSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
          <input
            type="text"
            placeholder="Search transactions..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-11 pr-4 py-2.5 text-sm bg-zinc-100/70 border border-transparent rounded-2xl focus:outline-none focus:border-[#e0b343] focus:bg-white transition-all font-semibold placeholder-zinc-400 text-zinc-800"
          />
        </div>

        {/* Filter Pill Segments */}
        <div className="flex items-center bg-zinc-50 border border-zinc-100 rounded-xl p-1 shrink-0 self-start xl:self-auto">
          {["All", "Successful", "Failed", "Refunded", "Pending"].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all ${
                statusFilter === status
                  ? "bg-[#e0b343] text-zinc-950 shadow-sm"
                  : "text-zinc-500 hover:text-zinc-800"
              }`}
            >
              {status}
            </button>
          ))}
        </div>
      </div>

      {/* Transactions Data Table */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="h-16 bg-zinc-50 rounded-2xl border border-zinc-200/50" />
          ))}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-zinc-200/50 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[1000px]">
              <thead>
                <tr className="border-b border-zinc-100 text-zinc-400 text-xs font-bold">
                  <th className="px-6 py-4 font-semibold">Transaction ID</th>
                  <th className="px-6 py-4 font-semibold">User</th>
                  <th className="px-6 py-4 font-semibold">Plan</th>
                  <th className="px-6 py-4 font-semibold">Method</th>
                  <th className="px-6 py-4 font-semibold">Amount</th>
                  <th className="px-6 py-4 font-semibold">Tax</th>
                  <th className="px-6 py-4 font-semibold">Date</th>
                  <th className="px-6 py-4 font-semibold">Status</th>
                  <th className="px-6 py-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-150/40">
                {txns.map((txn) => (
                  <tr key={txn.id} className="hover:bg-zinc-50/20 transition-colors group">
                    {/* Transaction ID */}
                    <td className="px-6 py-4 whitespace-nowrap text-xs font-bold text-[#c5a85a]">
                      {txn.id}
                    </td>

                    {/* User */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-zinc-900">
                      {txn.user}
                    </td>

                    {/* Plan */}
                    <td className="px-6 py-4 whitespace-nowrap text-xs font-semibold text-zinc-400">
                      {txn.plan}
                    </td>

                    {/* Method */}
                    <td className="px-6 py-4 whitespace-nowrap text-xs font-semibold text-zinc-400">
                      {txn.method}
                    </td>

                    {/* Amount */}
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-bold text-[#38c186]">
                      ${txn.amount.toFixed(2)}
                    </td>

                    {/* Tax */}
                    <td className="px-6 py-4 whitespace-nowrap text-xs font-semibold text-zinc-400">
                      ${txn.tax.toFixed(2)}
                    </td>

                    {/* Date */}
                    <td className="px-6 py-4 whitespace-nowrap text-xs font-semibold text-zinc-400">
                      {txn.date}
                    </td>

                    {/* Status badge */}
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span
                        className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold ${
                          txn.status === "Successful"
                            ? "bg-[#edfbf4] text-[#38c186]"
                            : txn.status === "Failed"
                              ? "bg-red-50 text-red-500 border border-red-100/50"
                              : txn.status === "Refunded"
                                ? "bg-[#edf2fe] text-[#4f46e5] border border-[#indigo-100]/50"
                                : "bg-amber-50 text-amber-600 border border-amber-100/50"
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            txn.status === "Successful"
                              ? "bg-[#38c186]"
                              : txn.status === "Failed"
                                ? "bg-red-500"
                                : txn.status === "Refunded"
                                  ? "bg-[#4f46e5]"
                                  : "bg-amber-500"
                          }`}
                        />
                        <span>{txn.status}</span>
                      </span>
                    </td>

                    {/* Actions */}
                    <td className="px-6 py-4 whitespace-nowrap text-right">
                      <div className="flex items-center justify-end gap-2.5">
                        <button
                          onClick={() => alert(`Reviewing transaction ${txn.id}...`)}
                          className="p-1.5 text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 rounded-lg transition-all"
                          title="Preview"
                        >
                          <FiEye size={15} />
                        </button>
                        <button
                          onClick={() => alert(`Downloading PDF receipt for ${txn.id}...`)}
                          className="p-1.5 text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 rounded-lg transition-all"
                          title="Receipt"
                        >
                          <FiFileText size={15} />
                        </button>
                        {txn.status === "Successful" && (
                          <button
                            onClick={() => alert(`Re-processing transaction ${txn.id}...`)}
                            className="p-1.5 text-zinc-400 hover:text-zinc-800 hover:bg-zinc-100 rounded-lg transition-all"
                            title="Retry"
                          >
                            <FiRefreshCw size={14} className="group-hover:rotate-45 transition-transform duration-300" />
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
