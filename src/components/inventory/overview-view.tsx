"use client";

import { useAdditions } from "./additions";
import { CircleCheck, Key, Package, Plus, QrCode, Wallet } from "lucide-react";
import { DonutChart } from "@/components/charts";
import { ListRow, ProcurementStatusBadge } from "@/components/inventory/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Flow, KpiCard, LegendDot, PageHeader, Progress } from "@/components/ui/misc";
import { cn, formatLKR } from "@/lib/utils";
import { maintenanceDue, procurementRequests, renewalTone, utilizationByCategory as categories, valueByCategory as values } from "@/lib/mock/inventory";

const inProgress = ["pr-0442", "pr-0444", "pr-0446"].map((id) => procurementRequests.find((r) => r.id === id)!);

export default function InventoryOverviewPage() {
  const added = useAdditions();
  const book = 186400000 + added.assets.reduce((n, a) => n + a.bookValue, 0);
  const millions = (n: number) => Number((n / 1000000).toFixed(3)) + "M";
  const utilizationByCategory = categories.map(c => ({
    ...c, total: c.total + added.assets.filter(a => c.category.startsWith(a.category)).length,
  }));
  const valueByCategory = values.map(v => ({
    ...v, value: v.value + added.assets.filter(a => a.category === "Monitor" ? v.name === "Other" : v.name.startsWith(a.category))
      .reduce((n, a) => n + a.bookValue, 0) / 1000000,
  }));
  return (
    <>
      <PageHeader
        breadcrumb="Inventory & Assets / Overview"
        title="Inventory & Assets"
        actions={
          <>
            <Button disabled title="Unavailable in the reference demo" icon={QrCode}>Scan QR</Button>
            <Button variant="primary" icon={Plus} href="/inventory/procurement">
              Procurement Request
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4">
        <KpiCard label="Total Assets" value={(1248 + added.assets.length).toLocaleString("en-US")} icon={Package} delta="+36" note="this quarter" href="/inventory/assets" />
        <KpiCard label="Book Value" value={"LKR " + millions(book)} icon={Wallet} delta="-2.4%" deltaTone="neutral" note="after depreciation" href="/finance" />
        <KpiCard label="Utilization" value={Math.round(72400 / (842 + added.assets.length)) + "%"} icon={CircleCheck} delta="+3 pts" note="assigned & in use" />
        <KpiCard label="Licenses Expiring" value={14 + added.due.length} icon={Key} delta="30 days" deltaTone="warning" note={formatLKR(1200000 + added.due.reduce((n, l) => n + l.annual, 0), { compact: true }) + " renewals"} href="/inventory/licenses" />
      </div>

      <div className="grid grid-cols-1 2xl:grid-cols-[minmax(0,1fr)_360px] gap-5">
        <Card>
          <CardHeader title="Utilization by Category" subtitle="Assigned vs total units" action="View all" actionHref="/inventory/assets" />
          <div className="flex flex-col gap-4">
            {utilizationByCategory.map((c) => {
              const pct = Math.round((c.assigned / c.total) * 100);
              return (
                <div key={c.category} className="flex items-center gap-1 sm:gap-4 text-[13px]">
                  <span className="w-[72px] sm:w-[140px] shrink-0 font-medium text-ink-2">{c.category}</span>
                  <Progress value={pct} className="h-2.5 flex-1" />
                  <span className="w-[64px] sm:w-[90px] shrink-0 text-right font-medium text-ink-2 tabular-nums">
                    {c.assigned} / {c.total}
                  </span>
                  <span className="w-[34px] shrink-0 text-right font-bold text-ink tabular-nums">{pct}%</span>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <CardHeader title="Value by Category" subtitle="Book value, LKR" />
          <div className="flex flex-wrap items-center gap-4">
            <DonutChart
              data={valueByCategory}
              size={120}
              thickness={20}
              center={
                <>
                  <span className="text-base font-extrabold text-ink">{millions(book)}</span>
                  <span className="text-[11px] text-muted">LKR</span>
                </>
              }
            />
            <div className="flex flex-1 flex-col gap-2.5">
              {valueByCategory.map((s) => (
                <LegendDot key={s.name} color={s.color} label={s.name} value={millions(s.value * 1000000)} />
              ))}
            </div>
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-1 2xl:grid-cols-3 gap-5">
        <Card className="gap-1">
          <CardHeader
            title={
              <span className="flex items-center gap-2.5">
                <Flow from="Inventory" to="Finance" />
                Procurement
              </span>
            }
            action="All"
            actionHref="/inventory/procurement"
          />
          <div className="flex flex-col">
            {inProgress.map((r) => (
              <ListRow
                key={r.id}
                href={`/inventory/procurement/${r.id}`}
                title={r.boardTitle}
                sub={r.amountLabel}
                trailing={<ProcurementStatusBadge status={r.status} />}
              />
            ))}
          </div>
        </Card>

        <Card className="gap-1">
          <CardHeader title="Expiring licenses" action="All" actionHref="/inventory/licenses" />
          <div className="flex flex-col">
            {added.queue.map((l) => (
              <ListRow
                key={l.product}
                href="/inventory/licenses"
                title={l.product}
                sub={`${l.seats} | ${l.cost}`}
                trailing={<Badge tone={renewalTone(l.days)}>{l.days} days</Badge>}
              />
            ))}
          </div>
        </Card>

        <Card className="gap-1">
          <CardHeader title="Maintenance due" />
          <div className="flex flex-col">
            {maintenanceDue.map((m) => (
              <ListRow
                key={m.name}
                href={m.href}
                title={m.name}
                sub={m.sub}
                trailing={
                  <span className={cn("shrink-0 text-xs font-semibold", m.tone === "warning" ? "text-warning" : "text-ink-2")}>{m.due}</span>
                }
              />
            ))}
          </div>
        </Card>
      </div>
    </>
  );
}
