"use client";

import { ActivityFeedItem } from "../types";
import {
  LuUserPlus,
  LuUpload,
  LuSparkles,
  LuDollarSign,
  LuSettings,
  LuTrash2,
} from "react-icons/lu";

interface ActivityFeedProps {
  activities: ActivityFeedItem[];
}

export default function ActivityFeed({ activities }: ActivityFeedProps) {
  // Map feed item types to icons and color tokens
  const getItemConfig = (type: ActivityFeedItem["type"]) => {
    switch (type) {
      case "user":
        return {
          icon: LuUserPlus,
          bg: "bg-[rgba(56,193,134,0.08)]",
          color: "text-[#38c186]",
        };
      case "video_upload":
        return {
          icon: LuUpload,
          bg: "bg-[rgba(243,172,79,0.08)]",
          color: "text-[#f3ac4f]",
        };
      case "subscription":
        return {
          icon: LuSparkles,
          bg: "bg-[rgba(138,125,240,0.08)]",
          color: "text-[#8a7df0]",
        };
      case "payment":
        return {
          icon: LuDollarSign,
          bg: "bg-[rgba(56,193,134,0.08)]",
          color: "text-[#38c186]",
        };
      case "plan_update":
        return {
          icon: LuSettings,
          bg: "bg-[rgba(197,168,90,0.08)]",
          color: "text-[#c5a85a]",
        };
      case "video_remove":
        return {
          icon: LuTrash2,
          bg: "bg-[rgba(240,82,82,0.08)]",
          color: "text-[#f05252]",
        };
      default:
        return {
          icon: LuSparkles,
          bg: "bg-zinc-100",
          color: "text-zinc-600",
        };
    }
  };

  return (
    <div className="bg-white rounded-2xl p-6 border border-zinc-200/50 shadow-sm flex flex-col h-[400px]">
      {/* Header */}
      <div>
        <h2 className="text-lg font-bold text-zinc-950">Activity Feed</h2>
      </div>

      {/* Feed List Container */}
      <div className="flex-1 overflow-y-auto mt-6 space-y-4 pr-1">
        {activities.map((item) => {
          const config = getItemConfig(item.type);
          const Icon = config.icon;

          return (
            <div
              key={item.id}
              className="flex items-start justify-between gap-4 p-1 rounded-xl hover:bg-zinc-50 transition-all duration-200"
            >
              {/* Left Side: Icon + Details */}
              <div className="flex items-start gap-3 min-w-0">
                {/* Icon Wrapper */}
                <div className={`p-2.5 rounded-xl ${config.bg} ${config.color} shrink-0`}>
                  <Icon size={16} />
                </div>

                {/* Text Content */}
                <div className="min-w-0">
                  <p className="text-xs text-zinc-400 font-semibold">{item.title}</p>
                  <p className="text-sm font-bold text-zinc-800 truncate mt-0.5">
                    {item.detail}
                  </p>
                </div>
              </div>

              {/* Right Side: Timestamp */}
              <span className="text-[11px] font-bold text-zinc-400 shrink-0 mt-0.5">
                {item.time}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
