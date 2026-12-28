"use client";

import Link from "next/link";

import { StatusBadge } from "@/components/domain/status";
import { Facts } from "@/components/inventory/records";
import { Card, CardHeader } from "@/components/ui/card";
import { PageHeader, Progress, StatRow } from "@/components/ui/misc";
import { Cell2, Table, TD, TH, THead, TR } from "@/components/ui/table";
import { useAssets } from "./asset-store";
import { useProcurement, tones } from "./procurement-store";
import { OrderActions } from "./order-actions";
import { formatLKR } from "@/lib/utils";

export function RequestDetails({ id }: { id: string }) {
  const { orders, ready, unavailable } = useProcurement();
  const { assets } = useAssets();
  const r = orders.find(request => request.id === id);
  if (!ready) return <p role="status">Loading request…</p>;
  if (!r) return <PageHeader title="Request unavailable" breadcrumb="Inventory / Procurement"
    subtitle="This record is unavailable in this browser." backHref="/inventory/procurement" />;
  const linked = assets.filter(a => a.po.requestId === id);
  const issued = r.status === "PO issued" || r.status === "Received";
  return (
    <>
      <PageHeader breadcrumb={`Inventory / Procurement / ${r.code}`} backHref="/inventory/procurement"
        title={r.title} subtitle={`${r.requestedBy} · ${r.department} · ${r.requestedOn}`}
        badge={<StatusBadge status={r.status} tone={tones[r.status]} />} />
      {unavailable ? <p role="alert">Storage unavailable.</p> :
        <OrderActions key={JSON.stringify(r.approvals)} order={r} />}
      <Card>
        <CardHeader title="Line items" subtitle={r.vendor} />
        <Table>
          <THead><TH>Item</TH><TH align="right">Qty</TH><TH align="right">Unit price</TH><TH align="right">Amount</TH></THead>
          <tbody>
            {r.lineItems.map((line, i) => (
              <TR key={i}>
                <TD><Cell2 title={line.item} sub={line.spec} /></TD>
                <TD align="right">{line.qty}</TD>
                <TD align="right">{formatLKR(line.unitPrice)}</TD>
                <TD align="right">{formatLKR(line.unitPrice * line.qty)}</TD>
              </TR>
            ))}
          </tbody>
        </Table>
        <StatRow strong label="Request total" value={formatLKR(r.amount)} />
      </Card>
      <div className="grid items-start gap-5 lg:grid-cols-2">
        <Card>
          <CardHeader title="Approval history" />
          <ol className="divide-y divide-line">
            {r.approvals.map((entry, i) => (
              <li key={i} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <Cell2 title={entry.action} sub={entry.who + " · " + entry.time} />
                <StatusBadge status={{ done: "Completed", pending: "Pending", rejected: "Rejected" }[entry.state]} />
              </li>
            ))}
          </ol>
        </Card>
        <div className="space-y-5">
          {r.budget && <Card>
            <CardHeader title="Budget" subtitle={r.budget.name + " · " + r.costCentre} />
            <StatRow label="Annual allocation" value={formatLKR(r.budget.annual)} />
            <StatRow label="Used before request" value={r.budget.usedPct + "%"} />
            <Progress value={r.budget.usedPct} />
            <StatRow label="With this request" value={r.budget.afterPct + "%"} />
            <Progress value={r.budget.afterPct} tone={r.budget.afterPct > 100 ? "danger" : "strong"} />
          </Card>}
          <Facts title="Order and delivery" rows={[
            ["Purchase order", issued ? r.po : "Not issued"], ["Payment terms", r.paymentTerms],
            ["Expected delivery", r.expectedDelivery], ["Expense", r.expense], ["Payments", r.payments],
            ["Receipt", r.status === "Received" ? r.receivedNote ?? r.receipt : "Pending"],
          ]} />
          {linked.length > 0 && (
            <Card>
              <CardHeader title="Registered assets" />
              {linked.map(a => <Link key={a.id} className="block text-sm font-semibold text-primary hover:underline"
                href={`/inventory/assets/${a.id}`}>{a.tag} · {a.name}</Link>)}
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
