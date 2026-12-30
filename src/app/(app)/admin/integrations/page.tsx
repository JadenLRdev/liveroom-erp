import type { Metadata } from "next";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, ChartColumn, Database, FileText, Package, SquareKanban, Users, Wallet } from "lucide-react";
import { NewAutomationButton } from "@/components/admin/new-automation";
import { Toaster } from "@/components/admin/toast";
import { StatusBadge } from "@/components/domain/status";
import { Badge, ModuleTag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Flow, IconTile, PageHeader } from "@/components/ui/misc";
import { TD, TH, THead, TR, Table } from "@/components/ui/table";
import { automations } from "@/lib/mock/admin";

export const metadata: Metadata = { title: "Integration Hub" };

/** Map coordinates come from the Figma frame (1078 x 290 canvas). */
const W = 1078;
const H = 290;
const pct = (v: number, of: number) => `${(v / of) * 100}%`;

const nodes: { label: string; meta: string; icon: LucideIcon; href: string; x: number; y: number }[] = [
  { label: "Finance & Accounting", meta: "Module 1 | 38 ms", icon: Wallet, href: "/finance", x: 40, y: 80 },
  { label: "CRM & Sales", meta: "Module 2 | 41 ms", icon: Users, href: "/crm", x: 40, y: 196 },
  { label: "Projects & Resources", meta: "Module 3 | 36 ms", icon: SquareKanban, href: "/projects", x: 818, y: 80 },
  { label: "Inventory & Assets", meta: "Module 4 | 44 ms", icon: Package, href: "/inventory", x: 818, y: 196 },
  { label: "Admin & Analytics", meta: "Module 5 | 29 ms", icon: ChartColumn, href: "/admin/reports", x: 429, y: 4 },
];

const flows: { d: string; label: string; x: number; y: number }[] = [
  { d: "M260,118 C350,118 345,165 429,165", label: "Invoices & payments", x: 344, y: 141 },
  { d: "M260,234 C350,234 345,205 429,205", label: "Won deals & contracts", x: 344, y: 220 },
  { d: "M818,118 C728,118 733,165 649,165", label: "Timesheets & milestones", x: 734, y: 141 },
  { d: "M818,234 C728,234 733,205 649,205", label: "Procurement & assets", x: 734, y: 220 },
  { d: "M539,80 L539,130", label: "Users, audit & reports", x: 620, y: 105 },
];

export default function IntegrationsPage() {
  return (
    <>
      <PageHeader
        breadcrumb="Admin & Analytics / Integration Hub"
        title="Integration Hub"
        badge={<Badge tone="success">All systems healthy</Badge>}
        actions={
          <>
            <Button icon={FileText}>API docs</Button>
            <NewAutomationButton />
          </>
        }
      />

      <Card>
        <CardHeader
          title="Module Connection Map"
          action={
            <div className="flex items-center gap-4 text-xs font-medium text-ink-2">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-primary-strong" /> Data flow
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-success" /> Healthy
              </span>
            </div>
          }
        />
        <div className="-mx-5 overflow-x-auto scrollbar-thin md:mx-0">
          <div className="relative mx-5 min-w-[780px] md:mx-0 md:w-full" style={{ height: H }}>
          <svg viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none" className="absolute inset-0 size-full" aria-hidden>
            {flows.map((f) => (
              <path key={f.label} d={f.d} fill="none" stroke="#f68e3f" strokeWidth={2} strokeDasharray="6 5" vectorEffect="non-scaling-stroke" />
            ))}
          </svg>

          {flows.map((f) => (
            <span
              key={f.label}
              className="absolute inline-flex h-[21px] -translate-x-1/2 -translate-y-1/2 items-center rounded-full border border-line bg-surface px-2.5 text-[10.5px] font-semibold whitespace-nowrap text-ink-2"
              style={{ left: pct(f.x, W), top: f.y }}
            >
              {f.label}
            </span>
          ))}

          {nodes.map((n) => (
            <Link
              key={n.label}
              href={n.href}
              className="absolute flex h-[76px] items-center gap-2.5 rounded-control border border-line bg-surface px-3 shadow-card transition-shadow hover:shadow-md"
              style={{ left: pct(n.x, W), top: n.y, width: pct(220, W) }}
            >
              <IconTile icon={n.icon} size={36} />
              <span className="flex min-w-0 flex-col gap-1">
                <span className="truncate text-[13px] font-semibold text-ink">{n.label}</span>
                <span className="flex items-center gap-1.5 text-[11px] text-muted">
                  <span className="size-1.5 rounded-full bg-success" />
                  {n.meta}
                </span>
              </span>
            </Link>
          ))}

          <div
            className="absolute flex h-[100px] flex-col items-center justify-center gap-1 rounded-control bg-ink text-center"
            style={{ left: pct(429, W), top: 130, width: pct(220, W) }}
          >
            <Database className="size-5 text-primary-strong" strokeWidth={1.9} />
            <span className="text-sm font-bold text-white">LiveroomOne Core</span>
            <span className="text-[11px] text-sidebar-muted">PostgreSQL + Drizzle ORM</span>
            <span className="text-[11px] text-sidebar-muted">Next.js API routes | NextAuth</span>
          </div>
          </div>
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Automated cross-module workflows"
          action={
            <Link href="/admin/audit-log" className="inline-flex items-center gap-1 text-[13px] font-semibold text-primary hover:underline">
              Audit log <ArrowRight className="size-3.5" />
            </Link>
          }
        />
        <Table>
          <THead>
            <TH className="w-[29%]">When</TH>
            <TH>Flow</TH>
            <TH className="w-[29%]">Then</TH>
            <TH align="right">Runs (30 d)</TH>
            <TH>Status</TH>
          </THead>
          <tbody>
            {automations.map((a) => (
              <TR key={a.when}>
                <TD className="font-semibold text-ink">{a.when}</TD>
                <TD>
                  {a.from === "Modules 1-4" ? (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="inline-flex h-5 items-center rounded-[6px] border border-line bg-subtle px-2 text-[11px] font-semibold text-ink-2">
                        {a.from}
                      </span>
                      <ArrowRight className="size-3 text-ink-2" />
                      <ModuleTag>{a.to}</ModuleTag>
                    </span>
                  ) : (
                    <Flow from={a.from} to={a.to} />
                  )}
                </TD>
                <TD>{a.then}</TD>
                <TD align="right" className="font-semibold text-ink tabular-nums">
                  {a.runs}
                </TD>
                <TD>
                  <StatusBadge status={a.status} />
                </TD>
              </TR>
            ))}
          </tbody>
        </Table>
      </Card>

      <Toaster />
    </>
  );
}
