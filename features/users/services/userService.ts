import { apiClient, USE_REAL_API, simulateApiCall } from "@/services/apiClient";
import { UsersListData, UserItem } from "../types";

let mockUsers: UserItem[] = [
  {
    id: "usr-1",
    name: "Alexandra Dubois",
    email: "alex.dubois@email.com",
    role: "User",
    plan: "Premium",
    status: "Active",
    watchTime: "847h",
    purchases: 12,
    lastLogin: "2 hrs ago",
    joinedAt: "2024-01-14",
  },
  {
    id: "usr-2",
    name: "Kenji Watanabe",
    email: "k.watanabe@email.com",
    role: "User",
    plan: "Standard",
    status: "Active",
    watchTime: "412h",
    purchases: 5,
    lastLogin: "1 day ago",
    joinedAt: "2024-03-22",
  },
  {
    id: "usr-3",
    name: "Marcus Osei",
    email: "m.osei@email.com",
    role: "User",
    plan: "Enterprise",
    status: "Active",
    watchTime: "2,140h",
    purchases: 48,
    lastLogin: "Just now",
    joinedAt: "2023-11-08",
  },
  {
    id: "usr-4",
    name: "Isabella Rossi",
    email: "i.rossi@email.com",
    role: "User",
    plan: "Basic",
    status: "Suspended",
    watchTime: "89h",
    purchases: 1,
    lastLogin: "14 days ago",
    joinedAt: "2024-06-30",
  },
  {
    id: "usr-5",
    name: "Chen Wei",
    email: "chen.wei@email.com",
    role: "User",
    plan: "Premium",
    status: "Active",
    watchTime: "1,023h",
    purchases: 19,
    lastLogin: "3 hrs ago",
    joinedAt: "2024-02-17",
  },
  {
    id: "usr-6",
    name: "Fatima Al-Hassan",
    email: "f.alhassan@email.com",
    role: "User",
    plan: "Free",
    status: "Active",
    watchTime: "34h",
    purchases: 0,
    lastLogin: "5 days ago",
    joinedAt: "2024-08-05",
  },
  {
    id: "usr-7",
    name: "Dmitri Volkov",
    email: "d.volkov@email.com",
    role: "User",
    plan: "Standard",
    status: "Suspended",
    watchTime: "578h",
    purchases: 7,
    lastLogin: "21 days ago",
    joinedAt: "2023-09-12",
  },
];

export const getUsers = async (search?: string, status?: string, plan?: string): Promise<UsersListData> => {
  if (USE_REAL_API) {
    const response = await apiClient.get<UsersListData>("/users", {
      params: { search, status, plan },
    });
    return response.data;
  }

  let filtered = [...mockUsers];
  if (search) {
    filtered = filtered.filter(
      (u) =>
        u.name.toLowerCase().includes(search.toLowerCase()) ||
        u.email.toLowerCase().includes(search.toLowerCase())
    );
  }
  if (status && status !== "All") {
    filtered = filtered.filter((u) => u.status === status);
  }
  if (plan && plan !== "All") {
    filtered = filtered.filter((u) => u.plan === plan);
  }

  return simulateApiCall({
    users: filtered,
    totalCount: filtered.length,
  });
};

export const deleteUser = async (id: string): Promise<boolean> => {
  if (USE_REAL_API) {
    await apiClient.delete(`/users/${id}`);
    return true;
  }

  mockUsers = mockUsers.filter((u) => u.id !== id);
  return simulateApiCall(true);
};

export const updateUserStatus = async (id: string, status: UserItem["status"]): Promise<UserItem> => {
  if (USE_REAL_API) {
    const response = await apiClient.patch<UserItem>(`/users/${id}/status`, { status });
    return response.data;
  }

  const userIndex = mockUsers.findIndex((u) => u.id === id);
  if (userIndex > -1) {
    mockUsers[userIndex].status = status;
    return simulateApiCall(mockUsers[userIndex]);
  }
  throw new Error("User not found");
};

export const inviteUser = async (name: string, email: string, plan: UserItem["plan"]): Promise<UserItem> => {
  const newUser: UserItem = {
    id: `usr-${Date.now()}`,
    name,
    email,
    role: "User",
    plan,
    status: "Active",
    watchTime: "0h",
    purchases: 0,
    lastLogin: "Never",
    joinedAt: new Date().toISOString().split("T")[0],
  };

  mockUsers = [newUser, ...mockUsers];
  return simulateApiCall(newUser);
};
