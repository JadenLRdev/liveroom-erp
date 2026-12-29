import type { Metadata } from "next";
import Link from "next/link";
import { Download, Landmark, RefreshCw, Upload } from "lucide-react";
import { PaymentsProvider, RecordPaymentHeaderButton, TransactionsCard } from "@/components/finance/payments-workspace";
import type { PayableInvoice } from "@/components/finance/record-payment-dialog";
import { ModuleTag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { KpiCard, PageHeader } from "@/components/ui/misc";
import { bankAccounts, invoices, transactions, upcomingPayments } from "@/lib/mock/finance";

export const metadata: Metadata = { title: "Payments" };

export default function PaymentsPage() {
  const openInvoices: PayableInvoice[] = invoices
    .filter((i) => i.sent && i.total - i.paid > 0)
    .map((i) => ({
      id: i.id,
      number: i.number,
      client: i.client,
      clientLegal: i.clientLegal,
      clientEmail: i.clientEmail,
      total: i.total,
      paid: i.paid,
      sent: i.sent,
      dueISO: i.due ? i.due.toISOString() : null,
    }));

  return (
    <PaymentsProvider transactions={transactions} openInvoices={openInvoices}>
      <PageHeader
        breadcrumb="Finance & Accounting / Payments"
        title="Payments"
        actions={
          <>
            <Button icon={RefreshCw}>Reconcile</Button>
            <RecordPaymentHeaderButton />
          </>
        }
      />

      <div className="grid grid-cols-4 gap-4">
        <KpiCard label="Received (October)" value="LKR 14.6M" icon={Download} delta="+6.3%" note="from 18 clients" href="/finance/invoices" />
        <KpiCard label="Paid Out (October)" value="LKR 18.9M" icon={Upload} delta="+2.4%" deltaTone="neutral" note="to 34 vendors" />
        <KpiCard label="Unreconciled" value="7" icon={RefreshCw} delta="LKR 2.2M" deltaTone="warning" note="needs matching" />
        <KpiCard label="Bank Balance" value="LKR 64.8M" icon={Landmark} delta="+2.1%" note="3 accounts" />
      </div>

      <div className="grid grid-cols-[1fr_340px] items-start gap-5">
        <TransactionsCard />

        <div className="flex flex-col gap-4">
          <Card className="gap-2.5">
            <CardHeader title="Bank Accounts" className="mb-1" />
            {bankAccounts.map((b) => (
              <div key={b.name} className="flex items-center gap-3 rounded-control bg-subtle px-3 py-2.5">
                <span className="flex size-8 shrink-0 items-center justify-center rounded-[8px] bg-primary text-white">
                  <Landmark className="size-4" strokeWidth={1.9} />
                </span>
                <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[13px] font-semibold text-ink">{b.name}</span>
                  <span className="text-xs text-muted">{b.masked}</span>
                </div>
                <span className="text-[13px] font-bold text-ink tabular-nums">{b.balance}</span>
              </div>
            ))}
          </Card>

          <Card className="gap-1">
            <CardHeader title="Upcoming Payments" className="mb-2" />
            {upcomingPayments.map((p) => {
              const body = (
                <>
                  <div className="flex flex-col items-start gap-1">
                    <ModuleTag>{p.module}</ModuleTag>
                    <span className="text-[13px] font-semibold text-ink">{p.title}</span>
                    <span className="text-xs text-muted">{p.due}</span>
                  </div>
                  <span className="text-[13px] font-bold text-ink tabular-nums">{p.amount}</span>
                </>
              );
              const cls = "flex items-center justify-between gap-3 border-b border-line py-3 last:border-b-0";
              return p.href ? (
                <Link key={p.title} href={p.href} className={`${cls} hover:bg-subtle`}>
                  {body}
                </Link>
              ) : (
                <div key={p.title} className={cls}>
                  {body}
                </div>
              );
            })}
          </Card>
        </div>
      </div>
    </PaymentsProvider>
  );
}
