"use client";

import { StatCardData } from "../types";
import StatsCard from "./StatsCard";

interface StatsGridProps {
  stats: StatCardData[];
}

export default function StatsGrid({ stats }: StatsGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-6">
      {stats.map((stat) => (
        <StatsCard key={stat.id} data={stat} />
      ))}
    </div>
  );
}
