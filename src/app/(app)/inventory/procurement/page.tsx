import type { Metadata } from "next";
import { VendorsButton, ProcurementTotals, NewRequestButton, ProcurementBoard, ProcurementBoardProvider } from "@/components/inventory/procurement-board";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Procurement" };

export default function ProcurementPage() {
  return (
    <ProcurementBoardProvider>
      <PageHeader
        breadcrumb="Inventory & Assets / Procurement"
        title="Procurement"
        actions={
          <>
            <VendorsButton />
            <NewRequestButton />
          </>
        }
      />

      <ProcurementTotals />

      <ProcurementBoard />
    </ProcurementBoardProvider>
  );
}
