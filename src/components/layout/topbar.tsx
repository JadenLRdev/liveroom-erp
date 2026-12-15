"use client";

import Link from "next/link";
import { useState } from "react";
import { Bell, ChevronDown, FileText, FolderPlus, Plus, Receipt, Search, UserPlus } from "lucide-react";
import { currentUser } from "@/lib/mock/common";

const createItems = [
  { label: "New invoice", href: "/finance/invoices/new", icon: Receipt },
  { label: "Expense claim", href: "/finance/expenses/new", icon: FileText },
  { label: "New proposal", href: "/crm/proposals/new", icon: UserPlus },
  { label: "New project", href: "/projects?new=1", icon: FolderPlus },
];

export function Topbar() {
  const [open, setOpen] = useState(false);
  return (
    <header className="sticky top-0 z-30 flex h-[68px] shrink-0 items-center justify-between border-b border-line bg-surface px-8">
      <label className="relative flex h-10 w-[420px] items-center">
        <Search className="pointer-events-none absolute left-3 size-4 text-muted" strokeWidth={1.9} />
        <input
          placeholder="Search invoices, clients, projects, assets..."
          className="h-10 w-full rounded-control border border-line bg-subtle pr-16 pl-9 text-[13px] font-medium outline-none placeholder:text-muted focus:border-primary focus:bg-surface"
        />
        <kbd className="absolute right-2.5 rounded-[6px] border border-line bg-surface px-1.5 py-0.5 text-[11px] font-semibold text-muted">Ctrl K</kbd>
      </label>

      <div className="flex items-center gap-3">
        <Link href="/admin/integrations" className="inline-flex h-[27px] items-center gap-1.5 rounded-full bg-success-soft px-2.5 text-xs font-semibold text-success">
          <span className="size-[7px] rounded-full bg-success" />
          Synced
        </Link>

        <div className="relative">
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-[38px] items-center gap-2 rounded-control bg-primary-soft px-4 text-sm font-semibold text-primary hover:bg-[#cfdcee]"
          >
            <Plus className="size-4" strokeWidth={2.2} />
            Create
          </button>
          {open && (
            <div className="absolute right-0 mt-2 w-52 rounded-xl border border-line bg-surface p-1.5 shadow-dialog" onMouseLeave={() => setOpen(false)}>
              {createItems.map(({ label, href, icon: Icon }) => (
                <Link key={href} href={href} onClick={() => setOpen(false)} className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] font-semibold text-ink hover:bg-subtle">
                  <Icon className="size-4 text-primary" strokeWidth={1.9} />
                  {label}
                </Link>
              ))}
            </div>
          )}
        </div>

        <Link href="/notifications" className="inline-flex h-[35px] items-center gap-1.5 rounded-control border border-line bg-surface px-3 hover:bg-subtle" aria-label="Notifications">
          <Bell className="size-[17px] text-primary" strokeWidth={1.9} />
          <span className="inline-flex h-4 min-w-[19px] items-center justify-center rounded-full bg-danger px-1 text-[11px] font-bold text-white">8</span>
        </Link>

        <span className="h-7 w-px bg-line" />

        <Link href="/admin/settings" className="flex items-center gap-2.5">
          <span className="flex size-[34px] items-center justify-center rounded-full bg-success-soft text-xs font-bold text-ink">{currentUser.initials}</span>
          <span className="flex flex-col leading-tight">
            <span className="text-[13px] font-semibold text-ink">{currentUser.name}</span>
            <span className="text-[11px] text-muted">{currentUser.company}</span>
          </span>
          <ChevronDown className="size-4 text-muted" />
        </Link>
      </div>
    </header>
  );
}
