"use client";

import { useAdditions } from "./additions";
import { useState } from "react";
import { Building2, Filter, Search } from "lucide-react";
import { AssetStatusBadge, categoryIcons } from "@/components/inventory/shared";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/form";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Tabs } from "@/components/ui/interactive";
import { Avatar, IconTile } from "@/components/ui/misc";
import { Cell2, TD, TH, THead, Table } from "@/components/ui/table";
import { formatNumber } from "@/lib/utils";
import { assetCategories, assetLocations, type AssetStatus } from "@/lib/mock/inventory";

const ALL_CATEGORIES = "Category: All";
const ALL_LOCATIONS = "Location: All";

const baseline: { label: string; value: "all" | AssetStatus; count: number }[] = [
  { label: "All assets", value: "all", count: 842 },
  { label: "In use", value: "In use", count: 724 },
  { label: "Available", value: "Available", count: 81 },
  { label: "Maintenance", value: "Maintenance", count: 7 },
  { label: "Retired", value: "Retired", count: 30 },
];

export function AssetRegister({ aside }: { aside: React.ReactNode }) {
  const { register: assets, delta, assets: added } = useAdditions();
  const statusTabs = baseline.map(t => ({
    ...t, count: t.count + (t.value === "all" ? added.length : delta(t.value)),
  }));
  const router = useRouter();
  const [status, setStatus] = useState<string>("all");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(ALL_CATEGORIES);
  const [location, setLocation] = useState(ALL_LOCATIONS);

  const q = query.trim().toLowerCase();
  const rows = assets.filter(
    (a) =>
      (status === "all" || a.status === status) &&
      (category === ALL_CATEGORIES || a.category === category) &&
      (location === ALL_LOCATIONS || a.location === location || a.locationDetail.startsWith(location)) &&
      (!q || [a.tag, a.name, a.model, a.assignedTo ?? ""].some((v) => v.toLowerCase().includes(q))),
  );
  const total = statusTabs.find((t) => t.value === status)?.count ?? 842;

  return (
    <>
      <div className="overflow-x-auto"><Tabs items={statusTabs} value={status} onChange={setStatus} /></div>

      <div className="grid grid-cols-1 2xl:grid-cols-[minmax(0,1fr)_320px] items-start gap-5">
        <Card className="gap-3.5 p-[17px]">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Input aria-label="Search records"
              icon={Search}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by tag, model or person"
              className="h-9 w-[250px] bg-subtle text-[13px] focus:bg-surface"
            />
            <div className="flex flex-wrap items-center gap-2">
              <Select
                icon={Filter}
                aria-label="Category" value={category}
                onChange={(e) => setCategory(e.target.value)}
                options={[ALL_CATEGORIES, ...assetCategories]}
                className="h-[34px] w-auto text-[13px] font-semibold"
              />
              <Select
                icon={Building2}
                aria-label="Location" value={location}
                onChange={(e) => setLocation(e.target.value)}
                options={[ALL_LOCATIONS, ...assetLocations]}
                className="h-[34px] w-auto text-[13px] font-semibold"
              />
            </div>
          </div>

          <Table>
            <THead>
              <TH>Asset tag</TH>
              <TH>Asset</TH>
              <TH>Assigned to</TH>
              <TH align="right">Value (LKR)</TH>
              <TH>Status</TH>
            </THead>
            <tbody>
              {rows.map((a) => (
                <tr key={a.id} className="cursor-pointer border-b border-line hover:bg-subtle"
                  onClick={e => { if (!(e.target as Element).closest("a")) router.push("/inventory/assets/" + a.id); }}>
                  <TD className="font-semibold text-primary"><Link href={"/inventory/assets/" + a.id}>{a.tag}</Link></TD>
                  <TD>
                    <div className="flex items-center gap-2.5">
                      <IconTile icon={categoryIcons[a.category]} size={32} />
                      <Cell2 title={a.name} sub={`${a.category} | ${a.location}`} />
                    </div>
                  </TD>
                  <TD>
                    {a.assignedTo ? (
                      <span className="flex items-center gap-2 font-semibold text-ink">
                        <Avatar name={a.assignedTo} size={26} />
                        {a.assignedTo}
                      </span>
                    ) : (
                      <span className="text-muted">Unassigned</span>
                    )}
                  </TD>
                  <TD align="right" className="font-semibold text-ink tabular-nums">
                    {formatNumber(a.value)}
                  </TD>
                  <TD>
                    <AssetStatusBadge status={a.status} />
                  </TD>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={5} className="py-10 text-center text-[13px] text-muted">
                    No assets match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>

          <p className="text-xs font-medium text-muted">
            Showing {rows.length} of {formatNumber(total)} assets
          </p>
        </Card>

        <div className="flex flex-col gap-4">{aside}</div>
      </div>
    </>
  );
}
