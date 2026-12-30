import type { Metadata } from "next";
import Link from "next/link";
import { Calendar, Clock, Laptop, SquareKanban, TriangleAlert, Users } from "lucide-react";
import { AllocationHeatmap, AssignResourceButton, ResourcesProvider } from "@/components/projects/resources";
import { Badge, ModuleTag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Avatar, KpiCard, PageHeader } from "@/components/ui/misc";
import { equipmentAssigned, openRequests } from "@/lib/mock/projects";

export const metadata: Metadata = { title: "Resource Allocation" };

export default function ResourcesPage() {
  return (
    <ResourcesProvider>
      <PageHeader
        breadcrumb="Projects & Resources / Resource Allocation"
        title="Resource Allocation"
        actions={
          <>
            <Button icon={Calendar}>Next 8 weeks</Button>
            <AssignResourceButton />
          </>
        }
      />

      <div className="grid grid-cols-4 gap-4">
        <KpiCard label="Team Capacity" value="2,560 h" icon={Users} delta="32 people" deltaTone="info" note="next 8 weeks" />
        <KpiCard label="Allocated" value="82%" icon={SquareKanban} delta="+6 pts" note="vs last month" />
        <KpiCard label="Over-allocated" value="3" icon={TriangleAlert} delta="people" deltaTone="danger" note="above 100%" />
        <KpiCard label="On Bench" value="4" icon={Clock} delta="people" deltaTone="neutral" note="available now" />
      </div>

      <div className="grid grid-cols-[1fr_320px] items-start gap-5">
        <AllocationHeatmap />

        <div className="flex flex-col gap-4">
          <Card className="gap-2">
            <CardHeader
              title={
                <span className="flex items-center gap-2.5">
                  <ModuleTag>Inventory</ModuleTag>
                  Equipment assigned
                </span>
              }
              action="Assets"
              actionHref="/inventory/assets"
            />
            <div className="flex flex-col">
              {equipmentAssigned.map((e) => (
                <div key={e.tag} className="flex items-center justify-between gap-3 border-b border-line py-2.5 last:border-b-0">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <Avatar name={e.name} size={28} />
                    <div className="flex min-w-0 flex-col gap-0.5">
                      <span className="truncate text-[13px] font-semibold text-ink">{e.name}</span>
                      <span className="text-xs text-muted">{e.device}</span>
                    </div>
                  </div>
                  <Link
                    href={`/inventory/assets/${e.tag.toLowerCase()}`}
                    className="inline-flex h-5 shrink-0 items-center gap-1 rounded-[6px] border border-line bg-primary-softer pr-2 pl-1.5 text-[11px] font-semibold text-primary hover:underline"
                  >
                    <Laptop className="size-3" strokeWidth={2} />
                    {e.tag}
                  </Link>
                </div>
              ))}
            </div>
          </Card>

          <Card className="gap-2.5">
            <CardHeader title="Open requests" />
            {openRequests.map((r) => (
              <div key={r.title} className="flex flex-col gap-1.5 rounded-control border border-line bg-subtle p-3">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[13px] font-semibold text-ink">{r.title}</span>
                  <Badge tone={r.tone}>{r.status}</Badge>
                </div>
                <span className="text-xs text-muted">{r.meta}</span>
              </div>
            ))}
          </Card>
        </div>
      </div>
    </ResourcesProvider>
  );
}
