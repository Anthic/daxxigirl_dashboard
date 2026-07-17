"use client";

import Link from "next/link";
import Image from "next/image";
import { RecentUploadItem } from "../types";
import { LuChevronRight } from "react-icons/lu";

interface RecentUploadsProps {
  uploads: RecentUploadItem[];
}

export default function RecentUploads({ uploads }: RecentUploadsProps) {
  return (
    <div className="bg-white rounded-2xl p-6 border border-zinc-200/50 shadow-sm flex flex-col justify-between h-[420px]">
      {/* Header with View All Link */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-lg font-bold text-zinc-950">Recent Uploads</h2>
        </div>
        <Link
          href="/videos"
          className="flex items-center gap-1 text-xs font-bold text-[#e0b343] hover:text-[#c5a85a] transition-all"
        >
          <span>View All</span>
          <LuChevronRight size={14} />
        </Link>
      </div>

      {/* Uploads List */}
      <div className="flex-1 mt-6 overflow-y-auto space-y-4 pr-1">
        {uploads.map((video) => (
          <div
            key={video.id}
            className="flex items-center justify-between gap-4 p-1.5 rounded-xl hover:bg-zinc-50 transition-all duration-200"
          >
            {/* Thumbnail + Title/Details */}
            <div className="flex items-center gap-4 min-w-0">
              {/* Thumbnail Container */}
              <div className="w-16 h-10 rounded-lg overflow-hidden relative bg-zinc-900 shrink-0 border border-zinc-200/30">
                <img
                  src={video.thumbnail}
                  alt={video.title}
                  className="w-full h-full object-cover"
                />
              </div>

              {/* Title & Metadata */}
              <div className="min-w-0">
                <h4 className="text-sm font-bold text-zinc-800 truncate">
                  {video.title}
                </h4>
                <p className="text-xs font-semibold text-zinc-400 mt-0.5 truncate">
                  {video.genre} — {video.creator}
                </p>
              </div>
            </div>

            {/* Views + Status Badge */}
            <div className="flex items-center gap-6 shrink-0">
              {/* Views */}
              <span className="text-xs font-bold text-zinc-500">
                {video.views.toLocaleString()} views
              </span>

              {/* Status Badge */}
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-[#edfbf4] text-[#38c186]">
                <span className="w-1.5 h-1.5 rounded-full bg-[#38c186]" />
                {video.status}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
