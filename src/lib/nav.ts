import type { LucideIcon } from "lucide-react";
import { Bell, ChartColumn, LayoutGrid, Package, SquareKanban, Users, Wallet } from "lucide-react";

export type NavLeaf = { label: string; href: string; match?: string[] };
export type NavGroup = { label: string; icon: LucideIcon; base: string; items: NavLeaf[] };
export type NavLink = { label: string; icon: LucideIcon; href: string };

export const workspaceNav: NavLink[] = [
  { label: "Dashboard", icon: LayoutGrid, href: "/dashboard" },
  { label: "Notifications", icon: Bell, href: "/notifications" },
];

export const moduleNav: NavGroup[] = [
  {
    label: "Finance & Accounting",
    icon: Wallet,
    base: "/finance",
    items: [
      { label: "Overview", href: "/finance" },
      { label: "Invoices", href: "/finance/invoices" },
      { label: "Expenses", href: "/finance/expenses" },
      { label: "Budgets", href: "/finance/budgets" },
      { label: "Payments", href: "/finance/payments" },
    ],
  },
  {
    label: "CRM & Sales",
    icon: Users,
    base: "/crm",
    items: [
      { label: "Overview", href: "/crm" },
      { label: "Leads", href: "/crm/leads" },
      { label: "Sales Pipeline", href: "/crm/pipeline", match: ["/crm/deals"] },
      { label: "Clients", href: "/crm/clients" },
      { label: "Proposals & Contracts", href: "/crm/proposals" },
    ],
  },
  {
    label: "Projects & Resources",
    icon: SquareKanban,
    base: "/projects",
    items: [
      { label: "Overview", href: "/projects" },
      { label: "Project Workspace", href: "/projects/prj-031" },
      { label: "Timesheets", href: "/projects/timesheets" },
      { label: "Milestones", href: "/projects/milestones" },
      { label: "Resource Allocation", href: "/projects/resources" },
    ],
  },
  {
    label: "Inventory & Assets",
    icon: Package,
    base: "/inventory",
    items: [
      { label: "Overview", href: "/inventory" },
      { label: "Asset Register", href: "/inventory/assets" },
      { label: "Software Licenses", href: "/inventory/licenses" },
      { label: "Procurement", href: "/inventory/procurement" },
    ],
  },
  {
    label: "Admin & Analytics",
    icon: ChartColumn,
    base: "/admin",
    items: [
      { label: "Reports & Analytics", href: "/admin/reports" },
      { label: "AI Monthly Report", href: "/admin/ai-report" },
      { label: "Integration Hub", href: "/admin/integrations" },
      { label: "Users & Roles", href: "/admin/users" },
      { label: "Audit Log", href: "/admin/audit-log" },
      { label: "Settings", href: "/admin/settings" },
    ],
  },
];

/** Picks the most specific submenu item matching the current path. */
export function activeLeaf(pathname: string, group: NavGroup): string | null {
  let best: { href: string; len: number } | null = null;
  for (const item of group.items) {
    const candidates = [item.href, ...(item.match ?? [])];
    for (const c of candidates) {
      const hit = pathname === c || (c !== group.base && pathname.startsWith(c + "/"));
      if (hit && (!best || c.length > best.len)) best = { href: item.href, len: c.length };
    }
  }
  if (!best && pathname === group.base) return group.base;
  if (!best && pathname.startsWith(group.base + "/")) {
    if (group.base === "/projects") return "/projects/prj-031";
  }
  return best?.href ?? null;
}
