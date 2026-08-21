import { apiClient } from "@/services/apiClient";

export interface Transaction {
  id: string;
  user: string;
  plan: string;
  method: string;
  amount: number;
  tax: number;
  date: string;
  status: "Successful" | "Failed" | "Refunded" | "Pending";
}

export interface TransactionStats {
  totalCollected: number;
  failedCount: number;
  refundedAmount: number;
  pendingCount: number;
}

export const getTransactionStats = async (): Promise<TransactionStats> => {
  const res = await apiClient.get<{ statusCode: number; success: boolean; data: any[] }>("/subscriptions/purchases");
  const purchases = res.data?.data || [];
  
  const totalCollected = purchases
    .filter((p: any) => p.status === "ACTIVE" || p.isActive)
    .reduce((sum: number, p: any) => sum + (p.price || 0), 0);

  const failedCount = purchases.filter((p: any) => p.status === "INCOMPLETE" || p.status === "FAILED").length;
  const pendingCount = purchases.filter((p: any) => p.status === "PROCESSING" || p.status === "PENDING").length;

  return {
    totalCollected,
    failedCount,
    refundedAmount: 0,
    pendingCount,
  };
};

export const getTransactions = async (search?: string, status?: string): Promise<Transaction[]> => {
  const res = await apiClient.get<{ statusCode: number; success: boolean; data: any[] }>("/subscriptions/purchases");
  const purchases = res.data?.data;
  
  if (Array.isArray(purchases)) {
    let mapped: Transaction[] = purchases.map((p: any) => {
      const userName = [p.user?.firstName, p.user?.lastName].filter(Boolean).join(" ") || "Subscriber";
      const planName = `${p.subscription?.planName || "Plan"} ${p.subscription?.subscriptionType || ""}`.trim();
      const amount = p.price || 0;
      const statusStr: Transaction["status"] =
        p.status === "ACTIVE" || p.isActive
          ? "Successful"
          : p.status === "CANCELLED"
          ? "Refunded"
          : p.status === "PROCESSING" || p.status === "PENDING"
          ? "Pending"
          : "Failed";

      return {
        id: `TXN-${p.id.slice(-5).toUpperCase()}`,
        user: userName,
        plan: planName,
        method: "Card / Online",
        amount,
        tax: parseFloat((amount * 0.08).toFixed(2)),
        date: p.createdAt ? p.createdAt.split("T")[0] : new Date().toISOString().split("T")[0],
        status: statusStr,
      };
    });

    if (search) {
      mapped = mapped.filter(
        (t) =>
          t.id.toLowerCase().includes(search.toLowerCase()) ||
          t.user.toLowerCase().includes(search.toLowerCase()) ||
          t.plan.toLowerCase().includes(search.toLowerCase())
      );
    }

    if (status && status !== "All") {
      mapped = mapped.filter((t) => t.status === status);
    }

    return mapped;
  }

  return [];
};
