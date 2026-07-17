import AnalyticsView from "@/features/analytics/components/AnalyticsView";

export const metadata = {
  title: "Analytics Summary - Dexxigirl Admin",
  description: "View visitor metrics, geo-locations, and device usage splits.",
};

export default function AnalyticsPage() {
  return <AnalyticsView />;
}
