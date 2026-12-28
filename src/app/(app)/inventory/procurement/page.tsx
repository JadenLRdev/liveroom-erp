import { Procurement } from "@/components/inventory/procurement";
import { PageHeader } from "@/components/ui/misc";

export const metadata = { title: "Procurement" };

export default function ProcurementPage() {
  return (
    <>
      <PageHeader title="Procurement" breadcrumb="Inventory / Procurement" backHref="/inventory"
        subtitle="Browser demo · Approvals and orders stay in this browser. No orders are sent." />
      <Procurement />
    </>
  );
}
