"use client";

import { ServiceHistory } from "./service-history";
import { useProcurement } from "./procurement-store";
import Link from "next/link";
import { AssetLifecycle } from "./asset-lifecycle";
import { AssetActions } from "./asset-actions";
import { useAssets } from "./asset-store";
import { chartColors, SimpleLineChart } from "@/components/charts";
import { StatusBadge } from "@/components/domain/status";
import { Facts } from "@/components/inventory/records";
import { Card, CardHeader } from "@/components/ui/card";
import { LegendDot, PageHeader } from "@/components/ui/misc";
import { assetStatusTone } from "@/lib/mock/inventory";
import { formatLKR } from "@/lib/utils";

export function AssetDetails({ id }: { id: string }) {
  const { assets, ready, unavailable } = useAssets();
  const { orders } = useProcurement();
  const asset = assets.find(a => a.id === id);
  if (!asset && !ready) return <p role="status">Loading asset…</p>;
  if (!asset) return (
    <PageHeader title="Asset unavailable" breadcrumb="Inventory / Asset register"
      subtitle="This record is not available in this browser." backHref="/inventory/assets" />
  );
  const request = orders.find(r => r.id === asset.po.requestId);
  const series = [
    { key: "book", label: "Book value", color: chartColors.blue },
    { key: "market", label: "Market estimate", color: chartColors.orange, dashed: true },
  ];
  return (
    <>
      <PageHeader breadcrumb="Inventory / Asset register" backHref="/inventory/assets"
        title={asset.name} subtitle={asset.tag + " · " + asset.category}
        actions={!asset.archived && !unavailable && <AssetActions asset={asset} />}
        badge={asset.archived ? <StatusBadge status="Archived" /> : <StatusBadge status={asset.status} tone={assetStatusTone[asset.status]} />} />
      {unavailable && <p role="alert">Local data unavailable. Showing sample assets only.</p>}
      {!unavailable && <AssetLifecycle asset={asset} />}
      <div className="grid gap-5 lg:grid-cols-2">
        <Facts title="Asset information" rows={[
          ["Model", asset.model], ["Serial number", asset.serial], ["Location", asset.locationDetail],
          ["Assigned to", asset.assignedTo ?? "Unassigned"], ["Role", asset.assigneeRole],
          ["Project", asset.project?.name], ["Warranty", asset.warranty],
        ]} />
        <Facts title="Purchase and valuation" rows={[
          ["Vendor", asset.vendor], ["Purchased", asset.purchaseDate],
          ["Purchase order", request ?
            <Link className="text-primary underline" href={`/inventory/procurement/${request.id}`}>{asset.po.number}</Link>
            : asset.po.number],
          ["Expense", asset.expense.id], ["Useful life", asset.usefulLifeYears + " years"],
          ["Purchase price", formatLKR(asset.value)], ["Book value", formatLKR(asset.bookValue)],
        ]} />
        <Card className="min-w-0">
          <CardHeader title="Depreciation" subtitle="First year · LKR thousands" />
          {asset.depreciation.length === 0 ? <p className="text-sm text-ink-2">No depreciation series for this valuation.</p> : <>
          <div className="overflow-x-auto">
            <div className="min-w-[410px]"><SimpleLineChart data={asset.depreciation} xKey="month" series={series} /></div>
          </div>
          <div className="flex flex-wrap gap-4">
            {series.map(s => <LegendDot key={s.key} label={s.label} color={s.color} />)}
          </div>
          </>}
        </Card>
        <div className="space-y-5">
          {!!asset.serviceHistory?.length && <ServiceHistory rows={asset.serviceHistory.map(record => ({ asset, record }))} />}
          {asset.maintenance.length > 0 && <Facts title="Maintenance" rows={asset.maintenance.map(m => [m.label, m.value])} />}
          <Card>
            <CardHeader title="Activity history" />
            {asset.history.map((event, index) => (
              <div key={index + event.title + event.sub} className="text-sm">
                <strong>{event.title}</strong>
                <p className="text-ink-2">{event.who} · {event.sub}</p>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </>
  );
}
