"use client";

import { ScanQR } from "./scan-qr";
import { AddRecord } from "./add-record";
import { useAdditions } from "./additions";
import Link from "next/link";
import { CircleCheck, Laptop, Package, Settings2 } from "lucide-react";
import { AssetRegister } from "@/components/inventory/asset-register";
import { ModuleTag } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { IconTile, KpiCard, PageHeader, Progress } from "@/components/ui/misc";
import { arrivingFromProcurement, assetsByLocation as locations } from "@/lib/mock/inventory";

export default function AssetRegisterPage() {
  const added = useAdditions();
  const counts = new Map(locations.map(l => [l.location, l.count]));
  for (const asset of added.assets) {
    const place = asset.location === "Biyagama DC" ? "Biyagama data centre" : asset.location;
    counts.set(place, (counts.get(place) ?? 0) + 1);
  }
  const assetsByLocation = Array.from(counts, ([location, count]) => ({ location, count }));
  const totalByLocation = assetsByLocation.reduce((s, l) => s + l.count, 0);

  return (
    <>
      {added.unavailable && <p role="alert">Browser storage unavailable. Showing sample records only.</p>}
      <PageHeader
        breadcrumb="Inventory & Assets / Asset Register"
        title="Asset Register"
        actions={
          <>
            <ScanQR />
            <AddRecord kind="Asset" />
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4">
        <KpiCard label="Equipment" value={842 + added.assets.length} icon={Laptop} delta="+16" note="arriving from PO-0442" href="/inventory/procurement/pr-0442" />
        <KpiCard label="In Use" value={724 + added.delta("In use")} icon={CircleCheck} delta={Math.round((724 + added.delta("In use")) * 100 / (842 + added.assets.length)) + "%"} note="assigned" />
        <KpiCard label="Available" value={81 + added.delta("Available")} icon={Package} delta="in store" deltaTone="primary" note="ready to assign" />
        <KpiCard label="In Maintenance" value={7 + added.delta("Maintenance")} icon={Settings2} delta="2 overdue" deltaTone="warning" note="service due" />
      </div>

      <AssetRegister key={added.assets.length}
        aside={
          <>
            <Card className="gap-3">
              <CardHeader title="By location" />
              {assetsByLocation.map((l) => (
                <div key={l.location} className="flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-medium text-ink-2">{l.location}</span>
                    <span className="font-bold text-ink tabular-nums">{l.count}</span>
                  </div>
                  <Progress value={(l.count / totalByLocation) * 100} className="h-2" />
                </div>
              ))}
            </Card>

            <Card className="gap-2.5">
              <CardHeader
                title={
                  <span className="flex items-center gap-2.5">
                    <ModuleTag>Inventory</ModuleTag>
                    Arriving from procurement
                  </span>
                }
              />
              {arrivingFromProcurement.filter(p => !added.orders.some(o => p.href.endsWith("/" + o.id) && o.status === "Received")).map((p) => (
                <Link
                  key={p.title}
                  href={p.href}
                  className="flex items-center gap-2.5 rounded-control border border-line px-3 py-3 transition-colors hover:bg-subtle"
                >
                  <IconTile icon={Package} size={30} />
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[13px] font-semibold text-ink">{p.title}</span>
                    <span className="text-xs text-muted">{p.sub}</span>
                  </span>
                </Link>
              ))}
            </Card>
          </>
        }
      />
    </>
  );
}
