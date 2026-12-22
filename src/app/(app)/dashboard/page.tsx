import type { Metadata } from "next";
import { Box, Download, FileText, FolderKanban, Sparkles, Target, Wallet } from "lucide-react";
import { DonutChart, TrendChart, chartColors } from "@/components/charts";
import { ProgressCell, StatusBadge } from "@/components/domain/status";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { LinkRow } from "@/components/ui/interactive";
import { Flow, KpiCard, LegendDot, PageHeader } from "@/components/ui/misc";
import { TD, TH, THead, Table } from "@/components/ui/table";
import { crossModuleActivity, pipelineByStage, projectHealth, revenueVsExpenses } from "@/lib/mock/dashboard";

export const metadata: Metadata = { title: "Dashboard" };

export default function DashboardPage() {
  return (
    <>
      <PageHeader
        breadcrumb="Workspace / Dashboard"
        title="Good morning, Imalka"
        actions={
          <>
            <Button icon={Download}>Export</Button>
            <Button variant="primary" icon={Sparkles} href="/admin/ai-report">
              AI Monthly Report
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-5 gap-4">
        <KpiCard label="Revenue (MTD)" value="LKR 48.2M" icon={Wallet} delta="+12.4%" note="Finance" href="/finance" />
        <KpiCard label="Sales Pipeline" value="LKR 92.5M" icon={Target} delta="+18.0%" note="34 deals" href="/crm/pipeline" />
        <KpiCard label="Active Projects" value="27" icon={FolderKanban} delta="4 at risk" deltaTone="warning" note="of 31" href="/projects" />
        <KpiCard label="Asset Utilization" value="86%" icon={Box} delta="+3 pts" note="1,248 assets" href="/inventory" />
        <KpiCard label="Overdue Invoices" value="LKR 4.9M" icon={FileText} delta="11" deltaTone="danger" note="need follow-up" href="/finance/invoices" />
      </div>

      <div className="grid grid-cols-[1fr_360px] gap-5">
        <Card>
          <CardHeader
            title="Revenue vs Expenses"
            subtitle="Last 12 months, LKR millions"
            action={
              <div className="flex items-center gap-4 text-xs font-medium text-ink-2">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-ink" /> Revenue
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-muted" /> Expenses
                </span>
              </div>
            }
          />
          <TrendChart
            data={revenueVsExpenses}
            xKey="month"
            height={200}
            series={[
              { key: "revenue", label: "Revenue", color: chartColors.dark },
              { key: "expenses", label: "Expenses", color: chartColors.grey, dashed: true, area: false },
            ]}
          />
        </Card>

        <Card className="gap-3">
          <CardHeader title="Cross-module Activity" subtitle="Automations between modules today" action="Hub" actionHref="/admin/integrations" />
          <div className="flex flex-col">
            {crossModuleActivity.map((a) => (
              <div key={a.text} className="flex flex-col gap-1.5 border-b border-line py-2.5 last:border-b-0">
                <div className="flex items-center justify-between">
                  <Flow from={a.from} to={a.to} />
                  <span className="text-[11px] text-muted">{a.time}</span>
                </div>
                <span className="text-[13px] font-semibold text-ink">{a.text}</span>
              </div>
            ))}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-[1fr_360px] gap-5">
        <Card>
          <CardHeader title="Project Health" subtitle="Budget burn vs delivery progress" action="All projects" actionHref="/projects" />
          <Table>
            <THead>
              <TH>Project</TH>
              <TH>Client</TH>
              <TH>Progress</TH>
              <TH>Budget</TH>
              <TH>Status</TH>
            </THead>
            <tbody>
              {projectHealth.map((p) => (
                <LinkRow key={p.id} href={`/projects/${p.id}`}>
                  <TD className="font-semibold text-ink">{p.project}</TD>
                  <TD>{p.client}</TD>
                  <TD>
                    <ProgressCell value={p.progress} status={p.status} />
                  </TD>
                  <TD className="tabular-nums">{p.budget}%</TD>
                  <TD>
                    <StatusBadge status={p.status} />
                  </TD>
                </LinkRow>
              ))}
            </tbody>
          </Table>
        </Card>

        <Card>
          <CardHeader title="Pipeline by Stage" subtitle="Open deal value (CRM)" action="Open" actionHref="/crm/pipeline" />
          <div className="flex items-center gap-5">
            <DonutChart
              data={pipelineByStage}
              size={140}
              thickness={26}
              center={
                <>
                  <span className="text-lg font-extrabold text-ink">92.5M</span>
                  <span className="text-[11px] text-muted">LKR open</span>
                </>
              }
            />
            <div className="flex flex-1 flex-col gap-2.5">
              {pipelineByStage.map((s) => (
                <LegendDot key={s.name} color={s.color} label={s.name} value={`${s.value}M`} />
              ))}
            </div>
          </div>
        </Card>
      </div>
    </>
  );
}
