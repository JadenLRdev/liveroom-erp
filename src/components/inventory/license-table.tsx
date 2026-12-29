"use client";

import { useState } from "react";
import { Filter, Key, Search } from "lucide-react";
import { LicenseStatusBadge } from "@/components/inventory/shared";
import { Card } from "@/components/ui/card";
import { Input, Select } from "@/components/ui/form";
import { IconTile, Progress } from "@/components/ui/misc";
import { Cell2, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { cn, formatNumber } from "@/lib/utils";
import { licenses as sample, type License, type LicenseStatus } from "@/lib/mock/inventory";

const statuses: LicenseStatus[] = ["Expiring", "Renew soon", "Under-used", "Active"];
const ALL = "Status: All";

export function LicenseTable({ added }: { added: License[] }) {
  const licenses = [...added, ...sample];
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(ALL);

  const q = query.trim().toLowerCase();
  const rows = licenses.filter(
    (l) => (status === ALL || l.status === status) && (!q || l.product.toLowerCase().includes(q) || l.vendor.toLowerCase().includes(q)),
  );

  return (
    <Card className="gap-3.5 p-[17px]">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <Input aria-label="Search records"
          icon={Search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search licenses"
          className="h-9 w-[260px] bg-subtle text-[13px] focus:bg-surface"
        />
        <Select aria-label="License status"
          icon={Filter}
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          options={[ALL, ...statuses]}
          className="h-[34px] w-auto text-[13px] font-semibold"
        />
      </div>

      <Table>
        <THead>
          <TH>Product</TH>
          <TH>Seats used</TH>
          <TH align="right">Annual (LKR)</TH>
          <TH>Renews</TH>
          <TH>Status</TH>
        </THead>
        <tbody>
          {rows.map((l) => {
            const pct = Math.round((l.seatsUsed / l.seatsTotal) * 100);
            return (
              <TR key={l.id}>
                <TD>
                  <div className="flex items-center gap-2.5">
                    <IconTile icon={Key} size={32} />
                    <Cell2 title={l.product} sub={l.vendor} />
                  </div>
                </TD>
                <TD>
                  <div className="flex items-center gap-2" title={`${pct}% of seats in use`}>
                    <Progress value={pct} tone={pct < 80 ? "strong" : "primary"} className="w-[70px]" />
                    <span className="text-xs font-semibold text-ink-2 tabular-nums">
                      {l.seatsUsed}/{l.seatsTotal}
                    </span>
                  </div>
                </TD>
                <TD align="right" className="font-semibold text-ink tabular-nums">
                  {formatNumber(l.annual)}
                </TD>
                <TD
                  className={cn(
                    l.daysToRenewal <= 10 ? "font-semibold text-danger" : l.daysToRenewal <= 30 ? "font-semibold text-warning" : "",
                  )}
                >
                  {l.renews}
                </TD>
                <TD>
                  <LicenseStatusBadge status={l.status} />
                </TD>
              </TR>
            );
          })}
          {rows.length === 0 && (
            <tr>
              <td colSpan={5} className="py-10 text-center text-[13px] text-muted">
                No licenses match these filters.
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      <p className="text-xs font-medium text-muted">
        Showing {rows.length} of {24 + added.length} products | Renewal alerts are raised 30 days before expiry
      </p>
    </Card>
  );
}
