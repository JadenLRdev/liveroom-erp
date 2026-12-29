import type { Metadata } from "next";
import Link from "next/link";
import { Plus } from "lucide-react";
import { ScheduleReportButton } from "@/components/admin/schedule-report";
import { Toaster } from "@/components/admin/toast";
import { ToastButton } from "@/components/admin/toast-button";
import { Badge, ModuleTag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { LinkRow } from "@/components/ui/interactive";
import { Avatar, IconTile, PageHeader } from "@/components/ui/misc";
import { TD, TH, THead, Table } from "@/components/ui/table";
import { reportTemplates, scheduledReports } from "@/lib/mock/admin";

export const metadata: Metadata = { title: "Reports & Analytics" };

export default function ReportsPage() {
  return (
    <>
      <PageHeader
        breadcrumb="Admin & Analytics / Reports"
        title="Reports & Analytics"
        actions={
          <>
            <ScheduleReportButton />
            <Button variant="primary" icon={Plus} href="/admin/reports/builder">
              New Report
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {reportTemplates.map((r) => (
          <div key={r.id} className="card relative flex flex-col gap-3 p-[19px] transition-shadow hover:shadow-md">
            <div className="flex items-center justify-between gap-3">
              <IconTile icon={r.icon} size={38} />
              <div className="flex flex-wrap justify-end gap-1">
                {r.modules.map((m) => (
                  <ModuleTag key={m}>{m}</ModuleTag>
                ))}
              </div>
            </div>
            <Link href={r.href} className="text-[15px] font-bold text-ink after:absolute after:inset-0 after:content-['']">
              {r.title}
            </Link>
            <p className="min-h-[34px] text-[13px] leading-[17px] text-ink-2">{r.description}</p>
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-medium text-muted">{r.meta}</span>
              <div className="relative z-10 flex gap-1.5">
                <ToastButton size="sm" className="h-6 rounded-[6px] px-2.5 text-[11px]" message={`Exporting ${r.title} as PDF...`}>
                  PDF
                </ToastButton>
                <ToastButton size="sm" className="h-6 rounded-[6px] px-2.5 text-[11px]" message={`Exporting ${r.title} as Excel...`}>
                  Excel
                </ToastButton>
              </div>
            </div>
          </div>
        ))}
      </div>

      <Card>
        <CardHeader title="Scheduled reports" subtitle="Delivered automatically by email" />
        <Table>
          <THead>
            <TH className="w-[42%]">Report</TH>
            <TH>Frequency</TH>
            <TH>Recipients</TH>
            <TH>Next run</TH>
            <TH>Format</TH>
          </THead>
          <tbody>
            {scheduledReports.map((s) => (
              <LinkRow key={s.report} href={s.href}>
                <TD className="font-semibold text-ink">{s.report}</TD>
                <TD>{s.frequency}</TD>
                <TD>
                  <div className="flex gap-1">
                    {s.recipients.map((name) => (
                      <span key={name} title={name}>
                        <Avatar name={name} size={24} />
                      </span>
                    ))}
                  </div>
                </TD>
                <TD className="tabular-nums">{s.nextRun}</TD>
                <TD>
                  <Badge tone={s.format === "PDF" ? "info" : "success"}>{s.format}</Badge>
                </TD>
              </LinkRow>
            ))}
          </tbody>
        </Table>
      </Card>

      <Toaster />
    </>
  );
}
