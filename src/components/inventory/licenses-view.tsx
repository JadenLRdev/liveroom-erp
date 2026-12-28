"use client";

import { useState } from "react";
import { exportLicenses } from "./downloads";
import { AddRecord } from "./add-record";
import { useAdditions } from "./additions";
import { ArrowRight, Download, Key, TriangleAlert, Users, Wallet } from "lucide-react";
import { LicenseTable } from "@/components/inventory/license-table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { KpiCard, PageHeader } from "@/components/ui/misc";
import { formatLKR } from "@/lib/utils";
import { licenses, renewalTone } from "@/lib/mock/inventory";

export default function SoftwareLicensesPage() {
  const added = useAdditions();
  const [search, setSearch] = useState({ query: "", status: "Status: All", version: -1 });
  const version = added.licenses.length;
  const { query, status } = version === search.version ? search : { query: "", status: "Status: All" };
  const term = query.trim().toLowerCase();
  const rows = [...added.licenses, ...licenses.map(l => added.renewed[l.id] ?? l)].filter(l =>
    (status === "Status: All" || l.status === status) &&
    [l.product, l.vendor].some(field => field.toLowerCase().includes(term)));
  const total = 312 + added.licenses.reduce((n, l) => n + l.seatsTotal, 0);
  const used = 256 + added.licenses.reduce((n, l) => n + l.seatsUsed, 0);
  const annual = 18600000 + added.licenses.reduce((n, l) => n + l.annual, 0);
  return (
    <>
      {added.unavailable && <p role="alert">Browser storage unavailable. Showing sample records only.</p>}
      <PageHeader
        breadcrumb="Inventory & Assets / Software Licenses"
        title="Software Licenses"
        actions={
          <>
            <Button disabled={!added.ready || !rows.length} onClick={() => exportLicenses(rows)} title="Export visible licenses as CSV" icon={Download}>Export</Button>
            <AddRecord kind="License" />
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4">
        <KpiCard label="Products" value={24 + added.licenses.length} icon={Key} delta={total + " seats"} deltaTone="primary" note="company-wide" />
        <KpiCard label="Annual Cost" value={formatLKR(annual, { compact: !added.licenses.length })} icon={Wallet} delta="+6%" deltaTone="warning" note="vs last year" href="/finance/expenses" />
        <KpiCard label="Seat Utilization" value={Math.round(100 * used / total) + "%"} icon={Users} delta={total - used + " unused"} deltaTone="warning" note="can be reclaimed" />
        <KpiCard label="Renewals (30 days)" value={added.renewalCount} icon={TriangleAlert} delta={formatLKR(1200000 + added.due.reduce((n, l) => n + l.annual, 0), { compact: true })} deltaTone="danger" note="action needed" />
      </div>

      <div className="grid grid-cols-1 2xl:grid-cols-[minmax(0,1fr)_330px] items-start gap-5">
        <LicenseTable rows={rows} count={24 + version} query={query} status={status}
          setQuery={query => setSearch({ query, status, version })}
          setStatus={status => setSearch({ query, status, version })} />

        <div className="flex flex-col gap-4">
          <Card className="gap-2.5">
            <CardHeader title="Renewal queue" />
            {added.queue.map((r) => (
              <div key={r.product} className="flex flex-col gap-2 rounded-control border border-line p-[13px]">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[13px] font-semibold text-ink">{r.product}</span>
                    <span className="text-xs text-muted">{r.cost}</span>
                  </div>
                  <Badge tone={renewalTone(r.days)}>{r.days} days</Badge>
                </div>
                <Button variant="soft" size="sm" icon={ArrowRight} href="/inventory/procurement" className="w-full">
                  Create procurement request
                </Button>
              </div>
            ))}
          </Card>

          <Card className="gap-2">
            <CardHeader title="Savings opportunity" />
            <span className="text-[22px] leading-7 font-bold text-success">LKR 1.06M / year</span>
            <p className="text-[13px] leading-[19px] text-ink-2">Reclaim 56 unused seats in Jira and Adobe CC before renewal.</p>
          </Card>
        </div>
      </div>
    </>
  );
}
