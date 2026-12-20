import type { Metadata } from "next";
import Link from "next/link";
import { Download, Landmark, Plus, Receipt, TrendingUp, Wallet } from "lucide-react";
import { BarsChart } from "@/components/charts";
import { StatusBadge } from "@/components/domain/status";
import { DateRangePicker } from "@/components/finance/dropdown";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { LinkRow } from "@/components/ui/interactive";
import { Flow, KpiCard, PageHeader, Progress } from "@/components/ui/misc";
import { TD, TH, THead, Table } from "@/components/ui/table";
import { autoPosted, cashFlow, colors, dateRangePresets, getInvoice, receivablesAging, recentInvoiceIds, toSummary } from "@/lib/mock/finance";
import { formatNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Finance Overview" };

export default function FinanceOverviewPage() {
  const recent = recentInvoiceIds.map((id) => toSummary(getInvoice(id)));

  return (
    <>
      <PageHeader
        breadcrumb="Finance & Accounting / Overview"
        title="Finance Overview"
        actions={
          <>
            <DateRangePicker presets={dateRangePresets} defaultValue="01 Jul - 30 Sep 2026" />
            <Button icon={Download}>Export PDF</Button>
            <Button variant="primary" icon={Plus} href="/finance/invoices/new">
              New Invoice
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-4 gap-4">
        <KpiCard label="Revenue (MTD)" value="LKR 48.2M" icon={TrendingUp} delta="+12.4%" note="vs September" href="/finance/invoices" />
        <KpiCard label="Expenses (MTD)" value="LKR 33.1M" icon={Receipt} delta="+4.1%" deltaTone="warning" note="vs September" href="/finance/expenses" />
        <KpiCard label="Net Profit" value="LKR 15.1M" icon={Wallet} delta="+31%" note="margin 31%" />
        <KpiCard label="Cash Balance" value="LKR 64.8M" icon={Landmark} delta="+2.1%" note="3 bank accounts" href="/finance/payments" />
      </div>

      <div className="grid grid-cols-[1fr_360px] gap-5">
        <Card>
          <CardHeader
            title="Cash Flow"
            subtitle="Inflow vs outflow, last 6 months (LKR M)"
            action={
              <div className="flex items-center gap-4 text-xs font-medium text-ink-2">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-ink" /> Inflow
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-muted" /> Outflow
                </span>
              </div>
            }
          />
          <BarsChart
            data={cashFlow}
            xKey="month"
            height={192}
            showYAxis={false}
            series={[
              { key: "inflow", label: "Inflow", color: colors.dark },
              { key: "outflow", label: "Outflow", color: colors.grey },
            ]}
          />
        </Card>

        <Card>
          <CardHeader title="Receivables Aging" subtitle="LKR 6.8M outstanding" action="Invoices" actionHref="/finance/invoices" />
          <div className="flex flex-col gap-3.5">
            {receivablesAging.map((r) => (
              <div key={r.label} className="flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-[13px]">
                  <span className="font-medium text-ink-2">{r.label}</span>
                  <span className="font-bold text-ink tabular-nums">{r.value}</span>
                </div>
                <Progress value={r.pct} tone={r.tone} className="h-2" />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-[1fr_360px] gap-5">
        <Card>
          <CardHeader title="Recent Invoices" action="View all" actionHref="/finance/invoices" />
          <Table>
            <THead>
              <TH>Invoice</TH>
              <TH>Client</TH>
              <TH align="right">Amount (LKR)</TH>
              <TH className="w-[110px]">Status</TH>
            </THead>
            <tbody>
              {recent.map((i) => (
                <LinkRow key={i.id} href={`/finance/invoices/${i.id}`}>
                  <TD className="font-semibold text-primary">{i.number}</TD>
                  <TD>{i.client}</TD>
                  <TD align="right" className="font-bold text-ink tabular-nums">
                    {formatNumber(i.total)}
                  </TD>
                  <TD>
                    <StatusBadge status={i.status} />
                  </TD>
                </LinkRow>
              ))}
            </tbody>
          </Table>
        </Card>

        <Card className="gap-2.5">
          <CardHeader title="Auto-posted from other modules" action="Hub" actionHref="/admin/integrations" />
          {autoPosted.map((a) => (
            <Link
              key={a.text}
              href={a.href}
              className="flex items-center justify-between gap-3 rounded-control bg-subtle px-3 py-2.5 transition-colors hover:bg-primary-softer"
            >
              <div className="flex flex-col gap-1.5">
                <Flow from={a.from} to={a.to} />
                <span className="text-[13px] font-semibold text-ink">{a.text}</span>
              </div>
              <span className="text-[13px] font-bold text-ink tabular-nums">{a.amount}</span>
            </Link>
          ))}
        </Card>
      </div>
    </>
  );
}
