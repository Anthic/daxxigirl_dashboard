import { simulateApiCall } from "@/services/apiClient";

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

const mockTransactions: Transaction[] = [
  {
    id: "TXN-84928",
    user: "Alexandra Dubois",
    plan: "Premium Annual",
    method: "Visa •••• 4821",
    amount: 399.0,
    tax: 31.92,
    date: "2024-12-18",
    status: "Successful",
  },
  {
    id: "TXN-84919",
    user: "Kenji Watanabe",
    plan: "Standard Monthly",
    method: "PayPal",
    amount: 19.99,
    tax: 1.6,
    date: "2024-12-18",
    status: "Successful",
  },
  {
    id: "TXN-84918",
    user: "Sofia Herrera",
    plan: "Premium Monthly",
    method: "Mastercard •••• 7743",
    amount: 39.99,
    tax: 3.2,
    date: "2024-12-17",
    status: "Failed",
  },
  {
    id: "TXN-84917",
    user: "Marcus Osei",
    plan: "Enterprise Annual",
    method: "Bank Transfer",
    amount: 999.0,
    tax: 79.92,
    date: "2024-12-17",
    status: "Successful",
  },
  {
    id: "TXN-84916",
    user: "Lena Müller",
    plan: "Basic Monthly",
    method: "Apple Pay",
    amount: 9.99,
    tax: 0.8,
    date: "2024-12-16",
    status: "Refunded",
  },
  {
    id: "TXN-84915",
    user: "James Park",
    plan: "Standard Annual",
    method: "Visa •••• 2291",
    amount: 199.0,
    tax: 15.92,
    date: "2024-12-16",
    status: "Successful",
  },
  {
    id: "TXN-84914",
    user: "Amara Okonkwo",
    plan: "Premium Monthly",
    method: "Stripe",
    amount: 39.99,
    tax: 3.2,
    date: "2024-12-15",
    status: "Pending",
  },
  {
    id: "TXN-84913",
    user: "Hiroshi Tanaka",
    plan: "Premium Annual",
    method: "Visa •••• 9934",
    amount: 399.0,
    tax: 31.92,
    date: "2024-12-15",
    status: "Successful",
  },
];

export const getTransactions = async (search?: string, status?: string): Promise<Transaction[]> => {
  let filtered = [...mockTransactions];
  
  if (search) {
    filtered = filtered.filter(
      (t) =>
        t.id.toLowerCase().includes(search.toLowerCase()) ||
        t.user.toLowerCase().includes(search.toLowerCase()) ||
        t.plan.toLowerCase().includes(search.toLowerCase())
    );
  }

  if (status && status !== "All") {
    filtered = filtered.filter((t) => t.status === status);
  }

  return simulateApiCall(filtered, 200);
};
