import LayoutContainer from "@/components/layout/LayoutContainer";

interface DashboardLayoutProps {
  children: React.ReactNode;
}

export default function DashboardLayout({ children }: DashboardLayoutProps) {
  return <LayoutContainer>{children}</LayoutContainer>;
}
