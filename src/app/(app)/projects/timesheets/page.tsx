import type { Metadata } from "next";
import { ArrowRight, Zap } from "lucide-react";
import { TimesheetActions, TimesheetKpis, TimesheetProvider, TimesheetTable } from "@/components/projects/timesheets";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Flow, PageHeader, Progress } from "@/components/ui/misc";
import { billingHandoff, hoursByProject } from "@/lib/mock/projects";
import { formatNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Timesheets" };

export default function TimesheetsPage() {
  const readyToInvoice = billingHandoff.reduce((s, b) => s + b.amount, 0);
  const maxHours = Math.max(...hoursByProject.map((h) => h.hours));

  return (
    <TimesheetProvider>
      <PageHeader breadcrumb="Projects & Resources / Timesheets" title="Timesheets" actions={<TimesheetActions />} />

      <TimesheetKpis />

      <div className="grid grid-cols-[1fr_330px] items-start gap-5">
        <TimesheetTable />

        <div className="flex flex-col gap-4">
          <Card className="gap-3">
            <CardHeader
              title="Billing hand-off"
              icon={
                <span className="inline-flex size-[30px] items-center justify-center rounded-[8px] bg-primary-strong text-ink">
                  <Zap className="size-[15px]" strokeWidth={1.9} />
                </span>
              }
            />
            <Flow from="Projects" to="Finance" />
            <div className="flex flex-col">
              {billingHandoff.map((b) => (
                <div key={b.project} className="flex items-center justify-between gap-3 border-b border-line py-2.5">
                  <div className="flex flex-col gap-0.5">
                    <span className="text-[13px] font-semibold text-ink">{b.project}</span>
                    <span className="text-xs text-muted">{b.calc}</span>
                  </div>
                  <span className="text-[13px] font-bold text-ink tabular-nums">{formatNumber(b.amount)}</span>
                </div>
              ))}
            </div>
            <div className="flex items-center justify-between rounded-control bg-primary-strong px-3.5 py-3 text-ink">
              <span className="text-[13px] font-semibold">Ready to invoice</span>
              <span className="text-[15px] font-bold tabular-nums">LKR {formatNumber(readyToInvoice)}</span>
            </div>
            <Button variant="soft" icon={ArrowRight} href="/finance/invoices" className="w-full">
              Create invoice in Finance
            </Button>
          </Card>

          <Card className="gap-3">
            <CardHeader title="Hours by project" />
            <div className="flex flex-col gap-3">
              {hoursByProject.map((h) => (
                <div key={h.project} className="flex items-center gap-2.5 text-xs">
                  <span className="w-[70px] font-medium text-ink-2">{h.project}</span>
                  <Progress value={(h.hours / maxHours) * 100} className="h-2 flex-1" />
                  <span className="w-10 text-right font-bold text-ink tabular-nums">{h.hours} h</span>
                </div>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </TimesheetProvider>
  );
}
