import type { Metadata } from "next";
import {
  BackupsCard,
  CompanyProfileCard,
  ModulesCard,
  NotificationsCard,
  NumberingCard,
  SecurityCard,
  SettingsActions,
  SettingsNav,
  SettingsProvider,
  TaxRatesCard,
  UnsavedBadge,
} from "@/components/admin/settings";
import { Toaster } from "@/components/admin/toast";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Settings" };

export default function SettingsPage() {
  return (
    <SettingsProvider>
      <PageHeader breadcrumb="Admin & Analytics / Settings" title="System Settings" badge={<UnsavedBadge />} actions={<SettingsActions />} />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[230px_minmax(0,1fr)]">
        <SettingsNav />
        <div className="flex min-w-0 flex-col gap-5">
          <CompanyProfileCard />
          <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
            <ModulesCard />
            <SecurityCard />
          </div>
          <div className="grid grid-cols-1 items-start gap-5 md:grid-cols-2">
            <TaxRatesCard />
            <NumberingCard />
          </div>
          <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
            <NotificationsCard />
            <BackupsCard />
          </div>
        </div>
      </div>

      <Toaster />
    </SettingsProvider>
  );
}
