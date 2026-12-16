import { NavOverlay } from "@/components/layout/nav-overlay";
import { PageTransition } from "@/components/layout/page-transition";
import { Sidebar } from "@/components/layout/sidebar";
import { Topbar } from "@/components/layout/topbar";

export default function AppLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-screen bg-canvas">
      <Sidebar />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar />
        <main className="relative flex flex-1 flex-col px-8 pt-[26px] pb-[30px]">
          <PageTransition>{children}</PageTransition>
          <NavOverlay />
        </main>
      </div>
    </div>
  );
}
