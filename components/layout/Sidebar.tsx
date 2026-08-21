"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import {
  FiGrid,
  FiVideo,
  FiUploadCloud,
  FiLayers,
  FiUsers,
  FiCreditCard,
  FiDollarSign,
  FiTrendingUp,
  FiBarChart2,
  FiBell,
  FiSettings,
  FiLogOut,
  FiChevronLeft,
} from "react-icons/fi";

const menuItems = [
  {
    name: "Dashboard",
    path: "/dashboard",
    icon: FiGrid,
  },
  {
    name: "Video Library",
    path: "/videos",
    icon: FiVideo,
  },
  {
    name: "Upload Video",
    path: "/upload",
    icon: FiUploadCloud,
  },
  {
    name: "Categories",
    path: "/categories",
    icon: FiLayers,
  },
  {
    name: "Users",
    path: "/users",
    icon: FiUsers,
  },
  {
    name: "Subscription",
    path: "/subscription",
    icon: FiCreditCard,
  },
  {
    name: "Transaction",
    path: "/transaction",
    icon: FiDollarSign,
  },
  {
    name: "Revenue Report",
    path: "/revenue-report",
    icon: FiTrendingUp,
  },
  {
    name: "Analytics",
    path: "/analytics",
    icon: FiBarChart2,
  },
  {
    name: "Notification",
    path: "/notifications",
    icon: FiBell,
    badge: 3,
  },
  {
    name: "Setting",
    path: "/settings",
    icon: FiSettings,
  },
];

import { useAuth } from "@/components/providers/AuthProvider";
import { getNotificationSummary } from "@/features/notifications/services/notificationService";
import { useEffect, useState } from "react";

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();
  const [unreadCount, setUnreadCount] = useState<number>(0);

  useEffect(() => {
    getNotificationSummary()
      .then((s) => setUnreadCount(s.unreadCount))
      .catch(() => setUnreadCount(0));
  }, [pathname]);

  const userInitials =
    user?.firstName || user?.lastName
      ? `${user?.firstName?.[0] || ""}${user?.lastName?.[0] || ""}`.toUpperCase()
      : "AD";

  const displayName =
    user?.firstName || user?.lastName
      ? `${user.firstName || ""} ${user.lastName || ""}`.trim()
      : user?.email || "Admin User";

  return (
    <aside className="w-64 bg-[#0c0c0e] border-r border-[#1e1e24] flex flex-col h-screen text-zinc-400 select-none shrink-0 overflow-y-auto">
      {/* Logo Area */}
      <div className="h-20 flex items-center justify-between px-6 border-b border-[#1e1e24]">
        <Link href="/dashboard" className="flex items-center gap-3">
          <Image
            src="/images/logo.png"
            alt="Dexxigirl Logo"
            width={150}
            height={150}
            className="object-contain"
            priority
          />
        </Link>
        <button className="text-zinc-600 hover:text-zinc-400">
          <FiChevronLeft size={16} />
        </button>
      </div>

      {/* Navigation */}
      <nav className="flex-1 py-6 px-4 space-y-1">
        {menuItems.map((item) => {
          const isActive = pathname === item.path || (item.path !== "/dashboard" && pathname.startsWith(item.path));
          const Icon = item.icon;
          const badgeCount = item.path === "/notifications" && unreadCount > 0 ? unreadCount : undefined;

          return (
            <Link
              key={item.name}
              href={item.path}
              className={`flex items-center justify-between px-4 py-3 rounded-lg text-sm font-medium transition-all duration-200 group ${
                isActive
                  ? "bg-[rgba(197,168,90,0.08)] border border-[rgba(197,168,90,0.3)] text-[#e0b343]"
                  : "hover:bg-zinc-900/50 hover:text-zinc-200 border border-transparent"
              }`}
            >
              <div className="flex items-center gap-3">
                <Icon
                  size={18}
                  className={isActive ? "text-[#e0b343]" : "text-zinc-500 group-hover:text-zinc-300"}
                />
                <span>{item.name}</span>
              </div>
              {badgeCount !== undefined && (
                <span className="bg-[#e0b343] text-zinc-950 font-bold text-[10px] min-w-[20px] h-5 px-1.5 rounded-full flex items-center justify-center">
                  {badgeCount > 99 ? "99+" : badgeCount}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Profile Widget & Logout */}
      <div className="p-4 border-t border-[#1e1e24] space-y-4">
        {/* User Card */}
        <div className="flex items-center gap-3 p-3 rounded-xl bg-zinc-900/40 border border-[#1e1e24]">
          <div className="w-10 h-10 rounded-full bg-[#e0b343] flex items-center justify-center text-zinc-950 font-bold text-sm shrink-0">
            {userInitials}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-zinc-200 truncate">{displayName}</p>
            <p className="text-xs text-zinc-500 truncate">{user?.email || "admin@dexxigirl.com"}</p>
          </div>
        </div>

        {/* Logout */}
        <button
          onClick={logout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium hover:bg-zinc-900/50 hover:text-zinc-200 transition-all text-zinc-500 cursor-pointer"
        >
          <FiLogOut size={18} />
          <span>Logout</span>
        </button>
      </div>
    </aside>
  );
}
