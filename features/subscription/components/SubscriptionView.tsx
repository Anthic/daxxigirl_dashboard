"use client";

import { useEffect, useState } from "react";
import { getSubscriptionPlans, createSubscriptionPlan, SubscriptionPlan } from "../services/subscriptionService";
import { LuPlus, LuLoader } from "react-icons/lu";
import { FiX, FiCheck, FiAward, FiCopy, FiTrash2 } from "react-icons/fi";

export default function SubscriptionView() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [planName, setPlanName] = useState("");
  const [description, setDescription] = useState("");
  const [monthlyPrice, setMonthlyPrice] = useState("29.99");
  const [yearlyPrice, setYearlyPrice] = useState("299.99");
  const [featuresText, setFeaturesText] = useState("");
  const [isActive, setIsActive] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadPlans = async () => {
    setLoading(true);
    try {
      const data = await getSubscriptionPlans();
      setPlans(data);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  const handleCreateSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planName.trim()) return;

    setSubmitting(true);
    try {
      const feats = featuresText
        .split("\n")
        .map((f) => f.trim())
        .filter((f) => f.length > 0);

      await createSubscriptionPlan({
        name: planName,
        monthlyPrice: parseFloat(monthlyPrice) || 0,
        yearlyPrice: parseFloat(yearlyPrice) || 0,
        features: feats.length > 0 ? feats : ["HD Streaming", "Standard Support"],
      });

      // Reset
      setPlanName("");
      setDescription("");
      setMonthlyPrice("29.99");
      setYearlyPrice("299.99");
      setFeaturesText("");
      setIsActive(true);
      setIsModalOpen(false);
      loadPlans();
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  const handleClone = (plan: SubscriptionPlan) => {
    alert(`Cloning ${plan.name} plan...`);
  };

  const handleDelete = (id: string) => {
    if (confirm("Are you sure you want to delete this subscription plan?")) {
      setPlans(plans.filter((p) => p.id !== id));
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-950">Subscription Plans</h2>
          <p className="text-xs font-semibold text-zinc-400 mt-1">
            Manage pricing tiers and membership features
          </p>
        </div>
        <button
          onClick={() => setIsModalOpen(true)}
          className="flex items-center gap-1.5 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-[rgba(197,168,90,0.1)] self-start sm:self-auto"
        >
          <LuPlus size={16} />
          <span>Create Plan</span>
        </button>
      </div>

      {/* Subscription Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-3xl border border-zinc-200/50 h-[420px]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {plans.map((plan) => {
            const isPremium = plan.name.toLowerCase() === "premium";
            return (
              <div
                key={plan.id}
                className={`rounded-3xl border p-6 flex flex-col justify-between hover:shadow-md transition-all duration-300 relative ${
                  isPremium
                    ? "bg-[#fcfbf9] border-[#e0b343]/30 shadow-[rgba(224,179,67,0.04)_0px_8px_24px]"
                    : "bg-white border-zinc-200/50 shadow-sm"
                }`}
              >
                {/* Best Value Badge */}
                {plan.bestValue && (
                  <div className="absolute top-4 right-4 bg-[#e0b343] text-zinc-950 text-[10px] font-extrabold px-3 py-1 rounded-full shadow-sm select-none">
                    Best Value
                  </div>
                )}

                <div>
                  {/* Icon & Plan Name */}
                  <div className="flex items-center gap-2">
                    <FiAward className={isPremium ? "text-[#c5a85a]" : "text-zinc-400"} size={16} />
                    <span
                      className={`text-xs font-bold uppercase tracking-widest ${
                        isPremium ? "text-[#c5a85a]" : "text-zinc-400"
                      }`}
                    >
                      {plan.name}
                    </span>
                  </div>

                  {/* Monthly Pricing */}
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-black text-zinc-950">${plan.monthlyPrice}</span>
                    <span className="text-xs font-bold text-zinc-400">/mo</span>
                  </div>

                  {/* Yearly Subtext */}
                  <p className="text-[11px] font-bold text-zinc-400 mt-1">
                    ${plan.yearlyPrice}/yr · Save 17%
                  </p>

                  {/* Divider */}
                  <div className="my-5 border-b border-zinc-100/80" />

                  {/* Features List */}
                  <ul className="space-y-3.5">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs font-bold text-zinc-600">
                        <FiCheck className={`mt-0.5 shrink-0 ${isPremium ? "text-[#c5a85a]" : "text-[#38c186]"}`} size={14} />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Bottom Stats & Configuration */}
                <div className="mt-8 pt-5 border-t border-zinc-100/80 flex flex-col gap-4">
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-zinc-400">Active Members</span>
                    <span className={isPremium ? "text-[#c5a85a]" : "text-zinc-400"}>
                      {plan.activeMembers.toLocaleString()}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-xs font-bold">
                    <span className="text-zinc-400">Revenue</span>
                    <span className="text-[#38c186]">${plan.revenue}</span>
                  </div>

                  {/* Actions Row */}
                  <div className="flex items-center justify-between gap-3 pt-2">
                    <button
                      onClick={() => alert(`Configuring ${plan.name} Plan...`)}
                      className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all text-center ${
                        isPremium
                          ? "bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 shadow-sm"
                          : "border border-[#e0b343]/30 text-[#e0b343] hover:bg-[#e0b343]/5"
                      }`}
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleClone(plan)}
                      className="p-2 text-zinc-400 hover:text-zinc-700 rounded-lg hover:bg-zinc-50 transition-all shrink-0"
                      title="Clone Plan"
                    >
                      <FiCopy size={15} />
                    </button>
                    <button
                      onClick={() => handleDelete(plan.id)}
                      className="p-2 text-zinc-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-all shrink-0"
                      title="Delete Plan"
                    >
                      <FiTrash2 size={15} />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Plan Performance Overview Chart */}
      <div className="bg-white rounded-3xl border border-zinc-200/50 p-6 shadow-sm space-y-6">
        <h3 className="text-base font-bold text-zinc-950">Plan Performance Overview</h3>

        {/* SVG Custom Bar Chart */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[600px] h-[280px] relative px-4">
            {/* Grid background lines */}
            <div className="absolute inset-0 flex flex-col justify-between text-[10px] font-bold text-zinc-400/80 pointer-events-none pb-8 pl-10 pr-2">
              <div className="border-b border-dashed border-zinc-150 w-full pb-1 flex justify-between">
                <span>12000</span>
              </div>
              <div className="border-b border-dashed border-zinc-150 w-full pb-1 flex justify-between">
                <span>9000</span>
              </div>
              <div className="border-b border-dashed border-zinc-150 w-full pb-1 flex justify-between">
                <span>6000</span>
              </div>
              <div className="border-b border-dashed border-zinc-150 w-full pb-1 flex justify-between">
                <span>3000</span>
              </div>
              <div className="flex justify-between">
                <span>0</span>
              </div>
            </div>

            {/* Chart Columns Container */}
            <div className="absolute bottom-8 left-14 right-2 top-0 flex justify-around items-end">
              {/* Basic Plan Column */}
              <div className="flex flex-col items-center group relative w-20">
                {/* Tooltip */}
                <div className="absolute -top-12 bg-zinc-950 text-white text-[10px] font-bold py-1 px-2.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md z-10 whitespace-nowrap">
                  Members: 8,420 <br /> Revenue: $84K
                </div>
                <div className="w-16 bg-[#b89535] rounded-t-lg transition-all duration-500 hover:brightness-110" style={{ height: `${(8420 / 12000) * 190}px` }} />
                <span className="text-[11px] font-bold text-zinc-400 mt-2">Basic</span>
              </div>

              {/* Standard Plan Column */}
              <div className="flex flex-col items-center group relative w-20">
                <div className="absolute -top-12 bg-zinc-950 text-white text-[10px] font-bold py-1 px-2.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md z-10 whitespace-nowrap">
                  Members: 10,820 <br /> Revenue: $216K
                </div>
                <div className="w-16 bg-[#b89535] rounded-t-lg transition-all duration-500 hover:brightness-110" style={{ height: `${(10820 / 12000) * 190}px` }} />
                <span className="text-[11px] font-bold text-zinc-400 mt-2">Standard</span>
              </div>

              {/* Premium Plan Column */}
              <div className="flex flex-col items-center group relative w-20">
                <div className="absolute -top-12 bg-zinc-950 text-white text-[10px] font-bold py-1 px-2.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md z-10 whitespace-nowrap">
                  Members: 8,640 <br /> Revenue: $345K
                </div>
                <div className="w-16 bg-[#b89535] rounded-t-lg transition-all duration-500 hover:brightness-110" style={{ height: `${(8640 / 12000) * 190}px` }} />
                <span className="text-[11px] font-bold text-zinc-400 mt-2">Premium</span>
              </div>

              {/* Enterprise Plan Column */}
              <div className="flex flex-col items-center group relative w-20">
                <div className="absolute -top-12 bg-zinc-950 text-white text-[10px] font-bold py-1 px-2.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md z-10 whitespace-nowrap">
                  Members: 3,480 <br /> Revenue: $348K
                </div>
                <div className="w-16 bg-[#b89535] rounded-t-lg transition-all duration-500 hover:brightness-110" style={{ height: `${(3480 / 12000) * 190}px` }} />
                <span className="text-[11px] font-bold text-zinc-400 mt-2">Enterprise</span>
              </div>
            </div>
          </div>
        </div>

        {/* Legend */}
        <div className="flex items-center gap-5 justify-center text-[10px] font-bold text-zinc-500">
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 bg-[#b89535] rounded" />
            <span>Members</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-3.5 h-3.5 bg-[#dfcb94] rounded" />
            <span>Revenue ($K)</span>
          </div>
        </div>
      </div>

      {/* Dark Theme Modal Overlay */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 w-full max-w-lg shadow-2xl relative text-left">
            {/* Close Button */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 text-zinc-500 hover:text-white transition-colors"
            >
              <FiX size={18} />
            </button>

            <h3 className="text-base font-bold text-white">Create Subscription Plan</h3>
            
            <form onSubmit={handleCreateSubmit} className="mt-6 space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                {/* Plan Name */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-zinc-400">Plan Name</label>
                  <input
                    type="text"
                    placeholder="e.g. Ultimate"
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800/80 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] text-sm font-semibold text-white placeholder-zinc-600"
                    required
                  />
                </div>

                {/* Description */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-zinc-400">Description</label>
                  <input
                    type="text"
                    placeholder="Short description..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800/80 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] text-sm font-semibold text-white placeholder-zinc-600"
                  />
                </div>

                {/* Monthly Price */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-zinc-400">Monthly Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="29.99"
                    value={monthlyPrice}
                    onChange={(e) => setMonthlyPrice(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800/80 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] text-sm font-semibold text-white placeholder-zinc-600"
                    required
                  />
                </div>

                {/* Yearly Price */}
                <div className="flex flex-col gap-2">
                  <label className="text-xs font-bold text-zinc-400">Yearly Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="299.99"
                    value={yearlyPrice}
                    onChange={(e) => setYearlyPrice(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800/80 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] text-sm font-semibold text-white placeholder-[#3e3e3e]"
                    required
                  />
                </div>
              </div>

              {/* Features (one per line) */}
              <div className="flex flex-col gap-2">
                <label className="text-xs font-bold text-zinc-400">Features (one per line)</label>
                <textarea
                  placeholder="e.g. 4K Streaming&#10;Unlimited Downloads&#10;Priority Support"
                  value={featuresText}
                  onChange={(e) => setFeaturesText(e.target.value)}
                  rows={4}
                  className="w-full bg-zinc-900 border border-zinc-800/80 rounded-2xl py-2.5 px-4 focus:outline-none focus:border-[#e0b343] text-sm font-semibold text-white placeholder-zinc-600 resize-none"
                />
              </div>

              {/* Set as Active */}
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-zinc-400">Set as Active</span>
                <div
                  onClick={() => setIsActive(!isActive)}
                  className={`w-11 h-6 rounded-full flex items-center p-0.5 cursor-pointer transition-colors ${
                    isActive ? "bg-[#e0b343] justify-end" : "bg-zinc-800 justify-start"
                  }`}
                >
                  <div className="w-5 h-5 bg-white rounded-full shadow-md" />
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex items-center pt-2">
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-1.5 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-[rgba(197,168,90,0.1)]"
                >
                  {submitting ? (
                    <>
                      <LuLoader size={14} className="animate-spin" />
                      <span>Creating...</span>
                    </>
                  ) : (
                    <>
                      <LuPlus size={14} />
                      <span>Create Plan</span>
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="border border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all ml-3"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
