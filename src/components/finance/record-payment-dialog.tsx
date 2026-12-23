"use client";

import { useMemo, useState } from "react";
import { AlertTriangle, Calendar, Check, Landmark, ShieldCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Select } from "@/components/ui/form";
import { Dialog } from "@/components/ui/interactive";
import {
  defaultPaymentDate,
  defaultPaymentReference,
  depositAccounts,
  deriveInvoiceStatus,
  paymentMethods,
  type InvoiceStatus,
} from "@/lib/mock/finance";
import { cn, formatNumber } from "@/lib/utils";

export type PayableInvoice = {
  id: string;
  number: string;
  client: string;
  clientLegal: string;
  clientEmail: string;
  total: number;
  paid: number;
  sent: boolean;
  dueISO: string | null;
};

export type RecordedPayment = {
  invoiceId: string;
  amount: number;
  date: string;
  method: string;
  account: string;
  reference: string;
  emailReceipt: boolean;
  newStatus: InvoiceStatus;
};

const money = (n: number) => formatNumber(n, 2);
const parseAmount = (s: string) => {
  const n = Number(s.replace(/,/g, "").trim());
  return Number.isFinite(n) ? n : NaN;
};
const shortNumber = (n: string) => n.replace(/^INV-\d{4}-/, "INV-");
const invoiceLabel = (i: PayableInvoice) => `${i.number} - ${i.client} (LKR ${money(i.total - i.paid)} due)`;

export function RecordPaymentDialog(props: {
  open: boolean;
  onClose: () => void;
  invoices: PayableInvoice[];
  initialInvoiceId?: string;
  /** Show an invoice picker (used from the Payments page). */
  selectable?: boolean;
  onRecorded: (payment: RecordedPayment) => void;
}) {
  // Mount the body only while open so the form resets every time it is opened.
  if (!props.open) return null;
  return <PaymentDialogBody {...props} />;
}

