import type { Metadata } from "next";
import { ReportBuilder } from "@/components/admin/report-builder";
import { ScheduleReportButton } from "@/components/admin/schedule-report";
import { Toaster } from "@/components/admin/toast";
import { ToastButton } from "@/components/admin/toast-button";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Report Builder" };

export default function ReportBuilderPage() {
  return (
    <>
      <PageHeader
        breadcrumb="Admin & Analytics / Reports / Builder"
        title="Report Builder"
        actions={
          <>
            <ScheduleReportButton defaultReport="Profit & Loss" />
            <ToastButton variant="primary" icon="plus" message="Report saved to Reports & Analytics">
              Save report
            </ToastButton>
          </>
        }
      />
      <ReportBuilder />
      <Toaster />
    </>
  );
}
