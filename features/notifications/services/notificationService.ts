import { simulateApiCall } from "@/services/apiClient";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  type: "upload" | "payment" | "subscription" | "storage" | "user" | "system";
}

let mockNotifications: NotificationItem[] = [
  {
    id: "not-1",
    title: "New video pending review",
    message: '"Midnight Fugue" by James Okafor awaits approval',
    isRead: false,
    createdAt: "12 min ago",
    type: "upload",
  },
  {
    id: "not-2",
    title: "Failed payment alert",
    message: "Sofia Herrera's Premium subscription payment declined",
    isRead: false,
    createdAt: "1 hr ago",
    type: "payment",
  },
  {
    id: "not-3",
    title: "Subscription expiring soon",
    message: "47 Premium subscriptions renew within 3 days",
    isRead: false,
    createdAt: "3 hrs ago",
    type: "subscription",
  },
  {
    id: "not-4",
    title: "Storage threshold reached",
    message: "Storage at 78% capacity — 430 GB remaining",
    isRead: true,
    createdAt: "6 hrs ago",
    type: "storage",
  },
  {
    id: "not-5",
    title: "Spike in new registrations",
    message: "1,240 new users registered in the past 24 hours",
    isRead: true,
    createdAt: "12 hrs ago",
    type: "user",
  },
  {
    id: "not-6",
    title: "CDN performance optimized",
    message: "Average stream latency reduced by 18ms globally",
    isRead: true,
    createdAt: "1 day ago",
    type: "system",
  },
  {
    id: "not-7",
    title: "Refund processed",
    message: "Lena Müller's Basic plan refund of $9.99 completed",
    isRead: true,
    createdAt: "1 day ago",
    type: "payment",
  },
];

export const getNotifications = async (filter = "All"): Promise<NotificationItem[]> => {
  let filtered = [...mockNotifications];
  if (filter === "Unread") {
    filtered = filtered.filter((n) => !n.isRead);
  } else if (filter !== "All") {
    filtered = filtered.filter((n) => n.type === filter.toLowerCase());
  }
  return simulateApiCall(filtered, 200);
};

export const markAsRead = async (id: string): Promise<boolean> => {
  mockNotifications = mockNotifications.map((n) =>
    n.id === id ? { ...n, isRead: true } : n
  );
  return simulateApiCall(true, 100);
};

export const markAllNotificationsRead = async (): Promise<boolean> => {
  mockNotifications = mockNotifications.map((n) => ({ ...n, isRead: true }));
  return simulateApiCall(true, 100);
};

export const deleteNotification = async (id: string): Promise<boolean> => {
  mockNotifications = mockNotifications.filter((n) => n.id !== id);
  return simulateApiCall(true, 100);
};
