"use client";

import { createContext, useContext, useMemo, useState } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ChartColumn,
  Bell,
  Building2,
  Check,
  Database,
  FileText,
  Hash,
  LayoutGrid,
  Package,
  Percent,
  Plug,
  Shield,
  SquareKanban,
  Upload,
  Users,
  Wallet,
} from "lucide-react";
import { Badge, ModuleTag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Select, Switch } from "@/components/ui/form";
import { IconTile } from "@/components/ui/misc";
import { initialSettings, lastSequence, type SettingsState } from "@/lib/mock/admin";
import { cn, formatNumber } from "@/lib/utils";
import { toast } from "./toast";

type SettingsCtx = {
  s: SettingsState;
  update: (fn: (d: SettingsState) => SettingsState) => void;
  dirty: boolean;
  save: () => void;
  discard: () => void;
};

const Ctx = createContext<SettingsCtx | null>(null);

function useSettings() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useSettings must be used inside <SettingsProvider>");
  return ctx;
}

export function SettingsProvider({ children }: { children: React.ReactNode }) {
  const [saved, setSaved] = useState(initialSettings);
  const [s, setS] = useState(initialSettings);
  const value = useMemo<SettingsCtx>(() => {
    const dirty = JSON.stringify(s) !== JSON.stringify(saved);
    return {
      s,
      dirty,
      update: (fn) => setS((cur) => fn(cur)),
      save: () => {
        setSaved(s);
        toast("Settings saved - the change was recorded in the audit log");
      },
      discard: () => {
        setS(saved);
        toast("Unsaved changes discarded");
      },
    };
  }, [s, saved]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function UnsavedBadge() {
  const { dirty } = useSettings();
  return dirty ? <Badge tone="warning">Unsaved changes</Badge> : null;
}

export function SettingsActions() {
  const { dirty, save, discard } = useSettings();
  return (
    <>
      <Button onClick={discard} disabled={!dirty}>
        Discard
      </Button>
      <Button variant="primary" icon={Check} onClick={save} disabled={!dirty}>
        Save changes
      </Button>
    </>
  );
}

/* ------------------------------------------------------------------ */

const navItems: { label: string; icon: LucideIcon; target: string; href?: string }[] = [
  { label: "Company profile", icon: Building2, target: "company" },
  { label: "Tax & numbering", icon: Percent, target: "tax" },
  { label: "Modules", icon: LayoutGrid, target: "modules" },
  { label: "Security", icon: Shield, target: "security" },
  { label: "Users & roles", icon: Users, target: "users", href: "/admin/users" },
  { label: "Notifications", icon: Bell, target: "notifications" },
  { label: "Integrations & API", icon: Plug, target: "integrations", href: "/admin/integrations" },
  { label: "Data & backups", icon: Database, target: "backups" },
  { label: "Audit retention", icon: FileText, target: "audit-retention" },
];

export function SettingsNav() {
  const [active, setActive] = useState("company");
  const itemCls =
    "flex h-[37px] shrink-0 items-center gap-2.5 whitespace-nowrap rounded-control px-3 text-[13px] transition-colors";
  return (
    <nav className="card -mx-4 flex flex-row gap-0.5 self-start overflow-x-auto p-[11px] scrollbar-thin xl:sticky xl:top-[92px] xl:mx-0 xl:flex-col xl:overflow-visible">
      {navItems.map((item) => {
        const Icon = item.icon;
        const isActive = active === item.target;
        if (item.href) {
          return (
            <Link key={item.label} href={item.href} className={cn(itemCls, "font-medium text-ink-2 hover:bg-subtle hover:text-ink")}>
              <Icon className="size-[17px] text-muted" strokeWidth={1.9} />
              {item.label}
            </Link>
          );
        }
        return (
          <button
            key={item.label}
            type="button"
            onClick={() => {
              setActive(item.target);
              document.getElementById(item.target)?.scrollIntoView({ behavior: "smooth", block: "start" });
            }}
            className={cn(
              itemCls,
              "text-left",
              isActive ? "bg-primary-softer font-semibold text-primary" : "font-medium text-ink-2 hover:bg-subtle hover:text-ink",
            )}
          >
            <Icon className={cn("size-[17px]", isActive ? "text-primary" : "text-muted")} strokeWidth={1.9} />
            {item.label}
          </button>
        );
      })}
    </nav>
  );
}

/* ------------------------------------------------------------------ */

export function CompanyProfileCard() {
  const { s, update } = useSettings();
  const set = (key: "companyName" | "registration" | "vatNumber" | "currency" | "fiscalYear" | "timeZone", v: string) =>
    update((d) => ({ ...d, [key]: v }));
  return (
    <Card id="company" className="scroll-mt-[92px]">
      <CardHeader title="Company profile" />
      <div className="flex items-center gap-3.5">
        <span className="flex size-14 items-center justify-center rounded-[14px] bg-primary-strong text-xl font-extrabold text-ink">LR</span>
        <div className="flex flex-col gap-1.5">
          <span className="text-[15px] font-bold text-ink">{s.companyName || "Company name"}</span>
          <Button icon={Upload} size="sm" className="h-9 w-fit" onClick={() => toast("Logo uploaded - shown on invoices, proposals and POs")}>
            Upload new logo
          </Button>
        </div>
      </div>
      <div className="grid grid-cols-1 gap-x-4 gap-y-4 md:grid-cols-2">
        <Field label="Company name">
          <Input value={s.companyName} onChange={(e) => set("companyName", e.target.value)} />
        </Field>
        <Field label="Registration number">
          <Input value={s.registration} onChange={(e) => set("registration", e.target.value)} />
        </Field>
        <Field label="VAT number">
          <Input value={s.vatNumber} onChange={(e) => set("vatNumber", e.target.value)} />
        </Field>
        <Field label="Base currency">
          <Select options={["LKR - Sri Lankan Rupee", "USD - US Dollar", "EUR - Euro"]} value={s.currency} onChange={(e) => set("currency", e.target.value)} />
        </Field>
        <Field label="Fiscal year">
          <Select options={["January - December", "April - March"]} value={s.fiscalYear} onChange={(e) => set("fiscalYear", e.target.value)} />
        </Field>
        <Field label="Time zone">
          <Select
            options={["(GMT+05:30) Asia/Colombo", "(GMT+04:00) Asia/Dubai", "(GMT+00:00) UTC"]}
            value={s.timeZone}
            onChange={(e) => set("timeZone", e.target.value)}
          />
        </Field>
      </div>
    </Card>
  );
}

/* ------------------------------------------------------------------ */

const moduleRows: { key: keyof SettingsState["modules"]; label: string; desc: string; icon: LucideIcon }[] = [
  { key: "finance", label: "Finance & Accounting", desc: "Invoices, expenses, budgets, payments", icon: Wallet },
  { key: "crm", label: "CRM & Sales", desc: "Leads, deals, clients, contracts", icon: Users },
  { key: "projects", label: "Projects & Resources", desc: "Tasks, timesheets, milestones", icon: SquareKanban },
  { key: "inventory", label: "Inventory & Assets", desc: "Assets, licenses, procurement", icon: Package },
  { key: "admin", label: "Admin & Analytics", desc: "Required - users, audit, reports", icon: ChartColumn },
];

export function ModulesCard() {
  const { s, update } = useSettings();
  return (
    <Card id="modules" className="scroll-mt-[92px] gap-2">
      <CardHeader title="Modules" subtitle="All five modules share one database" />
      <div className="flex flex-col">
        {moduleRows.map((m) => (
          <div key={m.key} className="flex items-center justify-between gap-3 border-b border-line py-2.5 last:border-b-0">
            <div className="flex items-center gap-2.5">
              <IconTile icon={m.icon} size={32} />
              <div className="flex flex-col gap-0.5">
                <span className="text-[13px] font-semibold text-ink">{m.label}</span>
                <span className="text-xs text-muted">{m.desc}</span>
              </div>
            </div>
            <Switch
              checked={s.modules[m.key]}
              onChange={(v) => {
                if (m.key === "admin") {
                  toast("Admin & Analytics is required and cannot be turned off");
                  return;
                }
                update((d) => ({ ...d, modules: { ...d.modules, [m.key]: v } }));
              }}
            />
          </div>
        ))}
      </div>
    </Card>
  );
}

export function SecurityCard() {
  const { s, update } = useSettings();
  const toggles: { key: Exclude<keyof SettingsState["security"], "sessionTimeout">; label: string }[] = [
    { key: "twoFactor", label: "Require two-factor sign-in" },
    { key: "sso", label: "Single sign-on (Microsoft Entra ID)" },
    { key: "lockout", label: "Lock account after 5 failed attempts" },
    { key: "ipAllowList", label: "IP allow-list for admins" },
  ];
  return (
    <Card id="security" className="scroll-mt-[92px] gap-3.5">
      <CardHeader title="Security" subtitle="Applies to every user" />
      {toggles.map((t) => (
        <div key={t.key} className="flex items-center justify-between gap-3">
          <span className="text-[13px] font-medium text-ink-2">{t.label}</span>
          <Switch checked={s.security[t.key]} onChange={(v) => update((d) => ({ ...d, security: { ...d.security, [t.key]: v } }))} />
        </div>
      ))}
      <Field label="Session timeout">
        <Select
          options={["15 minutes", "30 minutes", "1 hour", "8 hours"]}
          value={s.security.sessionTimeout}
          onChange={(e) => update((d) => ({ ...d, security: { ...d.security, sessionTimeout: e.target.value } }))}
        />
      </Field>
    </Card>
  );
}

/* ------------------------------------------------------------------ */

const taxRows: { key: "vat" | "sscl" | "wht"; label: string; desc: string }[] = [
  { key: "vat", label: "VAT", desc: "Standard rate on invoices" },
  { key: "sscl", label: "SSCL", desc: "Social Security Contribution Levy" },
  { key: "wht", label: "WHT", desc: "Withholding tax on services" },
];

export function TaxRatesCard() {
  const { s, update } = useSettings();
  const vat = Number.parseFloat(s.taxes.vat) || 0;
  const net = 100_000;
  const gross = s.taxes.pricesIncludeTax ? net : net * (1 + vat / 100);
  return (
    <Card id="tax" className="scroll-mt-[92px] gap-3.5">
      <CardHeader title="Tax rates" subtitle="Applied to new invoices and expenses" icon={<IconTile icon={Percent} size={32} />} />
      {taxRows.map((t) => (
        <div key={t.key} className="flex items-center justify-between gap-3">
          <div className="flex flex-col gap-0.5">
            <span className="text-[13px] font-semibold text-ink">{t.label}</span>
            <span className="text-xs text-muted">{t.desc}</span>
          </div>
          <Input
            inputMode="decimal"
            value={s.taxes[t.key]}
            onChange={(e) => update((d) => ({ ...d, taxes: { ...d.taxes, [t.key]: e.target.value.replace(/[^\d.]/g, "") } }))}
            trailing={<span className="text-[13px] font-semibold">%</span>}
            className="h-9 w-[96px] text-right tabular-nums"
          />
        </div>
      ))}
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-medium text-ink-2">Prices include tax</span>
        <Switch checked={s.taxes.pricesIncludeTax} onChange={(v) => update((d) => ({ ...d, taxes: { ...d.taxes, pricesIncludeTax: v } }))} />
      </div>
      <p className="rounded-control bg-subtle px-3 py-2 text-xs text-ink-2">
        Example: LKR {formatNumber(net)} {s.taxes.pricesIncludeTax ? "incl." : "+"} VAT {vat}% ={" "}
        <span className="font-bold text-ink">LKR {formatNumber(Math.round(gross))}</span>
      </p>
    </Card>
  );
}

const numberingRows: { key: keyof SettingsState["numbering"]; label: string }[] = [
  { key: "invoice", label: "Invoices" },
  { key: "expense", label: "Expenses" },
  { key: "po", label: "Purchase orders" },
  { key: "project", label: "Projects" },
  { key: "deal", label: "Deals" },
];

function nextNumber(format: string, seq: number) {
  const match = format.match(/#+/);
  if (!match) return `${format}${seq}`;
  return format.replace(match[0], String(seq).padStart(match[0].length, "0"));
}

export function NumberingCard() {
  const { s, update } = useSettings();
  return (
    <Card id="numbering" className="scroll-mt-[92px] gap-3">
      <CardHeader title="Numbering formats" subtitle="# is replaced by the next sequence number" icon={<IconTile icon={Hash} size={32} />} />
      {numberingRows.map((n) => (
        <div key={n.key} className="grid grid-cols-[108px_1fr_auto] items-center gap-3">
          <span className="text-[13px] font-semibold text-ink">{n.label}</span>
          <Input
            value={s.numbering[n.key]}
            onChange={(e) => update((d) => ({ ...d, numbering: { ...d.numbering, [n.key]: e.target.value.toUpperCase() } }))}
            className="h-9 font-mono text-[13px]"
          />
          <span className="w-[118px] text-right text-xs text-muted">
            Next <span className="font-mono font-semibold text-ink">{nextNumber(s.numbering[n.key], lastSequence[n.key] + 1)}</span>
          </span>
        </div>
      ))}
    </Card>
  );
}

/* ------------------------------------------------------------------ */

const notificationRows: { key: keyof SettingsState["notifications"]; label: string; desc: string; module: string }[] = [
  { key: "overdue", label: "Overdue invoice alerts", desc: "Email the account owner when an invoice passes its due date", module: "Finance" },
  { key: "budget", label: "Budget threshold alerts", desc: "When a project budget passes 80% of its value", module: "Projects" },
  { key: "licenses", label: "License expiry alerts", desc: "30, 14 and 7 days before a software license expires", module: "Inventory" },
  { key: "lowStock", label: "Low-stock alerts", desc: "When consumables fall below their reorder level", module: "Inventory" },
  { key: "approvals", label: "Approval requests", desc: "Expenses, timesheets and procurement waiting for approval", module: "All" },
  { key: "aiReport", label: "AI monthly report", desc: "Email Executive Management when the report is ready", module: "Admin" },
  { key: "digest", label: "Daily digest", desc: "One summary email at 08:00 instead of individual emails", module: "All" },
];

export function NotificationsCard() {
  const { s, update } = useSettings();
  return (
    <Card id="notifications" className="scroll-mt-[92px] gap-2">
      <CardHeader title="Notifications" subtitle="In-app and email alerts sent by the notification service" />
      <div className="flex flex-col">
        {notificationRows.map((n) => (
          <div key={n.key} className="flex items-center justify-between gap-3 border-b border-line py-2.5 last:border-b-0">
            <div className="flex flex-col gap-0.5">
              <span className="flex items-center gap-2 text-[13px] font-semibold text-ink">
                {n.label}
                <ModuleTag>{n.module}</ModuleTag>
              </span>
              <span className="text-xs text-muted">{n.desc}</span>
            </div>
            <Switch checked={s.notifications[n.key]} onChange={(v) => update((d) => ({ ...d, notifications: { ...d.notifications, [n.key]: v } }))} />
          </div>
        ))}
      </div>
    </Card>
  );
}

export function BackupsCard() {
  const { s, update } = useSettings();
  return (
    <Card id="backups" className="scroll-mt-[92px] gap-3.5">
      <CardHeader title="Data & backups" subtitle="Managed PostgreSQL" />
      <div className="flex items-center justify-between gap-3">
        <span className="text-[13px] font-medium text-ink-2">Daily backup at 02:00</span>
        <Switch checked={s.backups.daily} onChange={(v) => update((d) => ({ ...d, backups: { ...d.backups, daily: v } }))} />
      </div>
      <div className="flex items-center gap-2 rounded-control border border-line bg-subtle px-3 py-2.5 text-xs">
        <span className={cn("size-2 rounded-full", s.backups.daily ? "bg-success" : "bg-warning")} />
        <span className="text-ink-2">
          Last backup <span className="font-semibold text-ink">today 02:00</span> | 1.8 GB
        </span>
      </div>
      <Field label="Keep backups for">
        <Select
          options={["7 days", "30 days", "90 days"]}
          value={s.backups.backupRetention}
          onChange={(e) => update((d) => ({ ...d, backups: { ...d.backups, backupRetention: e.target.value } }))}
        />
      </Field>
      <div id="audit-retention" className="scroll-mt-[92px]">
        <Field label="Audit log retention" hint="Each entry keeps user, action, module, record, old and new values, IP address and time.">
          <Select
            options={["1 year", "3 years", "7 years"]}
            value={s.backups.auditRetention}
            onChange={(e) => update((d) => ({ ...d, backups: { ...d.backups, auditRetention: e.target.value } }))}
          />
        </Field>
      </div>
    </Card>
  );
}
