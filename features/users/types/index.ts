export interface UserItem {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "User" | "Super Admin";
  plan: "Free" | "Basic" | "Standard" | "Premium" | "Enterprise";
  status: "Active" | "Suspended" | "Pending";
  watchTime: string;
  purchases: number;
  lastLogin: string;
  joinedAt: string;
  avatar?: string;
}

export interface UsersListData {
  users: UserItem[];
  totalCount: number;
}
