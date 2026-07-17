"use client";

import { StatCardData } from "../types";
import {
  LuVideo,
  LuUsers,
  LuCrown,
  LuDollarSign,
  LuReceipt,
  LuDatabase,
  LuArrowUpRight,
  LuArrowDownRight,
} from "react-icons/lu";

interface StatsCardProps {
  data: StatCardData;
}

export default function StatsCard({ data }: StatsCardProps) {
  const { title, value, change, isPositive, footnote, icon, color } = data;

  // Icon mapping
  const getIcon = () => {
    switch (icon) {
      case "video":
        return LuVideo;
      case "users":
        return LuUsers;
      case "premium":
        return LuCrown;
      case "revenue":
        return LuDollarSign;
      case "transaction":
        return LuReceipt;
      case "storage":
        return LuDatabase;
      default:
        return LuVideo;
    }
  };

  // Color styles configuration
  const getColorStyles = () => {
    switch (color) {
      case "yellow":
        return {
          iconBg: "bg-[rgba(197,168,90,0.08)]",
          iconColor: "text-[#c5a85a]",
          footnoteColor: "text-[#c5a85a]",
        };
      case "purple":
        return {
          iconBg: "bg-[rgba(138,125,240,0.08)]",
          iconColor: "text-[#8a7df0]",
          footnoteColor: "text-[#8a7df0]/80",
        };
      case "gold":
        return {
          iconBg: "bg-[rgba(243,172,79,0.08)]",
          iconColor: "text-[#f3ac4f]",
          footnoteColor: "text-[#f3ac4f]/80",
        };
      case "green":
        return {
          iconBg: "bg-[rgba(56,193,134,0.08)]",
          iconColor: "text-[#38c186]",
          footnoteColor: "text-[#38c186]/80",
        };
      case "red":
        return {
          iconBg: "bg-[rgba(240,82,82,0.08)]",
          iconColor: "text-[#f05252]",
          footnoteColor: "text-[#f05252]/80",
        };
      case "orange":
        return {
          iconBg: "bg-[rgba(249,168,38,0.08)]",
          iconColor: "text-[#f9a826]",
          footnoteColor: "text-[#f9a826]/80",
        };
      default:
        return {
          iconBg: "bg-zinc-100",
          iconColor: "text-zinc-600",
          footnoteColor: "text-zinc-500",
        };
    }
  };

  const IconComponent = getIcon();
  const styles = getColorStyles();

  return (
    <div className="bg-white rounded-2xl p-6 border border-zinc-200/50 shadow-sm flex flex-col justify-between hover:shadow-md transition-all duration-300 group">
      {/* Top Section */}
      <div className="flex items-center justify-between">
        {/* Icon Wrapper */}
        <div className={`p-3 rounded-xl ${styles.iconBg} ${styles.iconColor} transition-transform duration-300 group-hover:scale-110`}>
          <IconComponent size={22} />
        </div>

        {/* Change Badge */}
        <div
          className={`flex items-center gap-0.5 text-xs font-semibold px-2 py-1 rounded-full ${
            isPositive
              ? "text-[#38c186] bg-[rgba(56,193,134,0.08)]"
              : "text-[#f05252] bg-[rgba(240,82,82,0.08)]"
          }`}
        >
          {isPositive ? <LuArrowUpRight size={14} /> : <LuArrowDownRight size={14} />}
          <span>{change}</span>
        </div>
      </div>

      {/* Middle Section */}
      <div className="mt-5">
        <span className="text-3xl font-extrabold text-zinc-950 font-sans tracking-tight">
          {value}
        </span>
        <h3 className="text-sm font-semibold text-zinc-400 mt-1">
          {title}
        </h3>
      </div>

      {/* Bottom Section */}
      <div className="mt-4 pt-3 border-t border-zinc-100">
        <span className={`text-xs font-semibold ${styles.footnoteColor}`}>
          {footnote}
        </span>
      </div>
    </div>
  );
}
