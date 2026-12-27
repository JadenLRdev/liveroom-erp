import Link from "next/link";
import { notFound } from "next/navigation";
import { chartColors, SimpleLineChart } from "@/components/charts";
import { StatusBadge } from "@/components/domain/status";
import { Facts } from "@/components/inventory/records";
import { Card, CardHeader } from "@/components/ui/card";
import { LegendDot, PageHeader } from "@/components/ui/misc";
import { assets, assetStatusTone, procurementRequests } from "@/lib/mock/inventory";
import { formatLKR } from "@/lib/utils";

export const metadata = { title: "Asset details" };
export const generateStaticParams = () => assets.map(({ id }) => ({ id }));

export default async function AssetPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const asset = assets.find(a => a.id === id);
  if (!asset) notFound();
  const request = procurementRequests.find(r => r.id === asset.po.requestId);
  const series = [
    { key: "book", label: "Book value", color: chartColors.blue },
    { key: "market", label: "Market estimate", color: chartColors.orange, dashed: true },
  ];
  return (
    <>
      <PageHeader breadcrumb="Inventory / Asset register" backHref="/inventory/assets"
        title={asset.name} subtitle={asset.tag + " · " + asset.category}
        badge={<StatusBadge status={asset.status} tone={assetStatusTone[asset.status]} />} />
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
          <div className="overflow-x-auto">
            <div className="min-w-[410px]"><SimpleLineChart data={asset.depreciation} xKey="month" series={series} /></div>
          </div>
          <div className="flex flex-wrap gap-4">
            {series.map(s => <LegendDot key={s.key} label={s.label} color={s.color} />)}
          </div>
        </Card>
        <div className="space-y-5">
          <Facts title="Maintenance" rows={asset.maintenance.map(m => [m.label, m.value])} />
          <Card>
            <CardHeader title="Activity history" />
            {asset.history.map(event => (
              <div key={event.title + event.sub} className="text-sm">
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
