"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, Plus, X } from "lucide-react";
import { StatusBadge } from "@/components/domain/status";
import type { Tone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Segmented } from "@/components/ui/interactive";
import { Cell2, TD, TH, THead, Table } from "@/components/ui/table";
import type { Transaction, TransactionStatus } from "@/lib/mock/finance";
import { cn, formatNumber } from "@/lib/utils";
import { ToolbarSearch } from "./dropdown";
import { RecordPaymentDialog, type PayableInvoice, type RecordedPayment } from "./record-payment-dialog";

const txTone: Record<TransactionStatus, Tone> = { Reconciled: "success", Unmatched: "warning", Pending: "neutral" };

type Ctx = {
  transactions: Transaction[];
  openDialog: () => void;
  notice: string | null;
  dismissNotice: () => void;
};

const PaymentsContext = createContext<Ctx | null>(null);

function usePayments() {
  const ctx = useContext(PaymentsContext);
  if (!ctx) throw new Error("usePayments must be used inside <PaymentsProvider>");
  return ctx;
}

export function PaymentsProvider({
  transactions: initial,
  openInvoices,
  children,
}: {
  transactions: Transaction[];
  openInvoices: PayableInvoice[];
  children: React.ReactNode;
}) {
  const [transactions, setTransactions] = useState(initial);
  const [invoices, setInvoices] = useState(openInvoices);
  const [open, setOpen] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const onRecorded = (p: RecordedPayment) => {
    const inv = invoices.find((i) => i.id === p.invoiceId);
    if (!inv) return;
    const lastNo = Math.max(...transactions.map((t) => Number(t.reference.replace(/\D/g, "")) || 0));
    const ref = `PAY-${lastNo + 1}`;
    setTransactions((t) => [
      {
        id: ref.toLowerCase(),
        date: p.date.slice(0, 6),
        reference: ref,
        sub: p.amount < inv.total - inv.paid ? `${inv.number} (part)` : inv.number,
        party: inv.client,
        method: p.method,
        amount: p.amount,
        status: "Reconciled",
        href: `/finance/invoices/${inv.id}`,
      },
      ...t,
    ]);
    setInvoices((list) => list.map((i) => (i.id === inv.id ? { ...i, paid: i.paid + p.amount } : i)).filter((i) => i.total - i.paid > 0));
    setNotice(`${ref} recorded: LKR ${formatNumber(p.amount, 2)} from ${inv.client}. ${inv.number} is now ${p.newStatus === "Part paid" ? "partially paid" : p.newStatus.toLowerCase()}.`);
    setOpen(false);
  };

  return (
    <PaymentsContext.Provider value={{ transactions, openDialog: () => setOpen(true), notice, dismissNotice: () => setNotice(null) }}>
      {children}
      <RecordPaymentDialog open={open} onClose={() => setOpen(false)} invoices={invoices} selectable onRecorded={onRecorded} />
    </PaymentsContext.Provider>
  );
}

export function RecordPaymentHeaderButton() {
  const { openDialog } = usePayments();
  return (
    <Button variant="primary" icon={Plus} onClick={openDialog}>
      Record Payment
    </Button>
  );
}

export function TransactionsCard() {
  const router = useRouter();
  const { transactions, notice, dismissNotice } = usePayments();
  const [direction, setDirection] = useState("All");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return transactions.filter((t) => {
      if (direction === "Incoming" && t.amount < 0) return false;
      if (direction === "Outgoing" && t.amount > 0) return false;
      if (q && ![t.reference, t.sub, t.party].some((v) => v.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [transactions, direction, query]);

  return (
    <Card>
      <CardHeader title="Transactions" subtitle="October 2026" />
      {notice && (
        <div className="flex items-start gap-2.5 rounded-control bg-success-soft px-3.5 py-2.5">
          <CheckCircle2 className="mt-px size-4 shrink-0 text-success" strokeWidth={2} />
          <span className="flex-1 text-[13px] font-medium text-ink-2">{notice}</span>
          <button type="button" onClick={dismissNotice} aria-label="Dismiss" className="text-muted hover:text-ink">
            <X className="size-4" />
          </button>
        </div>
      )}
      <div className="flex items-center justify-between gap-3">
        <Segmented items={[{ label: "All" }, { label: "Incoming" }, { label: "Outgoing" }]} value={direction} onChange={setDirection} />
        <ToolbarSearch value={query} onChange={setQuery} placeholder="Search reference or party" className="w-[240px]" />
      </div>
      <Table>
        <THead>
          <TH>Date</TH>
          <TH>Reference</TH>
          <TH>Party</TH>
          <TH>Method</TH>
          <TH align="right">Amount (LKR)</TH>
          <TH>Status</TH>
        </THead>
        <tbody>
          {rows.map((t) => (
            <tr
              key={t.id}
              onClick={t.href ? () => router.push(t.href!) : undefined}
              className={cn("border-b border-line last:border-b-0", t.href && "cursor-pointer hover:bg-subtle")}
            >
              <TD className="font-semibold text-ink">{t.date}</TD>
              <TD>
                <Cell2 title={t.reference} sub={t.sub} />
              </TD>
              <TD>{t.party}</TD>
              <TD>{t.method}</TD>
              <TD align="right" className={cn("font-bold tabular-nums", t.amount > 0 ? "text-success" : "text-ink")}>
                {t.amount > 0 ? "+" : "-"}
                {formatNumber(Math.abs(t.amount))}
              </TD>
              <TD>
                <StatusBadge status={t.status} tone={txTone[t.status]} />
              </TD>
            </tr>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-10 text-center text-[13px] text-muted">
                No transactions match.
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </Card>
  );
}
