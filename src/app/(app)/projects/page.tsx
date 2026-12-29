import type { Metadata } from "next";
import Link from "next/link";
import { Check, Clock, Download, FolderKanban, TriangleAlert } from "lucide-react";
import { DonutChart } from "@/components/charts";
import { NewProjectButton, ProjectsProvider, ProjectsTable } from "@/components/projects/projects-overview";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { KpiCard, LegendDot, PageHeader } from "@/components/ui/misc";
import { portfolioHealth, upcomingMilestones } from "@/lib/mock/projects";

export const metadata: Metadata = { title: "Projects" };

export default async function ProjectsPage({ searchParams }: { searchParams: Promise<{ new?: string }> }) {
  const { new: isNew } = await searchParams;

  return (
    <ProjectsProvider initialOpen={isNew === "1"}>
      <PageHeader
        breadcrumb="Projects & Resources / Overview"
        title="Projects"
        actions={
          <>
            <Button icon={Download}>Export</Button>
            <NewProjectButton />
          </>
        }
      />

      <div className="grid grid-cols-4 gap-4">
        <KpiCard label="Active Projects" value="27" icon={FolderKanban} delta="+3" note="this month" />
        <KpiCard label="On Track" value="23" icon={Check} delta="85%" note="of portfolio" />
        <KpiCard label="At Risk / Delayed" value="4" icon={TriangleAlert} delta="2 + 2" deltaTone="danger" note="needs review" />
        <KpiCard label="Billable Utilization" value="78%" icon={Clock} delta="+4 pts" note="target 80%" href="/projects/resources" />
      </div>

      <div className="grid grid-cols-[1fr_330px] items-start gap-5">
        <ProjectsTable />

        <div className="flex flex-col gap-4">
          <Card className="gap-3">
            <CardHeader title="Portfolio Health" />
            <div className="flex items-center gap-4">
              <DonutChart
                data={portfolioHealth}
                size={104}
                thickness={16}
                center={
                  <>
                    <span className="text-lg leading-[21px] font-extrabold text-ink">27</span>
                    <span className="text-[11px] text-muted">active</span>
                  </>
                }
              />
              <div className="flex flex-1 flex-col gap-2.5">
                {portfolioHealth.map((s) => (
                  <LegendDot key={s.name} color={s.color} label={s.name} value={s.value} />
                ))}
              </div>
            </div>
          </Card>

          <Card className="gap-2.5">
            <CardHeader title="Upcoming Milestones" action="Timeline" actionHref="/projects/milestones" />
            <div className="flex flex-col gap-2.5">
              {upcomingMilestones.map((m) => (
                <Link
                  key={m.title}
                  href="/projects/milestones"
                  className="flex items-center gap-3 rounded-control border border-line bg-subtle p-2.5 transition-colors hover:bg-primary-softer"
                >
                  <span className="flex h-[42px] w-[38px] shrink-0 flex-col items-center justify-center rounded-[8px] border border-line bg-surface">
                    <span className="text-[15px] leading-[19px] font-bold text-ink">{m.day}</span>
                    <span className="text-[10px] font-medium text-muted">{m.month}</span>
                  </span>
                  <span className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-[13px] font-semibold text-ink">{m.title}</span>
                    <span className="text-xs text-muted">
                      {m.project} | {m.billing}
                    </span>
                  </span>
                </Link>
              ))}
            </div>
          </Card>
        </div>
      </div>
    </ProjectsProvider>
  );
}
