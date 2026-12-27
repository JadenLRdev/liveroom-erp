import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, FileText, Info, Sparkles } from "lucide-react";
import { RegenerateButton, ReportSectionToggles } from "@/components/admin/ai-report";
import { Sparkline } from "@/components/admin/sparkline";
import { Toaster } from "@/components/admin/toast";
import { ToastButton } from "@/components/admin/toast-button";
import { Badge, Delta, ModuleTag } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { Avatar, IconTile, PageHeader } from "@/components/ui/misc";
import { chartColors } from "@/components/charts";
import { aiExecutiveSummary, aiRecipients, aiReportHistory, aiRisks, aiTrends, severityTone } from "@/lib/mock/admin";

export const metadata: Metadata = { title: "AI Monthly Report" };

export default function AiReportPage() {
  return (
    <>
      <PageHeader
        breadcrumb="Admin & Analytics / AI Monthly Report"
        title="AI Monthly Report - September 2026"
        actions={
          <>
            <RegenerateButton />
            <ToastButton variant="primary" icon="download" message="Downloading AI Monthly Report - September 2026 (PDF, 14 pages)">
              Download PDF
            </ToastButton>
          </>
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader
              icon={<IconTile icon={Sparkles} size={34} tone="orange" />}
              title="Executive Summary"
              subtitle="Reviewed by Imalka Methmina on 01 Oct 2026"
              action={<Badge tone="orange">AI generated</Badge>}
            />
            <p className="text-sm leading-[23px] text-ink-2">{aiExecutiveSummary}</p>
            <p className="flex items-center gap-1.5 text-[11px] text-muted">
              <Info className="size-3.5" />
              Written from aggregated KPIs of Modules 1-4 only - no personal or client data is sent to the model. A rule-based summary is used if
              validation fails.
            </p>
          </Card>

          <Card>
            <CardHeader
              title="Trend Analysis"
              subtitle="Six-month trend of each module's headline metric"
              action={<span className="text-[13px] font-medium text-muted">Apr - Sep 2026</span>}
            />
            <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
              {aiTrends.map((t) => (
                <Link
                  key={t.label}
                  href={t.href}
                  className="flex flex-col gap-1.5 rounded-control border border-line p-3.5 transition-colors hover:bg-subtle"
                >
                  <span className="text-xs font-medium text-muted">{t.label}</span>
                  <span className="flex items-center gap-2">
                    <span className="text-[17px] font-bold text-ink">{t.value}</span>
                    <Delta tone={t.tone}>{t.delta}</Delta>
                  </span>
                  <Sparkline values={t.values} color={t.tone === "warning" ? chartColors.orange : chartColors.dark} />
                </Link>
              ))}
            </div>
          </Card>

          <Card className="gap-2">
            <CardHeader title="Risks & Alerts" action={<Badge tone="danger">{aiRisks.length} open</Badge>} />
            <div className="flex flex-col gap-2">
              {aiRisks.map((r) => (
                <Link
                  key={r.text}
                  href={r.href}
                  className="flex h-[43px] items-center justify-between gap-3 rounded-control border border-line px-3 transition-colors hover:bg-subtle"
                >
                  <span className="flex min-w-0 items-center gap-3">
                    <Badge tone={severityTone[r.severity]}>{r.severity}</Badge>
                    <span className="truncate text-[13px] font-medium text-ink">{r.text}</span>
                  </span>
                  <ModuleTag>{r.module}</ModuleTag>
                </Link>
              ))}
            </div>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card className="gap-2">
            <CardHeader title="Report history" />
            <div className="flex flex-col">
              {aiReportHistory.map((h) => (
                <div key={h.month} className="flex items-center justify-between rounded-control px-3 py-2.5 hover:bg-subtle">
                  <div className="flex items-center gap-2.5">
                    <IconTile icon={FileText} size={30} />
                    <div className="flex flex-col gap-0.5">
                      <span className="text-[13px] font-semibold text-ink">{h.month}</span>
                      <span className="text-xs text-muted">PDF | {h.pages} pages</span>
                    </div>
                  </div>
                  <ToastButton variant="ghost" size="icon" className="size-8" icon="download" message={`Downloading AI Monthly Report - ${h.month}`} />
                </div>
              ))}
            </div>
          </Card>

          <Card className="gap-3">
            <CardHeader title="Delivery settings" />
            <div className="flex items-center gap-2.5 rounded-control border border-line bg-subtle px-3 py-2.5">
              <Calendar className="size-4 text-primary" strokeWidth={1.9} />
              <div className="flex flex-col gap-0.5">
                <span className="text-[13px] font-semibold text-ink">Monthly, 1st day at 06:00</span>
                <span className="text-xs text-muted">Next run 01 Nov 2026</span>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {aiRecipients.map((name) => (
                <span key={name} title={name}>
                  <Avatar name={name} size={28} />
                </span>
              ))}
              <span className="ml-0.5 text-xs font-semibold text-muted">+1</span>
            </div>
            <ReportSectionToggles />
          </Card>
        </div>
      </div>

      <Toaster />
    </>
  );
}
