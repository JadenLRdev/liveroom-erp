"use client";

import { createContext, useContext, useState } from "react";
import { CheckCircle2, Plus } from "lucide-react";
import { StatusBadge } from "@/components/domain/status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Progress } from "@/components/ui/misc";
import { TODAY, daysBetween, deriveInvoiceStatus, type InvoiceActivity, type InvoiceStatus } from "@/lib/mock/finance";
import { formatLKR, formatNumber } from "@/lib/utils";
import { RecordPaymentDialog, type PayableInvoice, type RecordedPayment } from "./record-payment-dialog";

type Ctx = {
  invoice: PayableInvoice;
  paid: number;
  status: InvoiceStatus;
  activity: InvoiceActivity[];
  lastPayment: RecordedPayment | null;
  openDialog: () => void;
};

const InvoicePaymentContext = createContext<Ctx | null>(null);

function useInvoicePayment() {
  const ctx = useContext(InvoicePaymentContext);
  if (!ctx) throw new Error("useInvoicePayment must be used inside <InvoicePaymentProvider>");
  return ctx;
}

export function InvoicePaymentProvider({
  invoice,
  activity: initialActivity,
  children,
}: {
  invoice: PayableInvoice;
  activity: InvoiceActivity[];
  children: React.ReactNode;
}) {
  const [paid, setPaid] = useState(invoice.paid);
  const [activity, setActivity] = useState(initialActivity);
  const [lastPayment, setLastPayment] = useState<RecordedPayment | null>(null);
  const [open, setOpen] = useState(false);

  const status = deriveInvoiceStatus({ total: invoice.total, paid, sent: invoice.sent, due: invoice.dueISO ? new Date(invoice.dueISO) : null });
  const current: PayableInvoice = { ...invoice, paid };

  const onRecorded = (p: RecordedPayment) => {
    setPaid((v) => v + p.amount);
    setLastPayment(p);
    setActivity((a) => [
      ...a,
      { text: `Payment of LKR ${formatNumber(p.amount)} recorded (${p.method})`, meta: `${p.date.slice(0, 6)} - Imalka M. - Ref ${p.reference}` },
      ...(p.emailReceipt ? [{ text: `Receipt e-mailed to ${invoice.clientEmail}`, meta: `${p.date.slice(0, 6)} - System` }] : []),
    ]);
    setOpen(false);
  };

  return (
    <InvoicePaymentContext.Provider value={{ invoice: current, paid, status, activity, lastPayment, openDialog: () => setOpen(true) }}>
      {children}
      <RecordPaymentDialog open={open} onClose={() => setOpen(false)} invoices={[current]} onRecorded={onRecorded} />
    </InvoicePaymentContext.Provider>
  );
}

export function InvoiceStatusBadge() {
  const { status } = useInvoicePayment();
  return <StatusBadge status={status} />;
}

export function RecordPaymentButton() {
  const { status, openDialog } = useInvoicePayment();
  if (status === "Paid") {
    return (
      <Button variant="soft" icon={CheckCircle2} disabled>
        Paid in full
      </Button>
    );
  }
  return (
    <Button variant="primary" icon={Plus} onClick={openDialog}>
      Record Payment
    </Button>
  );
}

function dueBadge(status: InvoiceStatus, dueISO: string | null) {
  if (status === "Paid") return <Badge tone="success">Paid in full</Badge>;
  if (status === "Draft" || !dueISO) return <Badge tone="neutral">Not sent</Badge>;
  const days = daysBetween(TODAY, new Date(dueISO));
  if (days < 0) return <Badge tone="danger">Overdue {Math.abs(days)} days</Badge>;
  if (days === 0) return <Badge tone="warning">Due today</Badge>;
  return <Badge tone="info">Due in {days} days</Badge>;
}

export function PaymentCard() {
  const { invoice, paid, status, lastPayment } = useInvoicePayment();
  const outstanding = Math.max(0, invoice.total - paid);
  const pct = invoice.total > 0 ? (paid / invoice.total) * 100 : 0;
  return (
    <Card className="gap-3">
      <CardHeader title="Payment" />
      <div className="flex flex-col gap-1">
        <span className="text-xs font-medium text-muted">{status === "Paid" ? "Balance" : "Amount due"}</span>
        <div className="flex items-center justify-between gap-3">
          <span className="text-[24px] leading-[30px] font-bold tracking-tight text-ink">{formatLKR(outstanding, { compact: true, decimals: 2 })}</span>
          {dueBadge(status, invoice.dueISO)}
        </div>
      </div>
      <Progress value={pct} tone={status === "Paid" ? "success" : "primary"} className="h-2" />
      <span className="text-xs text-muted">
        LKR {formatNumber(paid)} of {formatNumber(invoice.total)} received
      </span>
      {lastPayment && (
        <div className="flex items-start gap-2 rounded-control bg-success-soft px-3 py-2.5">
          <CheckCircle2 className="mt-px size-4 shrink-0 text-success" strokeWidth={2} />
          <span className="text-xs leading-[17px] text-ink-2">
            <span className="font-semibold text-success">LKR {formatNumber(lastPayment.amount, 2)} recorded.</span> Dr Bank / Cr Accounts Receivable posted to the
            journal.
          </span>
        </div>
      )}
    </Card>
  );
}

export function InvoiceActivityCard() {
  const { activity } = useInvoicePayment();
  return (
    <Card className="gap-3">
      <CardHeader title="Activity" />
      <ol className="flex flex-col gap-3">
        {activity.map((a, i) => (
          <li key={`${a.text}-${i}`} className="flex gap-3">
            <span className="mt-[6px] size-2 shrink-0 rounded-full bg-muted" />
            <div className="flex flex-col gap-0.5">
              <span className="text-[13px] font-semibold text-ink">{a.text}</span>
              <span className="text-xs text-muted">{a.meta}</span>
            </div>
          </li>
        ))}
      </ol>
    </Card>
  );
}
