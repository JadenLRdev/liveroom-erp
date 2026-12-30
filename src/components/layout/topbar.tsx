"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { Bell, ChevronDown, FileText, FolderPlus, Menu, Plus, Receipt, Search, UserPlus } from "lucide-react";
import { currentUser } from "@/lib/mock/common";
import { useSidebar } from "./sidebar";

const createItems = [
  { label: "New invoice", href: "/finance/invoices/new", icon: Receipt },
  { label: "Expense claim", href: "/finance/expenses/new", icon: FileText },
  { label: "New proposal", href: "/crm/proposals/new", icon: UserPlus },
  { label: "New project", href: "/projects?new=1", icon: FolderPlus },
];

export function Topbar() {
  const [open, setOpen] = useState(false);
  const { toggle } = useSidebar();
  const createRef = useRef<HTMLDivElement>(null);
  // Close Create menu on outside tap/click and on Escape; onMouseLeave didn't fire on touch.
  useEffect(() => {
    if (!open) return;
    const away = (e: PointerEvent) => {
      if (!createRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", away);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("pointerdown", away);
      document.removeEventListener("keydown", esc);
    };
  }, [open]);
  return (
    <header className="sticky top-0 z-30 flex h-[68px] shrink-0 items-center justify-between gap-3 border-b border-line bg-surface px-4 md:px-8">
      {/* Mobile menu button */}
      <button
        type="button"
        onClick={toggle}
        aria-label="Open navigation"
        className="flex size-10 shrink-0 items-center justify-center rounded-control border border-line bg-surface text-ink hover:bg-subtle md:hidden"
      >
        <Menu className="size-5" strokeWidth={1.9} />
      </button>

      <label className="relative hidden h-10 min-w-0 flex-1 items-center md:flex xl:w-[420px] xl:max-w-[420px] xl:flex-none">
        <Search className="pointer-events-none absolute left-3 size-4 text-muted" strokeWidth={1.9} />
        <input
          placeholder="Search invoices, clients, projects, assets..."
          className="h-10 w-full rounded-control border border-line bg-subtle pr-16 pl-9 text-[13px] font-medium outline-none placeholder:text-muted focus:border-primary focus:bg-surface"
        />
        <kbd className="absolute right-2.5 rounded-[6px] border border-line bg-surface px-1.5 py-0.5 text-[11px] font-semibold text-muted">Ctrl K</kbd>
      </label>

      <div className="ml-auto flex items-center gap-2 md:ml-0 md:gap-3">
        <Link href="/admin/integrations" className="hidden h-[27px] items-center gap-1.5 rounded-full bg-success-soft px-2.5 text-xs font-semibold text-success sm:inline-flex">
          <span className="size-[7px] rounded-full bg-success" />
          Synced
        </Link>

        <div className="relative" ref={createRef}>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-label="Create"
            aria-expanded={open}
            className="inline-flex size-10 items-center justify-center rounded-control bg-primary-soft text-sm font-semibold text-primary hover:bg-[#cfdcee] sm:h-[38px] sm:w-auto sm:gap-2 sm:px-4"
          >
            <Plus className="size-4" strokeWidth={2.2} />
            <span className="hidden sm:inline">Create</span>
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-52 rounded-xl border border-line bg-surface p-1.5 shadow-dialog">
              {createItems.map(({ label, href, icon: Icon }) => (
                <Link key={href} href={href} onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold text-ink hover:bg-subtle">
                  <Icon className="size-4 text-primary" strokeWidth={1.9} />
                  {label}
                </Link>
              ))}
            </div>
          )}
        </div>

        <Link href="/notifications" className="inline-flex h-[35px] items-center gap-1.5 rounded-control border border-line bg-surface px-2.5 hover:bg-subtle sm:px-3" aria-label="Notifications">
          <Bell className="size-[17px] text-primary" strokeWidth={1.9} />
          <span className="inline-flex h-4 min-w-[19px] items-center justify-center rounded-full bg-danger px-1 text-[11px] font-bold text-white">8</span>
        </Link>

        <span className="hidden h-7 w-px bg-line sm:block" />

        <Link href="/admin/settings" className="flex items-center gap-2.5">
          <span className="flex size-[34px] items-center justify-center rounded-full bg-success-soft text-xs font-bold text-ink">{currentUser.initials}</span>
          <span className="hidden flex-col leading-tight xl:flex">
            <span className="text-[13px] font-semibold text-ink">{currentUser.name}</span>
            <span className="text-[11px] text-muted">{currentUser.company}</span>
          </span>
          <ChevronDown className="hidden size-4 text-muted xl:block" />
        </Link>
      </div>
    </header>
  );
}
