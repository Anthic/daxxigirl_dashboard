import { simulateApiCall } from "@/services/apiClient";

export interface SubscriptionPlan {
  id: string;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  features: string[];
  activeMembers: number;
  revenue: string; // e.g. "84K"
  revenueVal: number; // e.g. 84000
  bestValue?: boolean;
}

let mockPlans: SubscriptionPlan[] = [
  {
    id: "sub-1",
    name: "Basic",
    monthlyPrice: 9.99,
    yearlyPrice: 99.99,
    features: ["HD Streaming", "1 Device", "10 Downloads/mo", "Standard Support"],
    activeMembers: 8420,
    revenue: "84K",
    revenueVal: 84000,
  },
  {
    id: "sub-2",
    name: "Standard",
    monthlyPrice: 19.99,
    yearlyPrice: 199.99,
    features: ["Full HD Streaming", "3 Devices", "30 Downloads/mo", "Priority Support", "Early Access"],
    activeMembers: 10820,
    revenue: "216K",
    revenueVal: 216000,
  },
  {
    id: "sub-3",
    name: "Premium",
    monthlyPrice: 39.99,
    yearlyPrice: 399.99,
    features: [
      "4K + HDR Streaming",
      "6 Devices",
      "Unlimited Downloads",
      "VIP Support",
      "Early Access",
      "Exclusive Content",
    ],
    activeMembers: 8640,
    revenue: "345K",
    revenueVal: 345000,
  },
  {
    id: "sub-4",
    name: "Enterprise",
    monthlyPrice: 99.99,
    yearlyPrice: 999.99,
    features: [
      "8K Streaming",
      "Unlimited Devices",
      "Unlimited Downloads",
      "Dedicated Manager",
      "API Access",
      "White Label",
      "Analytics Dashboard",
    ],
    activeMembers: 3480,
    revenue: "348K",
    revenueVal: 348000,
    bestValue: true,
  },
];

export const getSubscriptionPlans = async (): Promise<SubscriptionPlan[]> => {
  return simulateApiCall(mockPlans, 200);
};

export const createSubscriptionPlan = async (plan: Omit<SubscriptionPlan, "id" | "activeMembers" | "revenue" | "revenueVal">): Promise<SubscriptionPlan> => {
  const newPlan: SubscriptionPlan = {
    ...plan,
    id: `sub-${Date.now()}`,
    activeMembers: 0,
    revenue: "0K",
    revenueVal: 0,
  };
  mockPlans = [...mockPlans, newPlan];
  return simulateApiCall(newPlan, 200);
};
