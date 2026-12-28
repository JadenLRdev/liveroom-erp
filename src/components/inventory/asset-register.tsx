"use client";

import Link from "next/link";
import { useState } from "react";
import { Search } from "lucide-react";
import { StatusBadge } from "@/components/domain/status";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/form";
import { Cell2, Table, TD, TH, THead, TR } from "@/components/ui/table";
import { PageHeader } from "@/components/ui/misc";
import { AssetActions } from "./asset-actions";
import { useAssets } from "./asset-store";
import { assetStatusTone, type AssetStatus } from "@/lib/mock/inventory";

const statuses = Object.keys(assetStatusTone) as AssetStatus[];
const allLocations = "All locations";

export function AssetRegister() {
  const { assets: records, unavailable } = useAssets();
  const [archived, setArchived] = useState(false);
  const assets = records.filter(a => Boolean(a.archived) === archived);
  const [status, setStatus] = useState<AssetStatus | "All">("All");
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState(allLocations);
  const locations = Array.from(new Set(assets.map(a => a.location))).sort();
  const term = query.trim().toLowerCase();
  const rows = assets.filter(a =>
    (status === "All" || a.status === status) &&
    (location === allLocations || a.location === location) &&
    [a.tag, a.name, a.serial, a.assignedTo, a.category].some(
      value => value?.toLowerCase().includes(term)
    )
  );

  function reset() {
    setStatus("All");
    setQuery("");
    setLocation(allLocations);
  }

  return (
    <>
    <PageHeader title="Asset register" breadcrumb="Inventory / Asset register" backHref="/inventory"
      subtitle="Sample data · Changes are saved in this browser only."
      actions={<AssetActions onSaved={() => { reset(); setArchived(false); }} />} />
    {unavailable && <p role="alert">Local data unavailable. Showing sample assets only.</p>}
    <Card role="region" aria-label="Assets" className="min-w-0">
      <div role="group" aria-label="Register view" className="flex flex-wrap gap-2 border-b border-line pb-3">
        {[false, true].map(view => (
          <Button key={String(view)} aria-pressed={view === archived}
            variant={view === archived ? "soft" : "ghost"}
            onClick={() => { setArchived(view); reset(); }}>
            {view ? "Archived" : "Register"} ({records.filter(a => Boolean(a.archived) === view).length})
          </Button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by status">
        {(["All", ...statuses] as const).map(s => (
          <Button
            key={s}
            size="sm"
            variant={status === s ? "primary" : "secondary"}
            aria-pressed={status === s}
            onClick={() => setStatus(s)}
          >
            {s === "All" ? "All assets" : s}
            <span className="tabular-nums">
              {s === "All" ? assets.length : assets.filter(a => a.status === s).length}
            </span>
          </Button>
        ))}
      </div>
      <div className="grid items-center gap-3 md:grid-cols-[1fr_auto_auto]">
        <Input
          icon={Search}
          type="search"
          aria-label="Search assets"
          placeholder="Search by tag, name, serial, owner or category"
          value={query}
          onChange={e => setQuery(e.target.value)}
        />
        <Select
          aria-label="Location"
          options={[allLocations, ...locations]}
          value={location}
          onChange={e => setLocation(e.target.value)}
        />
        <Button onClick={reset}>Clear filters</Button>
      </div>
      <Table>
        <THead>
          <TH>Asset</TH>
          <TH>Category</TH>
          <TH>Location</TH>
          <TH>Assigned to</TH>
          <TH>Status</TH>
        </THead>
        <tbody>
          {rows.map(a => (
            <TR key={a.id}>
              <th scope="row" className="px-4 py-3"><Cell2 title={<Link href={`/inventory/assets/${a.id}`} className="text-primary hover:underline">{a.name}</Link>} sub={a.tag} /></th>
              <TD>{a.category}</TD>
              <TD>{a.location}</TD>
              <TD>{a.assignedTo ?? "Unassigned"}</TD>
              <TD><StatusBadge status={a.status} tone={assetStatusTone[a.status]} /></TD>
            </TR>
          ))}
        </tbody>
      </Table>
      <p role="status" className="text-sm text-muted">
        {rows.length ? `Showing ${rows.length} of ${assets.length} assets` : archived && !assets.length ? "No archived assets." : "No matching assets. Try clearing the filters."}
      </p>
    </Card>
    </>
  );
}
