import type { Metadata } from "next";
import { AlertTriangle, Check, Clock, Download, Plus, Receipt } from "lucide-react";
import { InvoiceList } from "@/components/finance/invoice-list";
import { Button } from "@/components/ui/button";
import { KpiCard, PageHeader } from "@/components/ui/misc";
import { dateRangePresets, invoiceSummaries, invoiceTabs } from "@/lib/mock/finance";

export const metadata: Metadata = { title: "Invoices" };

export default function InvoicesPage() {
  return (
    <>
      <PageHeader
        breadcrumb="Finance & Accounting / Invoices"
        title="Invoices"
        actions={
          <>
            <Button icon={Download}>Export Excel</Button>
            <Button variant="primary" icon={Plus} href="/finance/invoices/new">
              New Invoice
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-4 gap-4">
        <KpiCard label="Invoiced (October)" value="LKR 21.4M" icon={Receipt} delta="+9.1%" note="42 invoices" />
        <KpiCard label="Collected" value="LKR 14.6M" icon={Check} delta="68%" note="collection rate" href="/finance/payments" />
        <KpiCard label="Overdue" value="LKR 4.9M" icon={AlertTriangle} delta="11 invoices" deltaTone="danger" note="oldest 38 days" />
        <KpiCard label="Avg. Days to Pay" value="27 days" icon={Clock} delta="-3 days" note="vs September" />
      </div>

      <InvoiceList
        invoices={invoiceSummaries}
        tabs={invoiceTabs}
        dateRange="01 - 31 Oct 2026"
        datePresets={dateRangePresets}
        totalOutstanding="LKR 6,840,500.00"
      />
    </>
  );
}
