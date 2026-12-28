import { Procurement } from "@/components/inventory/procurement";
import { PageHeader } from "@/components/ui/misc";

export const metadata = { title: "Procurement" };

export default function ProcurementPage() {
  return (
    <>
      <PageHeader title="Procurement" breadcrumb="Inventory / Procurement" backHref="/inventory"
        subtitle="Sample requests · Open a request to review its costs, approvals and delivery." />
      <Procurement />
    </>
  );
}
