"use client";

import { usePathname, useRouter } from "next/navigation";
import { getNotificationSummary } from "@/features/notifications/services/notificationService";
import { FiBell, FiUpload } from "react-icons/fi";
import { format } from "date-fns";
import { useEffect, useState } from "react";

export default function Header() {
  const pathname = usePathname();
  const router = useRouter();
  const [currentDate, setCurrentDate] = useState("Saturday, July 4, 2026");
  const [unreadCount, setUnreadCount] = useState<number>(0);

  useEffect(() => {
    try {
      setCurrentDate(format(new Date(), "EEEE, MMMM d, yyyy"));
    } catch (e) {
      // Fallback
    }

    // Fetch unread notifications count
    getNotificationSummary()
      .then((summary) => setUnreadCount(summary.unreadCount))
      .catch(() => setUnreadCount(0));
  }, [pathname]);

  // Map paths to titles
  const getPageTitle = () => {
    const path = pathname.split("/")[1] || "";
    switch (path) {
      case "dashboard":
        return "Dashboard";
      case "videos":
        return "Video Library";
      case "upload":
        return "Upload Video";
      case "categories":
        return "Categories";
      case "users":
        return "Users";
      case "subscription":
        return "Subscription";
      case "transaction":
        return "Transactions";
      case "revenue-report":
        return "Revenue Report";
      case "analytics":
        return "Analytics";
      case "notifications":
        return "Notifications";
      case "settings":
        return "Settings";
      default:
        return "Dashboard";
    }
  };

  return (
    <header className="h-20 bg-[#0c0c0e] border-b border-[#1e1e24] flex items-center justify-between px-8 shrink-0">
      {/* Page Title & Subtitle */}
      <div className="flex flex-col">
        <h1 className="text-xl font-bold text-white tracking-tight leading-none">
          {getPageTitle()}
        </h1>
        <span className="text-xs text-zinc-500 mt-1.5 font-medium">
          {currentDate}
        </span>
      </div>

      {/* Right Controls */}
      <div className="flex items-center gap-4">
        {/* Notification Bell with Dynamic Unread Indicator */}
        <button
          onClick={() => router.push("/notifications")}
          className="relative text-zinc-400 hover:text-white p-2 rounded-lg hover:bg-zinc-900 transition-all duration-200 cursor-pointer"
          title={unreadCount > 0 ? `${unreadCount} unread notifications` : "Notifications"}
        >
          <FiBell size={20} />
          {unreadCount > 0 && (
            <span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 bg-[#e0b343] text-zinc-950 font-black text-[9px] rounded-full flex items-center justify-center ring-2 ring-[#0c0c0e]">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </button>

        {/* Upload Button */}
        <button
          onClick={() => router.push("/upload")}
          className="flex items-center gap-2 bg-[#e0b343] hover:bg-[#c5a85a] text-zinc-950 font-bold px-4 py-2 rounded-lg text-sm transition-all duration-200 shadow-lg shadow-[rgba(197,168,90,0.15)]"
        >
          <FiUpload size={16} strokeWidth={2.5} />
          <span>Upload</span>
        </button>
      </div>
    </header>
  );
}
