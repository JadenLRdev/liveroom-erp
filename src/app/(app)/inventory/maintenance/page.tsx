import { MaintenanceRegister } from "@/components/inventory/maintenance-register";
import { PageHeader } from "@/components/ui/misc";

export const metadata = { title: "Maintenance" };

export default function MaintenancePage() {
  return <>
    <PageHeader title="Maintenance" breadcrumb="Inventory / Maintenance" backHref="/inventory"
      subtitle="Schedule work, track repairs and record service costs in this browser." />
    <MaintenanceRegister />
  </>;
}
