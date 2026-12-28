import Link from "next/link";
import { notFound } from "next/navigation";
import { StatusBadge } from "@/components/domain/status";
import { Facts } from "@/components/inventory/records";
import { Card, CardHeader } from "@/components/ui/card";
import { PageHeader, Progress, StatRow } from "@/components/ui/misc";
import { Cell2, Table, TD, TH, THead, TR } from "@/components/ui/table";
import { assets, procurementRequests, procurementStatusTone } from "@/lib/mock/inventory";
import { formatLKR } from "@/lib/utils";

export const metadata = { title: "Purchase request" };
export const generateStaticParams = () => procurementRequests.map(({ id }) => ({ id }));

export default async function RequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const r = procurementRequests.find(request => request.id === id);
  if (!r) notFound();
  const linked = assets.filter(a => a.po.requestId === id);
  const issued = r.status === "PO issued" || r.status === "Received";
  return (
    <>
      <PageHeader breadcrumb={`Inventory / Procurement / ${r.code}`} backHref="/inventory/procurement"
        title={r.title} subtitle={`${r.requestedBy} · ${r.department} · ${r.requestedOn}`}
        badge={<StatusBadge status={r.status} tone={procurementStatusTone[r.status]} />} />
      <Card>
        <CardHeader title="Line items" subtitle={r.vendor} />
        <Table>
          <THead><TH>Item</TH><TH align="right">Qty</TH><TH align="right">Unit price</TH><TH align="right">Amount</TH></THead>
          <tbody>
            {r.lineItems.map(line => (
              <TR key={line.item}>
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
            {r.approvals.map(entry => (
              <li key={entry.action + entry.time} className="flex flex-wrap items-center justify-between gap-2 py-3">
                <Cell2 title={entry.action} sub={entry.who + " · " + entry.time} />
                <StatusBadge status={{ done: "Completed", pending: "Pending", rejected: "Rejected" }[entry.state]} />
              </li>
            ))}
          </ol>
        </Card>
        <div className="space-y-5">
          <Card>
            <CardHeader title="Budget" subtitle={r.budget.name + " · " + r.costCentre} />
            <StatRow label="Annual allocation" value={formatLKR(r.budget.annual)} />
            <StatRow label="Used before request" value={r.budget.usedPct + "%"} />
            <Progress value={r.budget.usedPct} />
            <StatRow label="With this request" value={r.budget.afterPct + "%"} />
            <Progress value={r.budget.afterPct} tone={r.budget.afterPct > 100 ? "danger" : "strong"} />
          </Card>
          <Facts title="Order and delivery" rows={[
            ["Purchase order", issued ? r.po : "Not issued"], ["Payment terms", r.paymentTerms],
            ["Expected delivery", r.expectedDelivery], ["Expense", r.expense], ["Payments", r.payments],
            ["Receipt", r.status === "Received" ? r.receivedNote ?? r.receipt : r.receipt],
          ]} />
          {linked.length > 0 && (
            <Card>
              <CardHeader title="Registered assets" />
              {linked.map(a => <Link key={a.id} className="text-sm font-semibold text-primary hover:underline"
                href={`/inventory/assets/${a.id}`}>{a.tag} · {a.name}</Link>)}
            </Card>
          )}
        </div>
      </div>
    </>
  );
}
