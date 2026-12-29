

import { Suspense } from "react";
import { NavOverlay } from "@/components/layout/nav-overlay";
import { PageTransition } from "@/components/layout/page-transition";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export default function AppLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="flex min-h-screen bg-canvas">
      <Suspense
        fallback={
          <div className="sticky top-0 h-screen w-64 shrink-0 bg-sidebar" />
        }
      >
        <Sidebar />
      </Suspense>

      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />

        <main className="relative flex min-w-0 flex-1 flex-col overflow-x-hidden px-4 pt-5 pb-7 md:px-8 md:pt-[26px] md:pb-[30px]">
          <Suspense fallback={<div className="flex-1" />}>
            <PageTransition>{children}</PageTransition>
          </Suspense>

          <NavOverlay />
        </main>
      </div>
    </div>
  );
}
