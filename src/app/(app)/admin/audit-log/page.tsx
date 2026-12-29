import type { Metadata } from "next";
import { Download, FileText, Settings, Shield, Zap } from "lucide-react";
import { AuditLogPanel, ExportCsvButton } from "@/components/admin/audit-log";
import { Toaster } from "@/components/admin/toast";
import { Button } from "@/components/ui/button";
import { KpiCard, PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Audit Log" };

export default function AuditLogPage() {
  return (
    <>
      <PageHeader
        breadcrumb="Admin & Analytics / Audit Log"
        title="Audit Log"
        actions={
          <>
            <ExportCsvButton />
            <Button variant="primary" icon={Settings} href="/admin/settings#audit-retention">
              Retention policy
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <KpiCard label="Events Today" value="1,284" icon={FileText} delta="+8%" note="vs yesterday" />
        <KpiCard label="Automated Actions" value="312" icon={Zap} delta="24%" deltaTone="info" note="by workflows" href="/admin/integrations" />
        <KpiCard label="Security Events" value="7" icon={Shield} delta="1 lockout" deltaTone="danger" note="needs review" href="/admin/users" />
        <KpiCard label="Data Exports" value="4" icon={Download} delta="PDF / Excel" deltaTone="neutral" note="today" />
      </div>

      <AuditLogPanel />
      <Toaster />
    </>
  );
}