function PaymentDialogBody({
  onClose,
  invoices,
  initialInvoiceId,
  selectable,
  onRecorded,
}: {
  onClose: () => void;
  invoices: PayableInvoice[];
  initialInvoiceId?: string;
  selectable?: boolean;
  onRecorded: (payment: RecordedPayment) => void;
}) {
  const [invoiceId, setInvoiceId] = useState(initialInvoiceId ?? invoices[0]?.id ?? "");
  const invoice = invoices.find((i) => i.id === invoiceId) ?? invoices[0];
  const outstanding = invoice ? Math.max(0, invoice.total - invoice.paid) : 0;

  const [amountText, setAmountText] = useState(money(outstanding));
  const [date, setDate] = useState(defaultPaymentDate);
  const [method, setMethod] = useState(paymentMethods[0]!);
  const [account, setAccount] = useState(depositAccounts[0]!);
  const [reference, setReference] = useState(defaultPaymentReference);
  const [emailReceipt, setEmailReceipt] = useState(true);

  const amount = parseAmount(amountText);
  const error = useMemo(() => {
    if (!invoice) return "No open invoices to record a payment against.";
    if (outstanding <= 0) return "This invoice is already paid in full.";
    if (!Number.isFinite(amount) || amount <= 0) return "Enter an amount greater than zero.";
    if (amount > outstanding) return `Amount exceeds the outstanding balance of LKR ${money(outstanding)}.`;
    return null;
  }, [invoice, outstanding, amount]);

  const newStatus: InvoiceStatus | null =
    invoice && !error
      ? deriveInvoiceStatus({
          total: invoice.total,
          paid: invoice.paid + amount,
          sent: true,
          due: invoice.dueISO ? new Date(invoice.dueISO) : null,
        })
      : null;

  if (!invoice) {
    return (
      <Dialog open onClose={onClose} title="Record payment" footer={<Button onClick={onClose}>Close</Button>}>
        <p className="text-sm text-ink-2">There are no open invoices.</p>
      </Dialog>
    );
  }

  const submit = () => {
    if (error || !newStatus) return;
    onRecorded({ invoiceId: invoice.id, amount, date, method, account, reference, emailReceipt, newStatus });
  };

  return (
    <Dialog
      open
      onClose={onClose}
      title="Record payment"
      subtitle={`${shortNumber(invoice.number)}  |  ${invoice.clientLegal}`}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" icon={Check} onClick={submit} disabled={!!error}>
            Record payment
          </Button>
        </>
      }
    >
      <form
        className="flex flex-col gap-4"
        onSubmit={(e) => {
          e.preventDefault();
          submit();
        }}
      >
        {selectable && (
          <Field label="Invoice">
            <Select
              options={invoices.map(invoiceLabel)}
              value={invoiceLabel(invoice)}
              onChange={(e) => {
                const next = invoices.find((i) => invoiceLabel(i) === e.target.value);
                if (!next) return;
                setInvoiceId(next.id);
                setAmountText(money(Math.max(0, next.total - next.paid)));
              }}
            />
          </Field>
        )}

        <div className="grid grid-cols-3 gap-3 rounded-control bg-primary-softer px-3.5 py-3">
          <BalanceCell label="Invoice total" value={`LKR ${money(invoice.total)}`} />
          <BalanceCell label="Paid to date" value={`LKR ${money(invoice.paid)}`} />
          <BalanceCell label="Outstanding" value={`LKR ${money(outstanding)}`} accent />
        </div>

        <div className="grid grid-cols-2 gap-x-3 gap-y-4">
          <Field label="Amount received (LKR)">
            <Input
              inputMode="decimal"
              value={amountText}
              autoFocus
              onChange={(e) => setAmountText(e.target.value)}
              onBlur={() => Number.isFinite(amount) && amount > 0 && setAmountText(money(amount))}
              aria-invalid={!!error}
              className={cn(error && "border-danger focus:border-danger focus:ring-danger/15")}
            />
          </Field>
          <Field label="Payment date">
            <Input icon={Calendar} value={date} onChange={(e) => setDate(e.target.value)} />
          </Field>
          <Field label="Payment method">
            <Select icon={Landmark} options={paymentMethods} value={method} onChange={(e) => setMethod(e.target.value)} />
          </Field>
          <Field label="Deposit to account">
            <Select options={depositAccounts} value={account} onChange={(e) => setAccount(e.target.value)} />
          </Field>
          <Field label="Reference / transaction ID" className="col-span-2">
            <Input value={reference} onChange={(e) => setReference(e.target.value)} />
          </Field>
        </div>

        {error ? (
          <div className="flex items-start gap-2.5 rounded-control bg-danger-soft px-3.5 py-3 text-danger">
            <AlertTriangle className="mt-0.5 size-4 shrink-0" strokeWidth={2} />
            <span className="text-[13px] font-semibold">{error}</span>
          </div>
        ) : (
          <div className="flex items-start gap-2.5 rounded-control bg-success-soft px-3.5 py-3">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-success" strokeWidth={2} />
            <div className="flex flex-col gap-0.5">
              <span className="text-[13px] font-semibold text-success">Posts automatically to the journal</span>
              <span className="text-xs leading-[17px] text-ink-2">
                Dr Bank {money(amount)} / Cr Accounts Receivable {money(amount)}. Invoice status changes to {newStatus === "Part paid" ? "Partially paid" : newStatus}.
              </span>
            </div>
          </div>
        )}

        <Checkbox checked={emailReceipt} onChange={setEmailReceipt} label={`E-mail a payment receipt to ${invoice.clientEmail}`} />
        <button type="submit" className="hidden" />
      </form>
    </Dialog>
  );
}

function BalanceCell({ label, value, accent }: { label: string; value: string; accent?: boolean }) {
  return (
    <div className="flex flex-col gap-1">
      <span className="text-[11px] font-medium text-muted">{label}</span>
      <span className={cn("text-[13px] font-bold tabular-nums", accent ? "text-[15px] text-primary" : "text-ink")}>{value}</span>
    </div>
  );
}
