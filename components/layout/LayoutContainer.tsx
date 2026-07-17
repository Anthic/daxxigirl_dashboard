"use client";

import Sidebar from "./Sidebar";
import Header from "./Header";

interface LayoutContainerProps {
  children: React.ReactNode;
}

export default function LayoutContainer({ children }: LayoutContainerProps) {
  return (
    <div className="flex h-screen w-screen overflow-hidden bg-[#f4f5f6] font-sans antialiased text-zinc-800">
      {/* Sidebar */}
      <Sidebar />

      {/* Main Content Workspace */}
      <div className="flex-1 flex flex-col h-full overflow-hidden">
        {/* Top Header */}
        <Header />

        {/* Scrollable View Canvas */}
        <main className="flex-1 overflow-y-auto bg-[#f6f7f9] p-8 relative">
          <div className="max-w-[1600px] mx-auto w-full h-full">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
