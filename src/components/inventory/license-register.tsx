"use client";

import { useState } from "react";
import { CalendarClock, Users, Wallet } from "lucide-react";
import { StatusBadge } from "@/components/domain/status";
import { Card, CardHeader } from "@/components/ui/card";
import { KpiCard, Progress } from "@/components/ui/misc";
import { Cell2, Table, TD, TH, THead, TR } from "@/components/ui/table";
import { licenses, licenseStatusTone } from "@/lib/mock/inventory";
import { formatLKR } from "@/lib/utils";
import { Filters } from "./filters";

const options = ["All statuses", "Due within 30 days", ...Object.keys(licenseStatusTone)];
const ordered = [...licenses].sort((a, b) => a.daysToRenewal - b.daysToRenewal);
const due = ordered.filter(l => l.daysToRenewal >= 0 && l.daysToRenewal <= 30);
const annual = licenses.reduce((sum, l) => sum + l.annual, 0);
const unused = licenses.reduce((sum, l) => sum + l.seatsTotal - l.seatsUsed, 0);

export function LicenseRegister() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(options[0]);
  const term = query.trim().toLowerCase();
  const rows = (status === options[1] ? due : ordered).filter(l =>
    (status === options[0] || status === options[1] || l.status === status) &&
    [l.product, l.vendor].some(field => field.toLowerCase().includes(term))
  );
  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        <KpiCard label="Annual cost" value={formatLKR(annual)} icon={Wallet} note={`${licenses.length} subscriptions`} />
        <KpiCard label="Unused seats" value={unused} icon={Users} note="Across all subscriptions" />
        <KpiCard label="Renewals in 30 days" value={due.length} icon={CalendarClock}
          note={formatLKR(due.reduce((sum, l) => sum + l.annual, 0)) + " per year"} />
      </div>
      <Card>
        <CardHeader title="Subscriptions" subtitle="Ordered by next renewal" />
        <Filters label="Search products or vendors" query={query} onSearch={setQuery}
          options={options} status={status} onFilter={setStatus} />
        <Table>
          <THead>
            <TH>Product</TH><TH>Seats used</TH><TH>Next renewal</TH><TH>Status</TH><TH align="right">Annual cost</TH>
          </THead>
          <tbody>
            {rows.map(l => (
              <TR key={l.id}>
                <th scope="row" className="px-4 py-3"><Cell2 title={l.product} sub={l.vendor} /></th>
                <TD>
                  <div className="min-w-24 space-y-1">
                    <span>{l.seatsUsed} of {l.seatsTotal}</span>
                    <Progress value={l.seatsTotal ? l.seatsUsed * 100 / l.seatsTotal : 0} />
                  </div>
                </TD>
                <TD><Cell2 title={l.renews} sub={`In ${l.daysToRenewal} days`} /></TD>
                <TD><StatusBadge status={l.status} tone={licenseStatusTone[l.status]} /></TD>
                <TD align="right">{formatLKR(l.annual)}</TD>
              </TR>
            ))}
          </tbody>
        </Table>
        <p role="status" className="text-sm text-ink-2">
          {rows.length ? `${rows.length} subscriptions · ${formatLKR(rows.reduce((sum, l) => sum + l.annual, 0))} annually` : "No matching subscriptions. Try clearing the filters."}
        </p>
      </Card>
    </>
  );
}
