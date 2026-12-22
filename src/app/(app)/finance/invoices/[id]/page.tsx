import type { Metadata } from "next";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Building2, Clock, Download, FileText, Flag, FolderKanban, Landmark, Send, Target } from "lucide-react";
import { InvoiceActivityCard, InvoicePaymentProvider, InvoiceStatusBadge, PaymentCard, RecordPaymentButton } from "@/components/finance/invoice-payment";
import type { PayableInvoice } from "@/components/finance/record-payment-dialog";
import { ModuleTag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { IconTile, PageHeader, StatRow } from "@/components/ui/misc";
import { Cell2, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { TODAY, VAT_RATE, company, daysBetween, formatDate, getInvoice, invoiceSubtotal, type LinkedRecord } from "@/lib/mock/finance";
import { formatNumber } from "@/lib/utils";

const linkedIcons: Record<LinkedRecord["kind"], LucideIcon> = {
  deal: Target,
  contract: FileText,
  milestone: Flag,
  timesheet: Clock,
  client: Building2,
  project: FolderKanban,
};

export async function generateMetadata({ params }: { params: Promise<{ id: string }> }): Promise<Metadata> {
  const { id } = await params;
  return { title: getInvoice(id).number };
}

export default async function InvoiceDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const inv = getInvoice(id);
  const subtotal = invoiceSubtotal(inv);
  const vat = inv.total - subtotal;
  const daysLeft = inv.due ? daysBetween(TODAY, inv.due) : null;

  const payable: PayableInvoice = {
    id: inv.id,
    number: inv.number,
    client: inv.client,
    clientLegal: inv.clientLegal,
    clientEmail: inv.clientEmail,
    total: inv.total,
    paid: inv.paid,
    sent: inv.sent,
    dueISO: inv.due ? inv.due.toISOString() : null,
  };

  return (
    <InvoicePaymentProvider invoice={payable} activity={inv.activity}>
      <PageHeader
        backHref="/finance/invoices"
        breadcrumb={`Finance & Accounting / Invoices / ${inv.number}`}
        title={inv.number}
        badge={<InvoiceStatusBadge />}
        subtitle={
          <span className="flex items-center gap-2">
            <span>{inv.client}</span>
            <span className="text-line-strong">|</span>
            {inv.projectId ? (
              <Link href={`/projects/${inv.projectId}`} className="hover:text-primary hover:underline">
                {inv.project}
              </Link>
            ) : (
              <span>{inv.project}</span>
            )}
            <span className="text-line-strong">|</span>
            <span>{inv.billingNote}</span>
          </span>
        }
        actions={
          <>
            <Button icon={Download}>Download PDF</Button>
            <Button icon={Send} disabled={!inv.sent}>
              Send reminder
            </Button>
            <RecordPaymentButton />
          </>
        }
      />

      <div className="grid grid-cols-[1fr_340px] items-start gap-5">
        <Card className="gap-5 p-7">
          <div className="flex items-start justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-gradient-to-br from-[#f9a865] to-primary-strong text-[13px] font-extrabold text-ink">
                LR
              </span>
              <div className="flex flex-col gap-0.5">
                <span className="text-[15px] font-bold text-ink">{company.legalName}</span>
                <span className="text-xs text-muted">
                  {company.address}  |  {company.vat}
                </span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-0.5">
              <span className="text-xl font-extrabold tracking-[0.12em] text-primary">INVOICE</span>
              <span className="text-xs font-semibold text-ink-2">{inv.number}</span>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5">
            <InfoBox label="Billed to" title={inv.clientLegal} sub={inv.clientAddress} />
            <InfoBox label="Issue date" title={inv.issued ? formatDate(inv.issued) : "Not issued"} sub={`Payment terms: ${inv.terms}`} />
            <InfoBox
              label="Due date"
              title={inv.due ? formatDate(inv.due) : "On issue + 30 days"}
              sub={daysLeft === null ? "Draft" : daysLeft >= 0 ? `${daysLeft} days remaining` : `${Math.abs(daysLeft)} days overdue`}
            />
          </div>

          <Table>
            <THead>
              <TH>Description</TH>
              <TH>Source</TH>
              <TH align="right">Qty</TH>
              <TH align="right">Rate</TH>
              <TH align="right">Amount</TH>
            </THead>
            <tbody>
              {inv.lines.map((l) => (
                <TR key={l.description}>
                  <TD>
                    <Cell2 title={l.description} sub={l.note} />
                  </TD>
                  <TD>{l.source === "Manual" ? <span className="text-xs">Manual</span> : <ModuleTag>{l.source}</ModuleTag>}</TD>
                  <TD align="right" className="tabular-nums">
                    {formatNumber(l.qty)}
                    {l.unit ? ` ${l.unit}` : ""}
                  </TD>
                  <TD align="right" className="tabular-nums">
                    {formatNumber(l.rate)}
                  </TD>
                  <TD align="right" className="font-bold text-ink tabular-nums">
                    {formatNumber(l.qty * l.rate)}
                  </TD>
                </TR>
              ))}
            </tbody>
          </Table>

          <div className="ml-auto flex w-[228px] flex-col gap-2">
            <StatRow label="Subtotal" value={`LKR ${formatNumber(subtotal, 2)}`} />
            <StatRow label={`VAT (${Math.round(VAT_RATE * 100)}%)`} value={`LKR ${formatNumber(vat, 2)}`} />
            <div className="flex items-center justify-between gap-3 pt-1">
              <span className="text-sm font-bold text-ink">Total due</span>
              <span className="text-lg font-extrabold text-ink tabular-nums">LKR {formatNumber(inv.total, 2)}</span>
            </div>
          </div>

          <div className="flex items-center gap-2.5 rounded-control border border-line px-3.5 py-3 text-[13px] font-medium text-ink-2">
            <Landmark className="size-4 shrink-0 text-primary" strokeWidth={1.9} />
            Pay to {company.bank}  |  {company.account}  |  Ref {inv.number}
          </div>
        </Card>

        <div className="flex flex-col gap-4">
          <PaymentCard />

          <Card className="gap-2">
            <CardHeader title="Linked records" subtitle="Created and kept in sync automatically" className="mb-1" />
            {inv.linked.map((r) => (
              <Link
                key={r.title}
                href={r.href}
                className="flex items-center gap-3 rounded-control border border-line px-3 py-2.5 transition-colors hover:border-primary/40 hover:bg-primary-softer"
              >
                <IconTile icon={linkedIcons[r.kind]} size={28} />
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="truncate text-[13px] font-semibold text-ink">{r.title}</span>
                  <span className="truncate text-xs text-muted">{r.sub}</span>
                </div>
                <ModuleTag>{r.module}</ModuleTag>
              </Link>
            ))}
          </Card>

          <InvoiceActivityCard />
        </div>
      </div>
    </InvoicePaymentProvider>
  );
}

function InfoBox({ label, title, sub }: { label: string; title: string; sub: string }) {
  return (
    <div className="flex flex-col gap-1 rounded-control bg-subtle px-3.5 py-3">
      <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">{label}</span>
      <span className="text-sm font-bold text-ink">{title}</span>
      <span className="text-xs text-muted">{sub}</span>
    </div>
  );
}
