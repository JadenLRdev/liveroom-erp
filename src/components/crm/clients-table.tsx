"use client";

import { useMemo, useState } from "react";
import { Building2, Filter, Users } from "lucide-react";
import { StatusBadge } from "@/components/domain/status";
import { LinkRow } from "@/components/ui/interactive";
import { IconTile } from "@/components/ui/misc";
import { Cell2, TD, TH, THead, Table } from "@/components/ui/table";
import { formatLKR } from "@/lib/utils";
import type { ClientRow } from "@/server/crm/queries";
import { SearchBox, ToolSelect } from "./crm-ui";

const healthTone = { Healthy: "success", "Needs attention": "warning", "At risk": "danger" } as const;
const lkr = (n: number) => (n >= 1_000_000 ? `LKR ${(n / 1_000_000).toFixed(Number.isInteger(n / 100_000) ? 1 : 2)}M` : formatLKR(n, { compact: true }));

export function ClientsTable({ rows: clients }: { rows: ClientRow[] }) {
  const [query, setQuery] = useState("");
  const [industry, setIndustry] = useState("All");
  const [owner, setOwner] = useState("All");
  const industries = useMemo(() => ["All", ...Array.from(new Set(clients.map((c) => c.industry)))], [clients]);
  const owners = useMemo(() => ["All", ...Array.from(new Set(clients.map((c) => c.owner)))], [clients]);

  const rows = clients.filter((c) => {
    const q = query.trim().toLowerCase();
    return (industry === "All" || c.industry === industry) && (owner === "All" || c.owner === owner) && (!q || `${c.name} ${c.contact} ${c.city}`.toLowerCase().includes(q));
  });

  return (
    <div className="card flex flex-col gap-3.5 p-4">
      <div className="flex items-center justify-between gap-3">
        <SearchBox placeholder="Search clients" value={query} onChange={setQuery} className="w-[300px]" />
        <div className="flex items-center gap-2">
          <ToolSelect icon={Filter} label="Industry" value={industry} options={industries} onChange={setIndustry} />
          <ToolSelect icon={Users} label="Owner" value={owner} options={owners} onChange={setOwner} />
        </div>
      </div>
      <Table>
        <THead>
          <TH className="w-[352px]">Client</TH>
          <TH>Primary contact</TH>
          <TH align="center">Projects</TH>
          <TH align="right">Lifetime value</TH>
          <TH align="right">Outstanding</TH>
          <TH>Health</TH>
        </THead>
        <tbody>
          {rows.map((c) => (
            <LinkRow key={c.id} href={`/crm/clients/${c.id}`}>
              <TD className="py-[11px]">
                <div className="flex items-center gap-2.5">
                  <IconTile icon={Building2} size={34} />
                  <Cell2 title={c.name} sub={`${c.industry} | ${c.city}`} />
                </div>
              </TD>
              <TD>{c.contact}</TD>
              <TD align="center" className="tabular-nums">
                {c.projects}
              </TD>
              <TD align="right" className="font-semibold text-ink tabular-nums">
                {c.lifetime ? lkr(c.lifetime) : "-"}
              </TD>
              <TD align="right" className="tabular-nums">
                {c.outstanding ? lkr(c.outstanding) : "-"}
              </TD>
              <TD>
                <StatusBadge status={c.health} tone={healthTone[c.health]} />
              </TD>
            </LinkRow>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-10 text-center text-[13px] text-muted">
                No clients match these filters.
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
}
