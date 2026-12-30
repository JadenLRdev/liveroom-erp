"use client";

import { createContext, useContext, useState } from "react";
import { Plus, TriangleAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { CardHeader } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { Dialog } from "@/components/ui/interactive";
import { Avatar, LegendDot } from "@/components/ui/misc";
import { MAX_ALLOCATION, allocationProjects, allocationRows, allocationWeeks, type AllocationRow } from "@/lib/mock/projects";
import { cn } from "@/lib/utils";

type Ctx = {
  rows: AllocationRow[];
  setRows: React.Dispatch<React.SetStateAction<AllocationRow[]>>;
  open: boolean;
  setOpen: (v: boolean) => void;
};

const ResourcesContext = createContext<Ctx | null>(null);

function useResources() {
  const ctx = useContext(ResourcesContext);
  if (!ctx) throw new Error("useResources must be used inside <ResourcesProvider>");
  return ctx;
}

export function ResourcesProvider({ children }: { children: React.ReactNode }) {
  const [rows, setRows] = useState<AllocationRow[]>(allocationRows);
  const [open, setOpen] = useState(false);
  return (
    <ResourcesContext.Provider value={{ rows, setRows, open, setOpen }}>
      {children}
      {open && <AssignResourceDialog />}
    </ResourcesContext.Provider>
  );
}

export function AssignResourceButton() {
  const { setOpen } = useResources();
  return (
    <Button variant="primary" icon={Plus} onClick={() => setOpen(true)}>
      Assign Resource
    </Button>
  );
}

const legend = [
  { label: "Under 70%", color: "#dce6f3" },
  { label: "70 - 100%", color: "#00479a" },
  { label: "Over 100%", color: "#c0392b" },
];

function cellClass(pct: number) {
  if (pct > MAX_ALLOCATION) return "bg-danger text-white";
  if (pct >= 70) return "bg-primary text-white";
  return "bg-primary-soft text-primary";
}

export function AllocationHeatmap() {
  const { rows } = useResources();
  return (
    <div className="card flex flex-col gap-3 p-5">
      <CardHeader
        title="Allocation heatmap"
        subtitle="Share of weekly capacity"
        action={
          <div className="flex items-center gap-3.5">
            {legend.map((l) => (
              <LegendDot key={l.label} color={l.color} label={l.label} />
            ))}
          </div>
        }
      />
      <div className="flex flex-col gap-2.5">
        <div className="grid grid-cols-[200px_repeat(8,1fr)] gap-1.5 text-xs font-semibold text-muted">
          <span>Team member</span>
          {allocationWeeks.map((w) => (
            <span key={w} className="text-center">
              {w}
            </span>
          ))}
        </div>
        {rows.map((r) => (
          <div key={r.name} className="grid grid-cols-[200px_repeat(8,1fr)] items-center gap-1.5">
            <div className="flex items-center gap-2.5">
              <Avatar name={r.name} size={30} />
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="truncate text-[13px] font-semibold text-ink">{r.name}</span>
                <span className="text-xs text-muted">{r.role}</span>
              </div>
            </div>
            {r.weeks.map((pct, i) => (
              <span
                key={i}
                title={pct > MAX_ALLOCATION ? "Over-allocated: allocation must not exceed 100%" : undefined}
                className={cn("flex h-[33px] items-center justify-center rounded-[8px] text-xs font-semibold tabular-nums", cellClass(pct))}
              >
                {pct}%
              </span>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}

function AssignResourceDialog() {
  const { rows, setRows, setOpen } = useResources();
  const [member, setMember] = useState(rows[0]?.name ?? "");
  const [project, setProject] = useState(allocationProjects[0]!);
  const [role, setRole] = useState("");
  const [allocation, setAllocation] = useState("20");
  const [fromWeek, setFromWeek] = useState(allocationWeeks[0]!);
  const [duration, setDuration] = useState("4");

  const pctValue = Number(allocation);
  const weeksValue = Number(duration);
  const startIndex = allocationWeeks.indexOf(fromWeek);
  const endIndex = Math.min(allocationWeeks.length, startIndex + (Number.isFinite(weeksValue) ? weeksValue : 0));
  const current = rows.find((r) => r.name === member)?.weeks ?? [];
  const range = current.slice(startIndex, endIndex);
  const peak = range.length ? Math.max(...range) : 0;
  const peakWeek = allocationWeeks[startIndex + range.indexOf(peak)] ?? fromWeek;
  const free = Math.max(0, MAX_ALLOCATION - peak);

  const pctInvalid = !Number.isFinite(pctValue) || pctValue < 5 || pctValue > MAX_ALLOCATION;
  const weeksInvalid = !Number.isInteger(weeksValue) || weeksValue < 1;
  const overAllocated = !pctInvalid && peak + pctValue > MAX_ALLOCATION;
  const invalid = pctInvalid || weeksInvalid || overAllocated || !member;

  const close = () => setOpen(false);
  const assign = () => {
    if (invalid) return;
    setRows((prev) =>
      prev.map((r) =>
        r.name === member ? { ...r, weeks: r.weeks.map((w, i) => (i >= startIndex && i < endIndex ? w + pctValue : w)) } : r,
      ),
    );
    close();
  };

  return (
    <Dialog
      open
      onClose={close}
      width={560}
      title="Assign resource"
      subtitle="Allocate a team member to a project for the selected weeks"
      footer={
        <>
          <Button onClick={close}>Cancel</Button>
          <Button variant="primary" icon={Plus} onClick={assign} disabled={invalid}>
            Assign
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <Field label="Team member">
          <Select options={rows.map((r) => r.name)} value={member} onChange={(e) => setMember(e.target.value)} />
        </Field>
        <Field label="Project">
          <Select options={allocationProjects} value={project} onChange={(e) => setProject(e.target.value)} />
        </Field>
        <Field label="Role on project">
          <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. Backend support" />
        </Field>
        <Field label="Allocation (%)" hint={pctInvalid ? <span className="text-danger">Between 5% and 100%</span> : `${free}% free in ${fromWeek}+`}>
          <Input type="number" min={5} max={100} step={5} value={allocation} onChange={(e) => setAllocation(e.target.value)} />
        </Field>
        <Field label="From week">
          <Select options={allocationWeeks} value={fromWeek} onChange={(e) => setFromWeek(e.target.value)} />
        </Field>
        <Field label="Duration (weeks)" hint={weeksInvalid ? <span className="text-danger">Enter whole weeks</span> : undefined}>
          <Input type="number" min={1} max={8} value={duration} onChange={(e) => setDuration(e.target.value)} />
        </Field>
      </div>
      {overAllocated ? (
        <div className="flex items-start gap-2.5 rounded-control bg-danger-soft px-3.5 py-3 text-xs leading-[18px] font-medium text-danger">
          <TriangleAlert className="mt-px size-4 shrink-0" strokeWidth={1.9} />
          <span>
            {member} would reach {peak + pctValue}% in {peakWeek}. Allocation can&apos;t exceed {MAX_ALLOCATION}% - reduce the
            percentage or pick different weeks.
          </span>
        </div>
      ) : (
        <div className="rounded-control bg-primary-softer px-3.5 py-3 text-xs leading-[18px] font-medium text-ink-2">
          {member} will be allocated {Number.isFinite(pctValue) ? pctValue : 0}% to {project.split(" ")[0]} from {fromWeek} for{" "}
          {endIndex - startIndex} week{endIndex - startIndex === 1 ? "" : "s"}.
        </div>
      )}
    </Dialog>
  );
}
