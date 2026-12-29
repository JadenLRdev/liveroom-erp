import { notFound } from "next/navigation";
import type { Metadata } from "next";
import {
  ApprovalChainCard,
  FinanceSideCard,
  LivePoNumber,
  LiveProcurementStatus,
  OnReceiptCard,
  ProcurementActions,
  ProcurementDetailProvider,
  ProcurementNotice,
  ProcurementStepper,
} from "@/components/inventory/procurement-detail";
import { DetailField } from "@/components/inventory/shared";
import { Card, CardHeader } from "@/components/ui/card";
import { PageHeader } from "@/components/ui/misc";
import { Cell2, TD, TH, THead, TR, Table } from "@/components/ui/table";
import { formatLKR, formatNumber } from "@/lib/utils";
import { procurementRequests } from "@/lib/mock/inventory";

export const generateStaticParams = () => procurementRequests.map(({ id }) => ({ id }));

export const metadata: Metadata = { title: "Procurement Request" };

export default async function ProcurementRequestPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const request = procurementRequests.find(record => record.id === id);
  if (!request) notFound();
  const total = request.lineItems.reduce((s, l) => s + l.qty * l.unitPrice, 0);

  return (
    <ProcurementDetailProvider request={request}>
      <PageHeader
        backHref="/inventory/procurement"
        breadcrumb={`Inventory & Assets / Procurement / ${request.code}`}
        title={request.title}
        badge={<LiveProcurementStatus />}
        subtitle={`Requested by ${request.requestedBy} | ${request.department} | ${request.requestedOn}`}
        actions={<ProcurementActions />}
      />

      <ProcurementNotice />
      <ProcurementStepper />

      <div className="grid grid-cols-1 2xl:grid-cols-[minmax(0,1fr)_340px] items-start gap-5">
        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader title="Request details" />
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <DetailField boxed label="Vendor" value={request.vendor} />
              <DetailField boxed label="PO number" value={<LivePoNumber />} />
              <DetailField boxed label="Expected delivery" value={request.expectedDelivery} />
              <DetailField boxed label="Budget line" value={request.budgetLine} />
              <DetailField boxed label="Cost centre" value={request.costCentre} />
              <DetailField boxed label="Payment terms" value={request.paymentTerms} />
            </div>
          </Card>

          <Card>
            <CardHeader title="Line items" />
            <Table>
              <THead>
                <TH>Item</TH>
                <TH align="right">Qty</TH>
                <TH align="right">Unit price</TH>
                <TH align="right">Total (LKR)</TH>
              </THead>
              <tbody>
                {request.lineItems.map((l) => (
                  <TR key={l.item}>
                    <TD>
                      <Cell2 title={l.item} sub={l.spec} />
                    </TD>
                    <TD align="right" className="tabular-nums">
                      {l.qty}
                    </TD>
                    <TD align="right" className="tabular-nums">
                      {formatNumber(l.unitPrice)}
                    </TD>
                    <TD align="right" className="font-semibold text-ink tabular-nums">
                      {formatNumber(l.qty * l.unitPrice)}
                    </TD>
                  </TR>
                ))}
              </tbody>
            </Table>
            <div className="flex items-center justify-between rounded-control bg-subtle px-4 py-3">
              <span className="text-[13px] font-semibold text-ink-2">Total commitment</span>
              <span className="text-base font-bold text-ink tabular-nums">{formatLKR(total)}</span>
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <ApprovalChainCard />
          <FinanceSideCard />
          <OnReceiptCard />
        </div>
      </div>
    </ProcurementDetailProvider>
  );
}
