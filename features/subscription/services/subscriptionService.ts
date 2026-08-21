import { apiClient } from "@/services/apiClient";

export interface SubscriptionPlan {
  id: string;
  name: string;
  monthlyPrice: number;
  yearlyPrice: number;
  features: string[];
  activeMembers: number;
  revenue: string;
  revenueVal: number;
  bestValue?: boolean;
}

export const getSubscriptionPlans = async (): Promise<SubscriptionPlan[]> => {
  const response = await apiClient.get<{ statusCode: number; success: boolean; data: any[] }>("/subscriptions");
  const plans = response.data?.data;

  if (Array.isArray(plans) && plans.length > 0) {
    return plans.map((p: any) => ({
      id: p.id,
      name: p.planName,
      monthlyPrice: p.price,
      yearlyPrice: parseFloat((p.price * 10).toFixed(2)),
      features: Array.isArray(p.feature) ? p.feature : ["Full Access"],
      activeMembers: 0,
      revenue: `$${p.price.toFixed(0)}`,
      revenueVal: p.price,
      bestValue: p.planName.toLowerCase().includes("premium") || p.planName.toLowerCase().includes("pro"),
    }));
  }

  return [];
};

export const createSubscriptionPlan = async (
  plan: Omit<SubscriptionPlan, "id" | "activeMembers" | "revenue" | "revenueVal">
): Promise<SubscriptionPlan> => {
  const response = await apiClient.post<{ statusCode: number; success: boolean; data: any }>("/subscriptions", {
    planName: plan.name,
    description: `${plan.name} Subscription Plan`,
    price: plan.monthlyPrice,
    currency: "usd",
    subscriptionType: "MONTHLY",
    feature: plan.features,
  });

  const created = response.data?.data;
  return {
    id: created.id,
    name: created.planName,
    monthlyPrice: created.price,
    yearlyPrice: parseFloat((created.price * 10).toFixed(2)),
    features: Array.isArray(created.feature) ? created.feature : [],
    activeMembers: 0,
    revenue: `$${created.price}`,
    revenueVal: created.price,
  };
};

export const deleteSubscriptionPlan = async (id: string): Promise<boolean> => {
  await apiClient.delete(`/subscriptions/${id}`);
  return true;
};
