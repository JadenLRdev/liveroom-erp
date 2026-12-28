"use client";

import { useProcurement, tones } from "./procurement-store";
import Link from "next/link";
import { useLicenses, renewalLabel } from "./license-store";
import { useAssets } from "./asset-store";
import { ArrowRight, Box, CalendarClock, Gauge, Wallet } from "lucide-react";
import { chartColors, DonutChart } from "@/components/charts";
import { Badge, type Tone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { KpiCard, LegendDot, PageHeader, Progress } from "@/components/ui/misc";
import {
  assetCategories, maintenanceDue,
  renewalTone,
} from "@/lib/mock/inventory";


const palette = [chartColors.blue, chartColors.orange, chartColors.dark, chartColors.green, chartColors.grey];
const number = new Intl.NumberFormat("en-US");
const percent = (part: number, total: number) => total ? Math.round(part * 100 / total) : 0;

type QueueItem = { href: string; name: string; detail: string; state: string; tone: Tone };

function Queue({ title, rows }: { title: string; rows: QueueItem[] }) {
  return (
    <Card>
      <CardHeader title={title} action={<Badge dot={false}>{rows.length}</Badge>} />
      {rows.length === 0 && <p className="text-sm text-muted">No pending items</p>}
      <ul className="divide-y divide-line">
        {rows.map(({ name, detail, state, tone, href }) => (
          <li key={name + detail} className="flex items-center justify-between gap-2 py-3 first:pt-0 last:pb-0">
            <div className="min-w-0 text-sm font-medium text-ink">
              <Link href={href} className="text-primary hover:underline">{name}</Link>
              <p className="mt-1 text-xs text-muted">{detail}</p>
            </div>
            <Badge tone={tone}>{state}</Badge>
          </li>
        ))}
      </ul>
    </Card>
  );
}

export function InventoryOverview() {
  const { assets: records } = useAssets();
  const assets = records.filter(a => !a.archived);
  const scheduled: QueueItem[] = [];
  for (const asset of assets) {
    if (!asset.service) continue;
    scheduled.push({
      href: `/inventory/assets/${asset.id}`, name: asset.name,
      detail: asset.tag + " · " + asset.service.task,
      state: asset.status === "Maintenance" ? "In service" : asset.service.date,
      tone: asset.status === "Maintenance" ? "warning" : "info",
    });
  }
  scheduled.sort((a, b) => a.state.localeCompare(b.state));
  for (const m of maintenanceDue) {
    const asset = assets.find(a => m.href === `/inventory/assets/${a.id}`);
    if (m.href !== "/inventory/assets" && (!asset || asset.status === "Retired" || asset.service !== undefined)) continue;
    scheduled.push({ href: m.href, name: asset?.name ?? m.name, detail: m.sub, state: m.due, tone: m.tone });
  }
  const inUse = assets.filter(a => a.status === "In use").length;
  const book = assets.reduce((sum, a) => sum + a.bookValue, 0);
  const { orders } = useProcurement();
  const open = orders.filter(r => !r.archived && r.status !== "Draft" && r.status !== "Received" && r.status !== "Rejected");
  const { due: soon, expired } = useLicenses();
  const groups = assetCategories.map((name, i) => {
    const items = assets.filter(a => a.category === name);
    return {
      name, color: palette[i % palette.length], count: items.length,
      used: items.filter(a => a.status === "In use").length,
      value: items.reduce((sum, a) => sum + a.bookValue, 0),
    };
  });

  return (
    <>
      <PageHeader
        breadcrumb="Inventory / Overview"
        title="Inventory overview"
        subtitle="Sample data · Changes are saved in this browser only."
        actions={
          <>
            <Button href="/inventory/maintenance">Maintenance</Button>
            <Button href="/inventory/licenses">Software licenses</Button>
            <Button href="/inventory/procurement">Procurement</Button>
            <Button href="/inventory/assets" variant="primary" iconRight={ArrowRight}>
              Open asset register
            </Button>
          </>
        }
      />
      <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-4">
        <KpiCard label="Total assets" value={assets.length} icon={Box} note="Including retired equipment" />
        <KpiCard label="Book value" value={`LKR ${number.format(book)}`} icon={Wallet} note="After depreciation" />
        <KpiCard label="Utilization" value={`${percent(inUse, assets.length)}%`} icon={Gauge}
          note={`${inUse} of ${assets.length} assets in use`} />
        <KpiCard label="Licenses due" value={soon.length} icon={CalendarClock} note={`Within 30 days · ${expired.length} overdue`} href="/inventory/licenses" />
      </div>
      <div className="grid gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader title="Utilization by category" />
          {groups.map(g => (
            <div key={g.name} className="space-y-1.5">
              <div className="flex justify-between gap-2 text-sm">
                <span className="font-medium text-ink">{g.name}</span>
                <span className="text-muted">{g.used} of {g.count} in use</span>
              </div>
              <Progress value={percent(g.used, g.count)} />
            </div>
          ))}
        </Card>
        <Card>
          <CardHeader title="Book value by category" />
          <div className="flex flex-1 flex-wrap items-center justify-center gap-5">
            <DonutChart
              data={groups}
              size={176}
              center={<><span className="text-xs text-muted">LKR</span><strong>{number.format(book)}</strong></>}
            />
            <div className="min-w-48 flex-1 space-y-4">
              {groups.map(g => (
                <LegendDot key={g.name} color={g.color} label={g.name} value={`LKR ${number.format(g.value)}`} />
              ))}
            </div>
          </div>
        </Card>
      </div>
      <div className="grid items-start gap-5 2xl:grid-cols-3">
        <Queue title="Procurement in progress" rows={open.map(r => ({
          href: `/inventory/procurement/${r.id}`, name: r.title, detail: r.code, state: r.status, tone: tones[r.status],
        }))} />
        <Queue title="Renewal reminders" rows={[...expired, ...soon].map(l => ({
          href: "/inventory/licenses", name: l.record.product, detail: l.record.vendor + " · " + l.record.renews, state: renewalLabel(l.daysToRenewal), tone: renewalTone(l.daysToRenewal),
        }))} />
        <Queue title="Maintenance schedule" rows={scheduled} />
      </div>
    </>
  );
}
