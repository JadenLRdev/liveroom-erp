"use client";

import Link from "next/link";
import { useState, useSyncExternalStore } from "react";
import { CalendarClock, Wallet, Wrench } from "lucide-react";
import { StatusBadge } from "@/components/domain/status";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { KpiCard } from "@/components/ui/misc";
import { formatLKR } from "@/lib/utils";
import { AssetLifecycle } from "./asset-lifecycle";
import { useAssets } from "./asset-store";
import { Filters } from "./filters";
import { localDate, serviceFor, serviceState } from "./maintenance";
import { ServiceHistory } from "./service-history";

const states = ["In service", "Overdue", "Due today", "Scheduled", "Unscheduled"];
function watchDate(refresh: () => void) {
  const timer = window.setInterval(refresh, 60000);
  window.addEventListener("focus", refresh);
  return () => {
    window.clearInterval(timer);
    window.removeEventListener("focus", refresh);
  };
}

export function MaintenanceRegister() {
  const { assets, ready, unavailable } = useAssets();
  const today = useSyncExternalStore(watchDate, localDate, () => "");
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState("All assets");
  const [selected, setSelected] = useState("");
  const history = assets.flatMap(asset => (asset.serviceHistory ?? []).map(record => ({ asset, record })))
    .sort((a, b) => b.record.closed.localeCompare(a.record.closed));
  const queue = assets.filter(a => !a.archived && a.status !== "Retired").map(asset => ({
    asset, visit: serviceFor(asset), state: serviceState(asset, today),
  })).sort((a, b) => states.indexOf(a.state) - states.indexOf(b.state) ||
    (a.visit?.date ?? "").localeCompare(b.visit?.date ?? ""));
  const matches = (...values: (string | undefined)[]) => values.join(" ").toLowerCase().includes(query.trim().toLowerCase());
  const rows = queue.filter(({ asset, state, visit }) => (filter === "All assets" || filter === state) &&
    matches(asset.name, asset.tag, asset.location, visit?.task, visit?.provider));
  const past = history.filter(({ asset, record }) => (filter === "All assets" || filter === record.outcome) &&
    matches(asset.name, asset.tag, asset.location, record.task, record.provider, record.notes));
  const count = (state: string) => queue.filter(r => r.state === state).length;
  if (!ready) return <p role="status">Loading maintenance…</p>;
  return <>
    {unavailable && <p role="alert">Browser storage unavailable. Records may be incomplete. Editing is disabled.</p>}
    <div className="grid gap-4 md:grid-cols-3">
      <KpiCard icon={CalendarClock} label="Scheduled" value={queue.filter(r => r.visit && r.state !== "In service").length}
        note={count("Overdue") + " overdue · " + count("Due today") + " due today"} />
      <KpiCard icon={Wrench} label="In service" value={count("In service")} note="Unavailable for assignment" />
      <KpiCard icon={Wallet} label="Recorded costs" value={formatLKR(history.reduce((sum, r) => sum + (r.record.cost ?? 0), 0))}
        note="All visits with a recorded cost" />
    </div>
    <Card>
      <CardHeader title="Maintenance register" subtitle="Select an asset to manage its service. Archived and retired assets retain their history." />
      <Filters label="Search assets, work or providers" query={query} onSearch={setQuery}
        options={["All assets", ...states, "Completed", "Cancelled"]} status={filter} onFilter={setFilter} />
      {!["Completed", "Cancelled"].includes(filter) && <div className="divide-y divide-line">
        {!rows.length && <p role="status">No matching assets.</p>}
        {rows.map(({ asset, visit, state }) => (
          <div key={asset.id} className="space-y-3 py-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="min-w-0 flex-[1_1_15rem] text-sm">
                <Link href={"/inventory/assets/" + asset.id} className="font-semibold text-primary hover:underline">{asset.name}</Link>
                <p className="text-ink-2">{asset.tag} · {asset.location}</p>
                {visit && <p>{[visit.task, visit.provider, visit.started ? "Started " + visit.started : visit.date].filter(Boolean).join(" · ")}</p>}
              </div>
              <StatusBadge status={state} tone={state === "Overdue" ? "danger" : state === "In service" || state === "Due today" ? "warning" : "neutral"} />
              {!unavailable && <Button aria-expanded={selected === asset.id} onClick={() => setSelected(selected === asset.id ? "" : asset.id)}>
                {selected === asset.id ? "Close" : visit ? "Manage service" : "Plan service"}
              </Button>}
            </div>
            {!unavailable && selected === asset.id && <AssetLifecycle asset={asset} serviceOnly />}
          </div>
        ))}
      </div>}
    </Card>
    {!states.includes(filter) && <ServiceHistory rows={past} links />}
  </>;
}
