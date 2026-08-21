import { apiClient } from "@/services/apiClient";
import { UsersListData, UserItem } from "../types";

export interface UserStatsData {
  total: number;
  active: number;
  suspended: number;
  premium: number;
}

export const getUserStats = async (): Promise<UserStatsData> => {
  const response = await apiClient.get<{
    statusCode: number;
    success: boolean;
    data: UserStatsData;
  }>("/admin/users/stats");
  return (
    response.data?.data || { total: 0, active: 0, suspended: 0, premium: 0 }
  );
};

export const getUsers = async (
  search?: string,
  status?: string,
  plan?: string,
): Promise<UsersListData> => {
  const response = await apiClient.get<{
    statusCode: number;
    success: boolean;
    data: {
      users: Array<{
        id: string;
        firstName: string | null;
        lastName: string | null;
        email: string;
        role: "USER" | "ADMIN";
        status: "ACTIVE" | "INACTIVE";
        profileImage: string | null;
        subscriptionCategory: string;
        activeSubscription: boolean;
        createdAt: string;
        watchTime: number;
        totalPurchases: number;
      }>;
      meta: { total: number; page: number; limit: number; totalPages: number };
    };
  }>("/admin/users", {
    params: {
      search: search || undefined,
      status: status && status !== "All" ? status : undefined,
      plan: plan && plan !== "All" ? plan : undefined,
    },
  });

  const raw = response.data?.data;
  if (raw && Array.isArray(raw.users)) {
    const mappedUsers: UserItem[] = raw.users.map((u) => {
      const fullName =
        [u.firstName, u.lastName].filter(Boolean).join(" ") || "User";
      const planName = u.activeSubscription
        ? ((u.subscriptionCategory
            ? u.subscriptionCategory.charAt(0).toUpperCase() +
              u.subscriptionCategory.slice(1)
            : "Premium") as UserItem["plan"])
        : "Free";

      return {
        id: u.id,
        name: fullName,
        email: u.email,
        role: u.role === "ADMIN" ? "Admin" : "User",
        plan: planName as UserItem["plan"],
        status: u.status === "ACTIVE" ? "Active" : "Suspended",
        watchTime: `${u.watchTime ?? 0}h`,
        purchases: u.totalPurchases ?? 0,
        lastLogin: "Active",
        joinedAt: u.createdAt
          ? u.createdAt.split("T")[0]
          : new Date().toISOString().split("T")[0],
        avatar: u.profileImage || undefined,
      };
    });

    return {
      users: mappedUsers,
      totalCount: raw.meta?.total ?? mappedUsers.length,
    };
  }

  return { users: [], totalCount: 0 };
};

export const deleteUser = async (id: string): Promise<boolean> => {
  await apiClient.delete(`/admin/users/${id}`);
  return true;
};

export const updateUserStatus = async (
  id: string,
  status: UserItem["status"],
): Promise<UserItem> => {
  const backendStatus = status === "Active" ? "ACTIVE" : "INACTIVE";
  await apiClient.patch(`/auth/change-status/${id}`, { status: backendStatus });
  return {
    id,
    name: "User",
    email: "",
    role: "User",
    plan: "Free",
    status,
    watchTime: "0h",
    purchases: 0,
    lastLogin: "Active",
    joinedAt: new Date().toISOString().split("T")[0],
  };
};

export const inviteUser = async (
  name: string,
  email: string,
  plan: UserItem["plan"],
  role: "User" | "Admin" = "User",
): Promise<any> => {
  const response = await apiClient.post("/admin/users/invite", {
    name,
    email,
    plan,
    role: role.toUpperCase(),
  });
  return response.data?.data;
};
