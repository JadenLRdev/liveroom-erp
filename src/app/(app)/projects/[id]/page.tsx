import type { Metadata } from "next";
import Link from "next/link";
import { Check, Circle, Clock, Flag, TrendingUp, TriangleAlert, Wallet } from "lucide-react";
import { StatusBadge } from "@/components/domain/status";
import { ProjectTabs } from "@/components/projects/project-tabs";
import { WorkspaceActions, WorkspaceBoard, WorkspaceProvider } from "@/components/projects/workspace";
import { Card, CardHeader } from "@/components/ui/card";
import { Avatar, KpiCard, PageHeader, Progress } from "@/components/ui/misc";
import { getProject, workspaceMilestones, workspaceTeam } from "@/lib/mock/projects";
import { cn, formatLKR, formatNumber } from "@/lib/utils";

export const metadata: Metadata = { title: "Project Workspace" };

export default async function ProjectWorkspacePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = getProject(id);
  const delta = project.progress - project.plannedProgress;
  const spent = (project.budget * project.budgetUsedPct) / 100;

  return (
    <WorkspaceProvider projectLabel={`${project.code} ${project.name}`}>
      <PageHeader
        breadcrumb={`Projects & Resources / ${project.code}`}
        backHref="/projects"
        title={project.name}
        badge={<StatusBadge status={project.health} />}
        subtitle={`${project.client} | PM ${project.pm} | ${project.start} - ${project.end}`}
        actions={<WorkspaceActions deal={project.deal} />}
      />

      <ProjectTabs active="Tasks" projectId={project.id} />

      <div className="grid grid-cols-4 gap-4">
        <KpiCard
          label="Progress"
          value={`${project.progress}%`}
          icon={TrendingUp}
          delta={`${delta >= 0 ? "+" : ""}${delta} pts`}
          deltaTone={delta >= 0 ? "success" : delta < -10 ? "danger" : "warning"}
          note={`vs ${project.plannedProgress}% planned`}
        />
        <KpiCard
          label="Budget Used"
          value={formatLKR(spent, { compact: true })}
          icon={Wallet}
          delta={`${project.budgetUsedPct}%`}
          deltaTone={project.budgetUsedPct > 100 ? "danger" : project.budgetUsedPct > 85 ? "warning" : "info"}
          note={`of ${formatLKR(project.budget, { compact: true })}`}
          href="/finance/budgets"
        />
        <KpiCard
          label="Hours Logged"
          value={`${formatNumber(project.hoursLogged)} h`}
          icon={Clock}
          delta={`+${project.hoursThisWeek} h`}
          note="this week"
          href="/projects/timesheets"
        />
        <KpiCard
          label="Open Tasks"
          value={project.openTasks}
          icon={TriangleAlert}
          delta={`${project.overdueTasks} overdue`}
          deltaTone="danger"
          note={`${project.dueThisWeek} due this week`}
        />
      </div>

      <div className="grid grid-cols-[1fr_330px] items-start gap-5">
        <WorkspaceBoard />

        <div className="flex flex-col gap-4">
          <Card className="gap-3.5">
            <CardHeader title="Milestones" subtitle="Each milestone triggers billing" action="Timeline" actionHref="/projects/milestones" />
            <div className="flex flex-col gap-3">
              {workspaceMilestones.map((m) => (
                <div key={m.title} className="flex items-center gap-3">
                  <span
                    className={cn(
                      "flex size-[22px] shrink-0 items-center justify-center rounded-full",
                      m.state === "done" && "bg-success text-white",
                      m.state === "progress" && "border-2 border-primary bg-primary-softer text-primary",
                      m.state === "upcoming" && "text-line-strong",
                    )}
                  >
                    {m.state === "done" && <Check className="size-3.5" strokeWidth={3} />}
                    {m.state === "progress" && <Flag className="size-3" strokeWidth={2.4} />}
                    {m.state === "upcoming" && <Circle className="size-[22px]" strokeWidth={1.6} />}
                  </span>
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="text-[13px] font-semibold text-ink">{m.title}</span>
                    {m.meta.includes("INV-0418") ? (
                      <span className="text-xs text-muted">
                        30 Sep - Billed{" "}
                        <Link href="/finance/invoices/inv-2026-0418" className="font-semibold text-primary hover:underline">
                          INV-0418
                        </Link>
                      </span>
                    ) : (
                      <span className="text-xs text-muted">{m.meta}</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </Card>

          <Card className="gap-3.5">
            <CardHeader title="Team" subtitle="Capacity this sprint" action="Allocation" actionHref="/projects/resources" />
            <div className="flex flex-col gap-3">
              {workspaceTeam.map((m) => {
                const over = m.allocation > 100;
                return (
                  <div key={m.name} className="flex items-center gap-3">
                    <Avatar name={m.name} size={30} />
                    <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                      <span className="truncate text-[13px] font-semibold text-ink">{m.name}</span>
                      <span className="text-xs text-muted">{m.role}</span>
                    </div>
                    <Progress value={m.allocation} tone={over ? "danger" : "primary"} className="w-[70px]" />
                    <span
                      className={cn("w-10 text-right text-xs font-bold tabular-nums", over ? "text-danger" : "text-ink")}
                      title={over ? "Over-allocated: allocation must not exceed 100%" : undefined}
                    >
                      {m.allocation}%
                    </span>
                  </div>
                );
              })}
            </div>
          </Card>
        </div>
      </div>
    </WorkspaceProvider>
  );
}
