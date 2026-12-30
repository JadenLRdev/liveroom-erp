"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { activeLeaf, moduleNav, workspaceNav } from "@/lib/nav";
import { currentUser } from "@/lib/mock/common";
import { cn } from "@/lib/utils";
import { Logo } from "./logo";

/**
 * Mobile drawer state for the sidebar. On md+ the sidebar is always visible
 * and this value is ignored. On < md it controls the off-canvas drawer.
 */
type SidebarCtx = { open: boolean; toggle: () => void; close: () => void };
const SidebarContext = createContext<SidebarCtx>({ open: false, toggle: () => {}, close: () => {} });
export const useSidebar = () => useContext(SidebarContext);

export function SidebarProvider({ children }: { children: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const toggle = useCallback(() => setOpen((v) => !v), []);
  const close = useCallback(() => setOpen(false), []);
  // Lock body scroll + close on Escape while the mobile drawer is open.
  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") close();
    };
    document.addEventListener("keydown", esc);
    return () => {
      document.body.style.overflow = prev;
      document.removeEventListener("keydown", esc);
    };
  }, [open, close]);
  return <SidebarContext.Provider value={{ open, toggle, close }}>{children}</SidebarContext.Provider>;
}

export function Sidebar() {
  const pathname = usePathname();
  const { open, close } = useSidebar();

  // Close drawer whenever the route changes.
  useEffect(() => {
    close();
  }, [pathname, close]);

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className={cn(
          "fixed inset-0 z-40 bg-ink/40 backdrop-blur-[2px] transition-opacity md:hidden",
          open ? "opacity-100" : "pointer-events-none opacity-0",
        )}
        aria-hidden={!open}
        onClick={close}
      />
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex h-screen w-64 shrink-0 flex-col overflow-y-auto bg-sidebar px-3.5 pt-[22px] pb-[18px] scrollbar-thin transition-transform",
          "md:sticky md:top-0 md:z-auto md:translate-x-0",
          open ? "translate-x-0" : "-translate-x-full md:translate-x-0",
        )}
      >
      <Link href="/dashboard" className="px-2 pb-4">
        <Logo />
      </Link>

      <SectionLabel>Workspace</SectionLabel>
      <nav className="flex flex-col gap-0.5">
        {workspaceNav.map(({ label, icon: Icon, href }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className={cn(
                "flex h-[38px] items-center gap-3 rounded-control px-3 text-sm font-medium transition-colors",
                active ? "bg-sidebar-active font-semibold text-ink" : "text-sidebar-text hover:bg-sidebar-hover",
              )}
            >
              <Icon className={cn("size-[18px]", active ? "text-ink" : "text-sidebar-muted")} strokeWidth={1.9} />
              {label}
            </Link>
          );
        })}
      </nav>

      <SectionLabel>Modules</SectionLabel>
      <nav className="flex flex-col gap-0.5">
        {moduleNav.map((group) => {
          const inGroup = pathname === group.base || pathname.startsWith(group.base + "/");
          const leaf = inGroup ? activeLeaf(pathname, group) : null;
          const Icon = group.icon;
          return (
            <div key={group.base} className="flex flex-col">
              <Link
                href={group.items[0]!.href}
                className={cn(
                  "flex h-[38px] items-center justify-between rounded-control px-3 text-sm font-medium transition-colors",
                  inGroup ? "bg-sidebar-hover font-semibold text-sidebar-text" : "text-sidebar-text hover:bg-sidebar-hover",
                )}
              >
                <span className="flex items-center gap-3">
                  <Icon className={cn("size-[18px]", inGroup ? "text-sidebar-text" : "text-sidebar-muted")} strokeWidth={1.9} />
                  {group.label}
                </span>
                {inGroup ? <ChevronDown className="size-3.5 text-sidebar-muted" /> : <ChevronRight className="size-3.5 text-sidebar-muted" />}
              </Link>
              {inGroup && (
                <div className="flex flex-col gap-0.5 py-1">
                  {group.items.map((item) => {
                    const active = leaf === item.href;
                    return (
                      <Link
                        key={item.href}
                        href={item.href}
                        className={cn(
                          "flex h-8 items-center gap-2.5 rounded-control pl-[22px] text-[13px] transition-colors",
                          active ? "bg-sidebar-active font-semibold text-ink" : "font-medium text-sidebar-muted hover:bg-sidebar-hover hover:text-sidebar-text",
                        )}
                      >
                        <span className={cn("size-1.5 rounded-full", active ? "bg-ink" : "bg-sidebar-muted")} />
                        {item.label}
                      </Link>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}
      </nav>

      <div className="flex-1" />

      <Link href="/admin/integrations" className="mt-6 flex flex-col gap-1.5 rounded-xl bg-sidebar-hover p-3.5">
        <span className="flex items-center gap-2 text-[13px] font-semibold text-sidebar-text">
          <span className="size-2 rounded-full bg-success" />
          All 5 modules in sync
        </span>
        <span className="text-xs leading-4 text-sidebar-muted">Shared PostgreSQL + internal APIs. Last sync 2 min ago.</span>
      </Link>

      <Link href="/admin/settings" className="mt-3 flex items-center gap-2.5 rounded-control p-2.5 hover:bg-sidebar-hover">
        <span className="flex size-[34px] items-center justify-center rounded-full bg-success-soft text-xs font-bold text-ink">{currentUser.initials}</span>
        <span className="flex flex-col">
          <span className="text-[13px] font-semibold text-sidebar-text">{currentUser.name}</span>
          <span className="text-[11px] text-sidebar-muted">{currentUser.role}</span>
        </span>
      </Link>
      </aside>
    </>
  );
}

function SectionLabel({ children }: { children: React.ReactNode }) {
  return <div className="px-3 pt-3.5 pb-1.5 text-[11px] font-semibold tracking-[0.08em] text-sidebar-muted uppercase">{children}</div>;
}
