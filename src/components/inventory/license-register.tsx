"use client";

import { useState } from "react";
import { CalendarClock, Plus, Users, Wallet } from "lucide-react";
import { StatusBadge } from "@/components/domain/status";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { KpiCard, PageHeader, Progress } from "@/components/ui/misc";
import { Cell2, Table, TD, TH, THead, TR } from "@/components/ui/table";
import { formatLKR } from "@/lib/utils";
import { Filters } from "./filters";
import { LicenseEditor } from "./license-editor";
import { renewalLabel, tones, useLicenses, type Subscription } from "./license-store";

const options = ["All statuses", "Due within 30 days", ...Object.keys(tones)];
const cost = (amount: number) => formatLKR(amount, { decimals: 2 });

export function LicenseRegister() {
  const { all, current, due, expired, unavailable, ready } = useLicenses();
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(options[0]);
  const [archived, setArchived] = useState(false);
  const [editor, setEditor] = useState<{ original?: Subscription }>();
  const [notice, setNotice] = useState("");
  const term = query.trim().toLowerCase();
  const rows = all.filter(({ record, daysToRenewal, status: state }) =>
    record.archived === archived &&
    (status === options[0] || status === state || (status === options[1] && daysToRenewal >= 0 && daysToRenewal <= 30)) &&
    [record.product, record.vendor].some(field => field.toLowerCase().includes(term))
  );
  const annual = current.reduce((sum, l) => sum + l.record.annual, 0);
  const unused = current.reduce((sum, l) => sum + l.record.seatsTotal - l.record.seatsUsed, 0);

  function switchView(value: boolean) {
    setArchived(value);
    setQuery("");
    setStatus(options[0]);
    setNotice("");
  }

  return (
    <>
      <PageHeader title="Software licenses" breadcrumb="Inventory / Software licenses" backHref="/inventory"
        subtitle="Sample data · Changes are saved in this browser only."
        actions={<Button variant="primary" icon={Plus} disabled={!ready || unavailable}
          onClick={() => setEditor({})}>Add license</Button>} />
      {unavailable && <p role="alert">Local storage unavailable. Showing read-only sample licenses.</p>}
      <div className="grid gap-4 md:grid-cols-3">
        <KpiCard label="Annual cost" value={cost(annual)} icon={Wallet} note={`${current.length} registered subscriptions`} />
        <KpiCard label="Unused seats" value={unused} icon={Users} note="Excluding archived subscriptions" />
        <KpiCard label="Renewals in 30 days" value={due.length} icon={CalendarClock}
          note={cost(due.reduce((sum, l) => sum + l.record.annual, 0)) + " per year"} />
      </div>
      {expired.length > 0 && <div className="flex flex-wrap items-center justify-between gap-2 rounded-control border border-danger p-3 text-sm text-danger">
        <span>Overdue renewals: {expired.length}</span>
        <Button size="sm" onClick={() => { switchView(false); setStatus("Expired"); }}>Review overdue</Button>
      </div>}
      <Card>
        <div role="group" aria-label="License view" className="flex flex-wrap gap-2">
          <Button aria-pressed={!archived} variant={!archived ? "soft" : "ghost"} onClick={() => switchView(false)}>
            Subscriptions ({current.length})
          </Button>
          <Button aria-pressed={archived} variant={archived ? "soft" : "ghost"} onClick={() => switchView(true)}>
            Archived ({all.length - current.length})
          </Button>
        </div>
        {notice && <p role="status" className="text-sm text-success">{notice}</p>}
        <Filters label="Search products or vendors" query={query} onSearch={setQuery}
          options={options} status={status} onFilter={setStatus} />
        <Table>
          <THead>
            <TH>Product</TH><TH>Seats used</TH><TH>Next renewal</TH><TH>Status</TH><TH align="right">Annual cost</TH>
          </THead>
          <tbody>
            {rows.map(({ record: l, daysToRenewal, status: state }) => (
              <TR key={l.id}>
                <th scope="row" className="min-w-40 px-4 py-3">
                  <Cell2 title={<button type="button" className="text-left text-primary hover:underline"
                    aria-haspopup="dialog" disabled={!ready || unavailable} onClick={() => setEditor({ original: l })}>
                    {l.product}
                  </button>} sub={l.vendor} />
                </th>
                <TD>
                  <div className="min-w-24 space-y-1">
                    <span>{l.seatsUsed} of {l.seatsTotal}</span>
                    <Progress value={l.seatsUsed * 100 / l.seatsTotal} />
                  </div>
                </TD>
                <TD><Cell2 title={l.renews} sub={renewalLabel(daysToRenewal)} /></TD>
                <TD><StatusBadge status={state} tone={tones[state]} /></TD>
                <TD align="right">{cost(l.annual)}</TD>
              </TR>
            ))}
          </tbody>
        </Table>
        <p role="status" className="text-sm text-ink-2">
          {rows.length ? `${rows.length} subscriptions · ${cost(rows.reduce((sum, l) => sum + l.record.annual, 0))} annually` : "No matching subscriptions in this view."}
        </p>
      </Card>
      {editor && <LicenseEditor original={editor.original} close={() => setEditor(undefined)}
        saved={(message, view) => { setEditor(undefined); switchView(view); setNotice(message); }} />}
    </>
  );
}
