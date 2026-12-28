"use client";

import Link from "next/link";
import { useState } from "react";
import { ClipboardList, Clock, Truck } from "lucide-react";
import { StatusBadge } from "@/components/domain/status";
import { Card, CardHeader } from "@/components/ui/card";
import { KpiCard } from "@/components/ui/misc";
import { Cell2, Table, TD, TH, THead, TR } from "@/components/ui/table";
import { useProcurement, tones } from "./procurement-store";
import { formatLKR } from "@/lib/utils";
import { Filters } from "./filters";
import { RequestDraft } from "./request-draft";

const options = ["All statuses", ...Object.keys(tones)];

export function Procurement() {
  const { orders, unavailable, ready } = useProcurement();
  const active = orders.filter(r => !r.archived);
  const awaiting = active.filter(r => r.status === "Finance approval");
  const ordered = active.filter(r => r.status === "PO issued");
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(options[0]);
  const [archived, setArchived] = useState(false);
  const term = query.trim().toLowerCase();
  const rows = orders.filter(r =>
    (archived || !r.archived) && (status === options[0] || r.status === status) &&
    [r.title, r.code, r.vendor, r.requestedBy, r.po].some(value => value.toLowerCase().includes(term))
  );
  return (
    <>
      <div className="grid gap-4 md:grid-cols-3">
        <KpiCard icon={ClipboardList} label="Requests" value={active.length} note="Excluding archived records" />
        <KpiCard icon={Clock} label="Finance approval" value={awaiting.length}
          note={formatLKR(awaiting.reduce((sum, r) => sum + r.amount, 0))} />
        <KpiCard icon={Truck} label="Awaiting delivery" value={ordered.length}
          note={formatLKR(ordered.reduce((sum, r) => sum + r.amount, 0))} />
      </div>
      {unavailable ? <p role="alert">Storage unavailable. Showing sample requests only.</p> : ready && <RequestDraft />}
      <Card>
        <CardHeader title="Purchase requests" action={
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={archived} onChange={e => setArchived(e.target.checked)} />
            Include archived
          </label>
        } />
        <Filters label="Search requests, vendors or people" query={query} onSearch={setQuery}
          options={options} status={status} onFilter={s => setStatus(s)} />
        <Table>
          <THead><TH>Request</TH><TH>Requested by</TH><TH>Status</TH><TH align="right">Amount</TH></THead>
          <tbody>
            {rows.map(r => (
              <TR key={r.id}>
                <th scope="row" className="px-4 py-3">
                  <Cell2 title={<Link className="text-primary hover:underline" href={`/inventory/procurement/${r.id}`}>{r.title}</Link>}
                    sub={r.code + " · " + r.vendor + (r.archived ? " · Archived" : "")} />
                </th>
                <TD><Cell2 title={r.requestedBy} sub={r.requestedOn} /></TD>
                <TD><StatusBadge status={r.status} tone={tones[r.status]} /></TD>
                <TD align="right">{formatLKR(r.amount)}</TD>
              </TR>
            ))}
          </tbody>
        </Table>
        <p role="status" className="text-sm text-ink-2">
          {rows.length ? `${rows.length} requests · ${formatLKR(rows.reduce((sum, r) => sum + r.amount, 0))}` : "No matching requests. Try clearing the filters or including archived records."}
        </p>
      </Card>
    </>
  );
}
