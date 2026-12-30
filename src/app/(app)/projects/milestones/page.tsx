import type { Metadata } from "next";
import { SquareKanban } from "lucide-react";
import { AddMilestoneButton, MilestoneBillingTable, MilestonesProvider } from "@/components/projects/milestones";
import { ProjectTabs } from "@/components/projects/project-tabs";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { LegendDot, PageHeader } from "@/components/ui/misc";
import { timelineMonthDays, timelineMonths, timelinePhases, timelineRange, timelineToday, type GanttState } from "@/lib/mock/projects";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Milestones" };

const stateColor: Record<GanttState, string> = {
  Completed: "#00479a",
  "In progress": "#f68e3f",
  Upcoming: "#c9d0db",
};

const pct = (day: number) => `${(day / timelineRange.days) * 100}%`;
const monthColumns = timelineMonthDays.map((d) => `${d}fr`).join(" ");

function Timeline() {
  return (
    <div className="overflow-hidden rounded-control border border-line">
      <div className="grid h-9 grid-cols-[260px_1fr] bg-subtle text-xs font-semibold text-muted">
        <span className="flex items-center px-3.5">Phase</span>
        <div className="grid" style={{ gridTemplateColumns: monthColumns }}>
          {timelineMonths.map((m) => (
            <span key={m} className="flex items-center border-l border-line px-2.5">
              {m}
            </span>
          ))}
        </div>
      </div>

      <div className="relative">
        <div className="pointer-events-none absolute inset-y-0 right-0 left-[260px]">
          <div className="grid h-full" style={{ gridTemplateColumns: monthColumns }}>
            {timelineMonths.map((m) => (
              <span key={m} className="border-l border-line" />
            ))}
          </div>
          <div className="absolute inset-y-0 z-10 w-0.5 bg-danger" style={{ left: pct(timelineToday) }}>
            <span className="absolute top-1 left-1.5 rounded-[5px] bg-danger px-1.5 py-px text-[10px] font-semibold text-white">Today</span>
          </div>
        </div>

        {timelinePhases.map((p, i) => (
          <div key={p.name} className={cn("grid h-11 grid-cols-[260px_1fr] border-t border-line", i % 2 === 1 && "bg-subtle")}>
            <div className="flex flex-col justify-center px-3.5">
              <span className="text-[13px] leading-4 font-semibold text-ink">{p.name}</span>
              <span className="text-[11px] text-muted">{p.range}</span>
            </div>
            <div className="relative">
              <div
                className="absolute top-1/2 h-5 -translate-y-1/2 overflow-hidden rounded-full"
                style={{
                  left: pct(p.from),
                  width: pct(p.to - p.from),
                  background: p.state === "In progress" ? "#fbc59c" : stateColor[p.state],
                }}
              >
                {p.progress !== undefined && (
                  <div className="h-full rounded-full" style={{ width: `${p.progress}%`, background: stateColor["In progress"] }} />
                )}
              </div>
              {p.label && (
                <span
                  className="absolute top-1/2 ml-2 -translate-y-1/2 text-[11px] font-semibold whitespace-nowrap text-ink-2"
                  style={{ left: pct(p.to) }}
                >
                  {p.label}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function MilestonesPage() {
  return (
    <MilestonesProvider>
      <PageHeader
        breadcrumb="Projects & Resources / PRJ-031 / Milestones"
        title="Milestones & Timeline"
        actions={
          <>
            <Button icon={SquareKanban} href="/projects/prj-031">
              Open workspace
            </Button>
            <AddMilestoneButton />
          </>
        }
      />

      <ProjectTabs active="Milestones" />

      <Card>
        <CardHeader
          title="Timeline"
          subtitle="July - December 2026"
          action={
            <div className="flex items-center gap-3.5">
              {(Object.keys(stateColor) as GanttState[]).map((s) => (
                <LegendDot key={s} color={stateColor[s]} label={s} />
              ))}
            </div>
          }
        />
        <Timeline />
      </Card>

      <MilestoneBillingTable />
    </MilestonesProvider>
  );
}
