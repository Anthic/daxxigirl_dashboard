import { apiClient } from "@/services/apiClient";

export interface SubscriptionPlan {
  id: string;
  name: string;
  description?: string;
  price: number;
  monthlyPrice: number;
  yearlyPrice: number;
  currency?: string;
  subscriptionType: "MONTHLY" | "QUARTERLY" | "YEARLY";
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
      description: p.description || `${p.planName} Plan`,
      price: p.price,
      monthlyPrice: p.price,
      yearlyPrice: parseFloat((p.price * 10).toFixed(2)),
      currency: p.currency || "usd",
      subscriptionType: p.subscriptionType || "MONTHLY",
      features: Array.isArray(p.feature) ? p.feature : ["Full Access"],
      activeMembers: 0,
      revenue: `$${p.price.toFixed(0)}`,
      revenueVal: p.price,
      bestValue:
        p.planName.toLowerCase().includes("premium") ||
        p.planName.toLowerCase().includes("vip") ||
        p.planName.toLowerCase().includes("pro"),
    }));
  }

  return [];
};

export const createSubscriptionPlan = async (payload: {
  name: string;
  description?: string;
  price: number;
  subscriptionType: "MONTHLY" | "QUARTERLY" | "YEARLY";
  currency?: string;
  features: string[];
}): Promise<SubscriptionPlan> => {
  const response = await apiClient.post<{ statusCode: number; success: boolean; data: any }>("/subscriptions", {
    planName: payload.name,
    description: payload.description || `${payload.name} Subscription Plan`,
    price: payload.price,
    currency: payload.currency || "usd",
    subscriptionType: payload.subscriptionType,
    feature: payload.features,
  });

  const created = response.data?.data;
  return {
    id: created.id,
    name: created.planName,
    description: created.description,
    price: created.price,
    monthlyPrice: created.price,
    yearlyPrice: parseFloat((created.price * 10).toFixed(2)),
    currency: created.currency || "usd",
    subscriptionType: created.subscriptionType,
    features: Array.isArray(created.feature) ? created.feature : [],
    activeMembers: 0,
    revenue: `$${created.price}`,
    revenueVal: created.price,
  };
};

export const updateSubscriptionPlan = async (
  id: string,
  payload: {
    name?: string;
    description?: string;
    price?: number;
    subscriptionType?: "MONTHLY" | "QUARTERLY" | "YEARLY";
    currency?: string;
    features?: string[];
  }
): Promise<SubscriptionPlan> => {
  const response = await apiClient.patch<{ statusCode: number; success: boolean; data: any }>(`/subscriptions/${id}`, {
    ...(payload.name && { planName: payload.name }),
    ...(payload.description !== undefined && { description: payload.description }),
    ...(payload.price !== undefined && { price: payload.price }),
    ...(payload.subscriptionType && { subscriptionType: payload.subscriptionType }),
    ...(payload.currency && { currency: payload.currency }),
    ...(payload.features && { feature: payload.features }),
  });

  const updated = response.data?.data;
  return {
    id: updated.id,
    name: updated.planName,
    description: updated.description,
    price: updated.price,
    monthlyPrice: updated.price,
    yearlyPrice: parseFloat((updated.price * 10).toFixed(2)),
    currency: updated.currency || "usd",
    subscriptionType: updated.subscriptionType,
    features: Array.isArray(updated.feature) ? updated.feature : [],
    activeMembers: 0,
    revenue: `$${updated.price}`,
    revenueVal: updated.price,
  };
};

export const deleteSubscriptionPlan = async (id: string): Promise<boolean> => {
  await apiClient.delete(`/subscriptions/${id}`);
  return true;
};
