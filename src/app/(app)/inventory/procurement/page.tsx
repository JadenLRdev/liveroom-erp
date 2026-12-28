import type { Metadata } from "next";
import { Building2, Clock, FileText, Package, Wallet } from "lucide-react";
import { NewRequestButton, ProcurementBoard, ProcurementBoardProvider } from "@/components/inventory/procurement-board";
import { Button } from "@/components/ui/button";
import { KpiCard, PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Procurement" };

export default function ProcurementPage() {
  return (
    <ProcurementBoardProvider>
      <PageHeader
        breadcrumb="Inventory & Assets / Procurement"
        title="Procurement"
        actions={
          <>
            <Button icon={Building2}>Vendors</Button>
            <NewRequestButton />
          </>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4">
        <KpiCard label="Open Requests" value="18" icon={Package} delta="+5" note="this month" />
        <KpiCard label="Awaiting Finance" value="2" icon={Clock} delta="LKR 5.0M" deltaTone="warning" note="budget check" href="/finance/budgets" />
        <KpiCard label="POs Issued" value="5" icon={FileText} delta="LKR 9.8M" deltaTone="primary" note="this month" />
        <KpiCard label="Spend This Quarter" value="LKR 32.8M" icon={Wallet} delta="+12%" note="posted to Finance" href="/finance/expenses" />
      </div>

      <ProcurementBoard />
    </ProcurementBoardProvider>
  );
}
