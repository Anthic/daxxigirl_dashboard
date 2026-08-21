import { apiClient } from "@/services/apiClient";
import { formatDistanceToNow } from "date-fns";

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  isRead: boolean;
  createdAt: string;
  type: "upload" | "payment" | "subscription" | "storage" | "user" | "system";
}

export interface NotificationSummary {
  unreadCount: number;
  pendingReview: number;
  failedPayments: number;
  expiringSoon: number;
  storageAlert: number;
}

export const getNotifications = async (filter = "All"): Promise<NotificationItem[]> => {
  const params: Record<string, string | boolean> = {};
  if (filter === "Unread") {
    params.unreadOnly = true;
  } else if (filter !== "All") {
    params.type = filter.toUpperCase();
  }

  const response = await apiClient.get<{ statusCode: number; success: boolean; data: any[] }>("/notifications", {
    params,
  });

  const rawNotifications = response.data?.data || [];
  return rawNotifications.map((n: any) => {
    let timeAgo = "Just now";
    try {
      if (n.createdAt) {
        timeAgo = formatDistanceToNow(new Date(n.createdAt), { addSuffix: true });
      }
    } catch {
      timeAgo = "Recently";
    }

    return {
      id: n.id,
      title: n.title,
      message: n.message,
      isRead: n.isRead,
      createdAt: timeAgo,
      type: (n.type || "system").toLowerCase() as NotificationItem["type"],
    };
  });
};

export const getNotificationSummary = async (): Promise<NotificationSummary> => {
  const response = await apiClient.get<{ statusCode: number; success: boolean; data: NotificationSummary }>(
    "/notifications/summary"
  );
  return (
    response.data?.data || {
      unreadCount: 0,
      pendingReview: 0,
      failedPayments: 0,
      expiringSoon: 0,
      storageAlert: 0,
    }
  );
};

export const markAsRead = async (id: string): Promise<boolean> => {
  await apiClient.patch(`/notifications/${id}/read`);
  return true;
};

export const markAllNotificationsRead = async (): Promise<boolean> => {
  await apiClient.patch("/notifications/read-all");
  return true;
};

export const deleteNotification = async (id: string): Promise<boolean> => {
  await apiClient.delete(`/notifications/${id}`);
  return true;
};
