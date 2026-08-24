"use client";

import { useEffect, useState } from "react";
import { 
  getSubscriptionPlans, 
  createSubscriptionPlan, 
  updateSubscriptionPlan,
  deleteSubscriptionPlan,
  SubscriptionPlan 
} from "../services/subscriptionService";
import { LuPlus, LuLoader, LuTrash2, LuCheck, LuSparkles } from "react-icons/lu";
import { FiX, FiAward, FiCopy, FiEdit2 } from "react-icons/fi";
import { toast } from "sonner";

export default function SubscriptionView() {
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal State (Create / Edit)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [planName, setPlanName] = useState("");
  const [description, setDescription] = useState("");
  const [price, setPrice] = useState("29.99");
  const [subscriptionType, setSubscriptionType] = useState<"MONTHLY" | "QUARTERLY" | "YEARLY">("MONTHLY");
  
  // Dynamic Line-by-Line Feature List
  const [features, setFeatures] = useState<string[]>([]);
  const [featureInput, setFeatureInput] = useState("");

  const [submitting, setSubmitting] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  const loadPlans = async () => {
    setLoading(true);
    try {
      const data = await getSubscriptionPlans();
      setPlans(data);
    } catch (e: any) {
      console.error(e);
      toast.error("Failed to load subscription plans from backend");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPlans();
  }, []);

  // Open Create Modal
  const handleOpenCreate = () => {
    setEditingPlanId(null);
    setPlanName("");
    setDescription("");
    setPrice("29.99");
    setSubscriptionType("MONTHLY");
    setFeatures([
      "Full library access",
      "4K Ultra HD streaming",
      "2 simultaneous devices",
      "Cancel anytime",
      "Discreet billing"
    ]);
    setFeatureInput("");
    setIsModalOpen(true);
  };

  // Open Edit Modal
  const handleOpenEdit = (plan: SubscriptionPlan) => {
    setEditingPlanId(plan.id);
    setPlanName(plan.name);
    setDescription(plan.description || `${plan.name} Plan`);
    setPrice(String(plan.price));
    setSubscriptionType(plan.subscriptionType || "MONTHLY");
    setFeatures(Array.isArray(plan.features) && plan.features.length > 0 ? plan.features : ["Full library access"]);
    setFeatureInput("");
    setIsModalOpen(true);
  };

  // Add Feature line
  const handleAddFeature = () => {
    const trimmed = featureInput.trim();
    if (!trimmed) return;
    if (features.includes(trimmed)) {
      toast.info("Feature already added in the list");
      return;
    }
    setFeatures([...features, trimmed]);
    setFeatureInput("");
  };

  // Remove Feature line
  const handleRemoveFeature = (index: number) => {
    setFeatures(features.filter((_, idx) => idx !== index));
  };

  // Quick Paste multi-line features
  const handlePasteFeatures = (e: React.ClipboardEvent<HTMLInputElement>) => {
    const pasteData = e.clipboardData.getData("text");
    if (pasteData.includes("\n")) {
      e.preventDefault();
      const lines = pasteData
        .split("\n")
        .map((l) => l.trim().replace(/^[-•*✓]\s*/, ""))
        .filter((l) => l.length > 0);
      if (lines.length > 0) {
        setFeatures([...features, ...lines]);
        setFeatureInput("");
        toast.success(`Added ${lines.length} features from clipboard!`);
      }
    }
  };

  // Submit Form (Create or Update)
  const handleSubmitPlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planName.trim()) {
      toast.error("Please enter a plan name");
      return;
    }

    const numPrice = parseFloat(price);
    if (isNaN(numPrice) || numPrice <= 0) {
      toast.error("Please enter a valid price greater than $0");
      return;
    }

    if (features.length === 0) {
      toast.error("Please add at least 1 feature to this plan");
      return;
    }

    setSubmitting(true);
    try {
      if (editingPlanId) {
        // Update existing plan
        await updateSubscriptionPlan(editingPlanId, {
          name: planName.trim(),
          description: description.trim() || `${planName} Subscription Plan`,
          price: numPrice,
          subscriptionType,
          currency: "usd",
          features,
        });
        toast.success(`Plan "${planName}" updated successfully!`);
      } else {
        // Create new plan
        await createSubscriptionPlan({
          name: planName.trim(),
          description: description.trim() || `${planName} Subscription Plan`,
          price: numPrice,
          subscriptionType,
          currency: "usd",
          features,
        });
        toast.success(`New plan "${planName}" created successfully!`);
      }

      setIsModalOpen(false);
      loadPlans();
    } catch (err: any) {
      console.error(err);
      const errMsg = err?.response?.data?.message || err?.message || "Failed to save subscription plan";
      toast.error(errMsg);
    } finally {
      setSubmitting(false);
    }
  };

  // Clone Plan
  const handleClone = async (plan: SubscriptionPlan) => {
    try {
      await createSubscriptionPlan({
        name: `${plan.name} (Copy)`,
        description: plan.description || `${plan.name} Plan`,
        price: plan.price,
        subscriptionType: plan.subscriptionType || "MONTHLY",
        currency: "usd",
        features: plan.features || ["Full library access"],
      });
      toast.success(`Cloned ${plan.name} plan successfully!`);
      loadPlans();
    } catch (err: any) {
      toast.error("Failed to clone plan");
    }
  };

  // Delete Plan
  const handleDelete = async (id: string, name: string) => {
    setDeletingId(id);
    try {
      await deleteSubscriptionPlan(id);
      setPlans((prev) => prev.filter((p) => p.id !== id));
      toast.success(`Plan "${name}" removed successfully!`);
    } catch (err: any) {
      console.error(err);
      toast.error("Failed to delete plan. It may have active subscriptions.");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-8">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-950">Subscription Plans</h2>
          <p className="text-xs font-semibold text-zinc-400 mt-1">
            Manage live pricing tiers, features list, and membership packages
          </p>
        </div>
        <button
          onClick={handleOpenCreate}
          className="flex items-center gap-1.5 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 px-4 py-2.5 rounded-xl text-xs font-bold transition-all shadow-md shadow-[rgba(197,168,90,0.1)] self-start sm:self-auto cursor-pointer"
        >
          <LuPlus size={16} />
          <span>Create New Plan</span>
        </button>
      </div>

      {/* Subscription Cards Grid */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-pulse">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="bg-white rounded-3xl border border-zinc-200/50 h-[420px]" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {plans.map((plan) => {
            const isPremium = plan.name.toLowerCase().includes("premium") || plan.name.toLowerCase().includes("vip");
            const billingPeriod =
              plan.subscriptionType === "YEARLY"
                ? "/yr"
                : plan.subscriptionType === "QUARTERLY"
                ? "/qtr"
                : "/mo";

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
                  <div className="absolute top-4 right-4 bg-[#e0b343] text-zinc-950 text-[10px] font-extrabold px-3 py-1 rounded-full shadow-sm select-none flex items-center gap-1">
                    <LuSparkles size={10} />
                    <span>Popular</span>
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

                  {/* Pricing */}
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-black text-zinc-950">${plan.price}</span>
                    <span className="text-xs font-bold text-zinc-400">{billingPeriod}</span>
                  </div>

                  {/* Description Subtext */}
                  <p className="text-[11px] font-medium text-zinc-400 mt-1 line-clamp-1">
                    {plan.description || `${plan.name} membership plan`}
                  </p>

                  {/* Divider */}
                  <div className="my-5 border-b border-zinc-100/80" />

                  {/* Features List */}
                  <ul className="space-y-3">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2.5 text-xs font-semibold text-zinc-600">
                        <LuCheck className={`mt-0.5 shrink-0 ${isPremium ? "text-[#c5a85a]" : "text-[#38c186]"}`} size={14} />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Bottom Actions Row */}
                <div className="mt-8 pt-5 border-t border-zinc-100/80 flex flex-col gap-3">
                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      onClick={() => handleOpenEdit(plan)}
                      className="flex-1 py-2 rounded-xl text-xs font-bold transition-all text-center bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 shadow-sm flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <FiEdit2 size={13} />
                      <span>Edit Plan</span>
                    </button>
                    <button
                      onClick={() => handleClone(plan)}
                      className="p-2 text-zinc-400 hover:text-zinc-700 rounded-lg hover:bg-zinc-100 transition-all shrink-0 cursor-pointer"
                      title="Clone Plan"
                    >
                      <FiCopy size={15} />
                    </button>
                    <button
                      disabled={deletingId === plan.id}
                      onClick={() => handleDelete(plan.id, plan.name)}
                      className="p-2 text-zinc-400 hover:text-red-500 rounded-lg hover:bg-red-50 transition-all shrink-0 cursor-pointer disabled:opacity-40"
                      title="Delete Plan"
                    >
                      <LuTrash2 size={15} />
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
        <h3 className="text-base font-bold text-zinc-950">Plan Price Comparison</h3>

        {/* Bar Chart */}
        <div className="w-full overflow-x-auto">
          <div className="min-w-[600px] h-[240px] relative px-4">
            <div className="absolute inset-0 flex flex-col justify-between text-[10px] font-bold text-zinc-400/80 pointer-events-none pb-8 pl-10 pr-2">
              <div className="border-b border-dashed border-zinc-150 w-full pb-1 flex justify-between">
                <span>$100+</span>
              </div>
              <div className="border-b border-dashed border-zinc-150 w-full pb-1 flex justify-between">
                <span>$50</span>
              </div>
              <div className="border-b border-dashed border-zinc-150 w-full pb-1 flex justify-between">
                <span>$25</span>
              </div>
              <div className="border-b border-dashed border-zinc-150 w-full pb-1 flex justify-between">
                <span>$0</span>
              </div>
            </div>

            <div className="absolute bottom-8 left-14 right-2 top-0 flex justify-around items-end">
              {plans.map((p) => {
                const heightVal = Math.max(30, Math.min(160, (p.price / 100) * 160));
                return (
                  <div key={p.id} className="flex flex-col items-center group relative w-24">
                    <div className="absolute -top-10 bg-zinc-950 text-white text-[10px] font-bold py-1 px-2.5 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none shadow-md z-10 whitespace-nowrap">
                      ${p.price} ({p.subscriptionType || "MONTHLY"})
                    </div>
                    <div
                      className="w-16 bg-[#b89535] rounded-t-lg transition-all duration-500 hover:brightness-110"
                      style={{ height: `${heightVal}px` }}
                    />
                    <span className="text-[11px] font-bold text-zinc-400 mt-2 truncate max-w-[90px]">
                      {p.name}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Dark Theme Modal (Create / Edit Plan with Interactive Line-by-Line Feature List) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-zinc-950 border border-zinc-800 rounded-3xl p-6 md:p-8 w-full max-w-xl shadow-2xl relative text-left max-h-[90vh] overflow-y-auto">
            
            {/* Close Button */}
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-6 right-6 text-zinc-500 hover:text-white transition-colors cursor-pointer"
            >
              <FiX size={18} />
            </button>

            <div className="flex items-center gap-2 mb-1">
              <span className="w-2 h-2 rounded-full bg-[#e0b343]" />
              <h3 className="text-base font-bold text-white">
                {editingPlanId ? "Edit Subscription Plan" : "Create New Subscription Plan"}
              </h3>
            </div>
            <p className="text-xs text-zinc-400 mb-6 font-medium">
              Configure pricing, billing interval, and line-by-line membership features.
            </p>
            
            <form onSubmit={handleSubmitPlan} className="space-y-5">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Plan Name */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-300">Plan Name *</label>
                  <input
                    type="text"
                    placeholder="e.g. VIP Premium Pass"
                    value={planName}
                    onChange={(e) => setPlanName(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 px-3.5 focus:outline-none focus:border-[#e0b343] text-xs font-semibold text-white placeholder-zinc-600 transition-colors"
                    required
                  />
                </div>

                {/* Billing Type */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-300">Billing Interval *</label>
                  <select
                    value={subscriptionType}
                    onChange={(e) => setSubscriptionType(e.target.value as any)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 px-3.5 focus:outline-none focus:border-[#e0b343] text-xs font-semibold text-white transition-colors cursor-pointer"
                  >
                    <option value="MONTHLY">Monthly ($ / month)</option>
                    <option value="QUARTERLY">Quarterly ($ / 3 months)</option>
                    <option value="YEARLY">Yearly ($ / year)</option>
                  </select>
                </div>

                {/* Price */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-300">Price (USD $) *</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="29.99"
                    value={price}
                    onChange={(e) => setPrice(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 px-3.5 focus:outline-none focus:border-[#e0b343] text-xs font-semibold text-white placeholder-zinc-600 transition-colors"
                    required
                  />
                </div>

                {/* Description */}
                <div className="flex flex-col gap-1.5">
                  <label className="text-xs font-bold text-zinc-300">Description</label>
                  <input
                    type="text"
                    placeholder="Short description..."
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="w-full bg-zinc-900 border border-zinc-800 rounded-xl py-2.5 px-3.5 focus:outline-none focus:border-[#e0b343] text-xs font-semibold text-white placeholder-zinc-600 transition-colors"
                  />
                </div>
              </div>

              {/* Interactive Line-by-Line Feature List Builder */}
              <div className="flex flex-col gap-2 pt-2 border-t border-zinc-900">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-zinc-300">
                    Plan Features ({features.length}) *
                  </label>
                  <span className="text-[10px] text-zinc-500 font-medium">
                    Type and press Enter or click Add
                  </span>
                </div>

                {/* Input Row */}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="e.g. 4K Ultra HD streaming"
                    value={featureInput}
                    onChange={(e) => setFeatureInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        handleAddFeature();
                      }
                    }}
                    onPaste={handlePasteFeatures}
                    className="flex-grow bg-zinc-900 border border-zinc-800 rounded-xl py-2 px-3.5 focus:outline-none focus:border-[#e0b343] text-xs font-semibold text-white placeholder-zinc-600 transition-colors"
                  />
                  <button
                    type="button"
                    onClick={handleAddFeature}
                    className="px-4 py-2 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 rounded-xl text-xs font-bold transition-all shrink-0 cursor-pointer shadow-sm"
                  >
                    + Add
                  </button>
                </div>

                {/* Active Features List (Line by Line with delete) */}
                <div className="flex flex-col gap-1.5 mt-2 max-h-48 overflow-y-auto pr-1">
                  {features.map((feat, idx) => (
                    <div
                      key={idx}
                      className="flex items-center justify-between bg-zinc-900/80 border border-zinc-800/90 rounded-lg px-3 py-1.5 text-xs font-medium text-zinc-200"
                    >
                      <div className="flex items-center gap-2 truncate">
                        <span className="text-[#e0b343] text-xs font-black">✓</span>
                        <span className="truncate">{feat}</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => handleRemoveFeature(idx)}
                        className="text-zinc-500 hover:text-red-400 p-1 transition-colors cursor-pointer"
                        title="Remove feature"
                      >
                        <FiX size={13} />
                      </button>
                    </div>
                  ))}

                  {features.length === 0 && (
                    <div className="text-center py-4 text-xs text-zinc-600 bg-zinc-900/30 rounded-xl border border-zinc-900 border-dashed">
                      No features added yet. Type above to add line-by-line.
                    </div>
                  )}
                </div>
              </div>

              {/* Form Actions */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-zinc-900">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="border border-zinc-800 hover:bg-zinc-900 text-zinc-400 hover:text-white px-4 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="flex items-center gap-1.5 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 px-5 py-2.5 rounded-xl text-xs font-black transition-all shadow-md shadow-[rgba(197,168,90,0.1)] cursor-pointer disabled:opacity-40"
                >
                  {submitting ? (
                    <>
                      <LuLoader size={14} className="animate-spin" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <LuCheck size={14} />
                      <span>{editingPlanId ? "Update Plan" : "Create Plan"}</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
