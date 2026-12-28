"use client";

import { useAdditions } from "./additions";
import { FileText, Receipt, SquareKanban, Wallet } from "lucide-react";
import { TrendChart, chartColors } from "@/components/charts";
import {
  AssetActions,
  AssetDetailProvider,
  AssignedToCard,
  AssignmentHistoryCard,
  LiveAssetStatus,
  MaintenanceCard,
} from "@/components/inventory/asset-detail";
import { DetailField, LinkedRecord, categoryIcons } from "@/components/inventory/shared";
import { ModuleTag } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/misc";
import { formatLKR, formatNumber } from "@/lib/utils";
import { assets, procurementRequests } from "@/lib/mock/inventory";

export default function EquipmentDetails({ id }: { id: string }) {
  const added = useAdditions();
  const asset = assets.find(record => record.id === id) ?? added.assets.find(a => a.id === id);
  if (!asset && !added.ready) return <p role="status">Loading asset…</p>;
  if (!asset) return <PageHeader title="Asset unavailable" breadcrumb="Inventory & Assets / Asset Register"
    subtitle="This record is unavailable in this browser." backHref="/inventory/assets" />;
  const CategoryIcon = categoryIcons[asset.category];
  const monthly = Math.round(asset.value / (asset.usefulLifeYears * 12) / 1000) * 1000;

  return (
    <AssetDetailProvider key={id} asset={asset}>
      <PageHeader
        backHref="/inventory/assets"
        breadcrumb={`Inventory & Assets / Asset Register / ${asset.tag}`}
        title={asset.model === asset.name ? asset.name : asset.name + " · " + asset.model}
        badge={<LiveAssetStatus />}
        subtitle={`${asset.tag} | ${asset.category} | ${asset.locationDetail}`}
        actions={<AssetActions />}
      />

      <div className="grid grid-cols-1 2xl:grid-cols-[minmax(0,1fr)_340px] items-start gap-5">
        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader title="Overview" />
            <div className="flex flex-col gap-5 sm:flex-row">
              <div className="flex h-[150px] w-[180px] shrink-0 items-center justify-center rounded-control bg-subtle">
                <CategoryIcon className="size-16 text-primary" strokeWidth={1.4} />
              </div>
              <div className="grid flex-1 grid-cols-2 gap-x-3 gap-y-3.5">
                <DetailField label="Serial number" value={asset.serial} />
                <DetailField label="Purchase date" value={asset.purchaseDate} />
                <DetailField label="Vendor" value={asset.vendor} />
                <DetailField label="Warranty" value={asset.warranty} />
                <DetailField label="Purchase cost" value={formatLKR(asset.value)} />
                <DetailField label="Book value today" value={formatLKR(asset.bookValue)} />
              </div>
            </div>
          </Card>

          <Card>
            <CardHeader
              icon={<ModuleTag>Finance</ModuleTag>}
              title="Depreciation"
              subtitle={`Straight-line over ${asset.usefulLifeYears} years - posted monthly to Finance`}
              action="Ledger"
              actionHref="/finance"
            />
            {asset.depreciation.length === 0 ? <p>No depreciation history yet.</p> : <TrendChart
              data={asset.depreciation}
              xKey="month"
              height={140}
              series={[
                { key: "book", label: "Book value (LKR K)", color: chartColors.dark },
                { key: "market", label: "Est. market value (LKR K)", color: chartColors.grey, dashed: true, area: false },
              ]}
            />}
          </Card>

          <AssignmentHistoryCard />
        </div>

        <div className="flex flex-col gap-4">
          <AssignedToCard />

          {asset.po.number && <Card className="gap-2">
            <CardHeader title="Linked records" subtitle="Same record across modules" className="mb-1" />
            <LinkedRecord
              href={procurementRequests.some((r) => r.id === asset.po.requestId) ? `/inventory/procurement/${asset.po.requestId}` : "/inventory/procurement"}
              icon={FileText}
              title={`Purchase order ${asset.po.number}`}
              sub={`Approved ${asset.po.approved}`}
              module="Inventory"
            />
            <LinkedRecord
              href="/finance/expenses"
              icon={Receipt}
              title={`Expense ${asset.expense.id}`}
              sub={`${formatLKR(asset.value)} | ${asset.expense.category}`}
              module="Finance"
            />
            <LinkedRecord href="/finance" icon={Wallet} title="Depreciation schedule" sub={`LKR ${formatNumber(monthly)} / month`} module="Finance" />
            {asset.project && (
              <LinkedRecord
                href={`/projects/${asset.project.id}`}
                icon={SquareKanban}
                title={`Used on ${asset.project.code}`}
                sub={asset.project.name}
                module="Projects"
              />
            )}
          </Card>}

          <MaintenanceCard />
        </div>
      </div>
    </AssetDetailProvider>
  );
}
