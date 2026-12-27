import { LicenseRegister } from "@/components/inventory/license-register";
import { PageHeader } from "@/components/ui/misc";

export const metadata = { title: "Software licenses" };

export default function LicensesPage() {
  return (
    <>
      <PageHeader title="Software licenses" breadcrumb="Inventory / Software licenses"
        backHref="/inventory" subtitle="Sample subscriptions · Renewal dates follow the demo schedule." />
      <LicenseRegister />
    </>
  );
}
