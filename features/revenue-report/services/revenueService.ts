import { simulateApiCall } from "@/services/apiClient";

export interface MonthlyRevenueReport {
  month: string;
  revenue: number; // in USD
  subscribers: number; // active counts
}

const mockReports: MonthlyRevenueReport[] = [
  { month: "Jan", revenue: 40000, subscribers: 1300 },
  { month: "Feb", revenue: 45000, subscribers: 1450 },
  { month: "Mar", revenue: 48000, subscribers: 1500 },
  { month: "Apr", revenue: 45000, subscribers: 1400 },
  { month: "May", revenue: 52000, subscribers: 1650 },
  { month: "Jun", revenue: 55000, subscribers: 1800 },
  { month: "Jul", revenue: 58000, subscribers: 1900 },
  { month: "Aug", revenue: 55000, subscribers: 1850 },
  { month: "Sep", revenue: 62000, subscribers: 2100 },
  { month: "Oct", revenue: 65000, subscribers: 2250 },
  { month: "Nov", revenue: 72000, subscribers: 2400 },
  { month: "Dec", revenue: 85000, subscribers: 2800 },
];

export const getRevenueReports = async (): Promise<MonthlyRevenueReport[]> => {
  return simulateApiCall(mockReports, 200);
};
