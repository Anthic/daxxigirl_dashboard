"use client";

import { useEffect, useState } from "react";
import { 
  getNotifications, 
  getNotificationSummary,
  markAsRead, 
  markAllNotificationsRead, 
  deleteNotification, 
  NotificationItem,
  NotificationSummary
} from "../services/notificationService";
import { toast } from "sonner";
import { 
  FiCheck, 
  FiUpload, 
  FiDollarSign, 
  FiCreditCard, 
  FiDatabase, 
  FiUsers, 
  FiCpu, 
  FiX 
} from "react-icons/fi";

export default function NotificationsView() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [summary, setSummary] = useState<NotificationSummary>({
    unreadCount: 0,
    pendingReview: 0,
    failedPayments: 0,
    expiringSoon: 0,
    storageAlert: 0,
  });
  const [loading, setLoading] = useState(true);
  const [activeFilter, setActiveFilter] = useState("All");

  const loadNotifications = async () => {
    setLoading(true);
    try {
      const [data, summaryData] = await Promise.all([
        getNotifications(activeFilter),
        getNotificationSummary(),
      ]);
      setNotifications(data);
      setSummary(summaryData);
    } catch (e: any) {
      console.error(e);
      toast.error(e?.message || "Failed to load notifications");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadNotifications();
  }, [activeFilter]);

  const handleMarkAsRead = async (id: string) => {
    try {
      await markAsRead(id);
      toast.success("Notification marked as read");
      loadNotifications();
    } catch (e: any) {
      toast.error(e?.message || "Failed to mark as read");
    }
  };

  const handleMarkAllRead = async () => {
    try {
      await markAllNotificationsRead();
      toast.success("All notifications marked as read");
      loadNotifications();
    } catch (e: any) {
      toast.error(e?.message || "Failed to mark all as read");
    }
  };

  const handleDelete = async (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    try {
      await deleteNotification(id);
      toast.success("Notification deleted");
      loadNotifications();
    } catch (e: any) {
      toast.error(e?.message || "Failed to delete notification");
    }
  };

  // Get matching icon per type
  const getNotificationIcon = (type: NotificationItem["type"]) => {
    switch (type) {
      case "upload":
        return <FiUpload size={16} />;
      case "payment":
        return <FiDollarSign size={16} />;
      case "subscription":
        return <FiCreditCard size={16} />;
      case "storage":
        return <FiDatabase size={16} />;
      case "user":
        return <FiUsers size={16} />;
      case "system":
        return <FiCpu size={16} />;
      default:
        return <FiCheck size={16} />;
    }
  };

  // Get color styles for the icon wrapper per type
  const getIconStyles = (type: NotificationItem["type"]) => {
    switch (type) {
      case "upload":
        return "bg-amber-50 text-amber-500";
      case "payment":
        return "bg-red-50 text-red-500";
      case "subscription":
        return "bg-[#f0f3ff] text-indigo-600";
      case "storage":
        return "bg-orange-50 text-orange-500";
      case "user":
        return "bg-green-50 text-green-500";
      case "system":
        return "bg-zinc-100 text-zinc-500";
      default:
        return "bg-zinc-50 text-zinc-400";
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-zinc-950">Notifications</h2>
          <p className="text-xs font-semibold text-zinc-400 mt-1">
            {summary.unreadCount} unread notifications
          </p>
        </div>
        <button
          onClick={handleMarkAllRead}
          className="flex items-center gap-1.5 border border-zinc-200/80 hover:bg-zinc-50 text-zinc-500 hover:text-zinc-800 px-3.5 py-2 rounded-xl text-xs font-bold transition-all self-start sm:self-auto cursor-pointer"
        >
          <FiCheck size={14} className="text-[#38c186]" />
          <span>Mark All Read</span>
        </button>
      </div>

      {/* Metrics Row (Top Cards) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {/* Card 1: Pending Review */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow duration-300">
          <div className="p-3 rounded-xl bg-amber-50 text-amber-500 shrink-0">
            <FiUpload size={20} />
          </div>
          <div>
            <h4 className="text-lg font-black text-amber-500">{summary.pendingReview}</h4>
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Pending Review</p>
          </div>
        </div>

        {/* Card 2: Failed Payments */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow duration-300">
          <div className="p-3 rounded-xl bg-red-50 text-red-500 shrink-0">
            <FiDollarSign size={20} />
          </div>
          <div>
            <h4 className="text-lg font-black text-red-500">{summary.failedPayments}</h4>
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Failed Payments</p>
          </div>
        </div>

        {/* Card 3: Expiring Soon */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow duration-300">
          <div className="p-3 rounded-xl bg-orange-50 text-orange-500 shrink-0">
            <FiCreditCard size={20} />
          </div>
          <div>
            <h4 className="text-lg font-black text-orange-500">{summary.expiringSoon}</h4>
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Expiring Soon</p>
          </div>
        </div>

        {/* Card 4: Storage Alert */}
        <div className="bg-white rounded-2xl border border-zinc-200/50 p-5 shadow-sm flex items-center gap-4 hover:shadow-md transition-shadow duration-300">
          <div className="p-3 rounded-xl bg-indigo-50 text-indigo-600 shrink-0">
            <FiDatabase size={20} />
          </div>
          <div>
            <h4 className="text-lg font-black text-indigo-600">{summary.storageAlert}</h4>
            <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">Storage Alert</p>
          </div>
        </div>
      </div>

      {/* Capsule Filter Bar */}
      <div className="flex items-center bg-zinc-50 border border-zinc-150 rounded-xl p-1 w-fit select-none overflow-x-auto max-w-full">
        {[
          "All",
          "Unread",
          "Upload",
          "Payment",
          "Subscription",
          "Storage",
          "User",
          "System",
        ].map((filterName) => (
          <button
            key={filterName}
            onClick={() => setActiveFilter(filterName)}
            className={`px-3 py-1.5 rounded-lg text-[11px] font-bold transition-all whitespace-nowrap ${
              activeFilter === filterName
                ? "bg-[#e0b343] text-zinc-950 shadow-sm"
                : "text-zinc-500 hover:text-zinc-800"
            }`}
          >
            {filterName}
          </button>
        ))}
      </div>

      {/* Notifications List */}
      {loading ? (
        <div className="space-y-4 animate-pulse">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="bg-white rounded-2xl h-20 border border-zinc-200/50" />
          ))}
        </div>
      ) : (
        <div className="space-y-4">
          {notifications.length === 0 ? (
            <div className="bg-white rounded-3xl border border-zinc-200/50 p-12 text-center shadow-sm">
              <p className="text-sm font-bold text-zinc-400">No notifications found</p>
            </div>
          ) : (
            notifications.map((item) => {
              const isUnread = !item.isRead;
              return (
                <div
                  key={item.id}
                  onClick={() => isUnread && handleMarkAsRead(item.id)}
                  className={`rounded-2xl p-4 border flex items-center justify-between gap-4 transition-all duration-300 cursor-pointer ${
                    isUnread
                      ? "bg-[#fdfbf6] border-[#e0b343]/20 shadow-[rgba(224,179,67,0.02)_0px_4px_12px]"
                      : "bg-white border-zinc-200/50 shadow-sm hover:bg-zinc-50/20"
                  }`}
                >
                  <div className="flex items-center gap-4">
                    {/* Icon circular container */}
                    <div className={`p-2.5 rounded-full shrink-0 ${getIconStyles(item.type)}`}>
                      {getNotificationIcon(item.type)}
                    </div>
                    {/* Alert text */}
                    <div>
                      <h4 className="text-sm font-bold text-zinc-950 flex items-center gap-2">
                        <span>{item.title}</span>
                        {isUnread && (
                          <span className="w-1.5 h-1.5 rounded-full bg-[#e0b343]" />
                        )}
                      </h4>
                      <p className="text-xs font-semibold text-zinc-400 mt-1">
                        {item.message}
                      </p>
                    </div>
                  </div>

                  {/* Actions column */}
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-[10px] font-bold text-zinc-400">
                      {item.createdAt}
                    </span>
                    <button
                      onClick={(e) => handleDelete(e, item.id)}
                      className="p-1 text-zinc-300 hover:text-zinc-500 rounded-lg transition-all"
                      title="Dismiss"
                    >
                      <FiX size={15} />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
