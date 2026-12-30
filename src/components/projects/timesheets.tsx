"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { Calendar, Check, Clock, Receipt, Send, TriangleAlert } from "lucide-react";
import { StatusBadge } from "@/components/domain/status";
import { Button } from "@/components/ui/button";
import { CardHeader } from "@/components/ui/card";
import { Segmented } from "@/components/ui/interactive";
import { Avatar, KpiCard } from "@/components/ui/misc";
import { TD, TH, THead, Table } from "@/components/ui/table";
import {
  MAX_HOURS_PER_DAY,
  monthWeeks,
  monthlyTimesheets,
  timesheetKpis,
  weekDays,
  weeklyTimesheets,
  type TimesheetStatus,
} from "@/lib/mock/projects";
import { cn } from "@/lib/utils";

type Mode = "Week" | "Month";
type CellError = { name: string; day: string; message: string };

type Ctx = {
  mode: Mode;
  setMode: (m: Mode) => void;
  hours: Record<string, string[]>;
  setCell: (name: string, day: number, value: string) => void;
  statuses: Record<string, TimesheetStatus>;
  errors: CellError[];
  approveAll: () => void;
  sent: boolean;
  sendToFinance: () => void;
};

const TimesheetContext = createContext<Ctx | null>(null);

function useTimesheets() {
  const ctx = useContext(TimesheetContext);
  if (!ctx) throw new Error("useTimesheets must be used inside <TimesheetProvider>");
  return ctx;
}

function parseCell(value: string): number | null {
  if (value.trim() === "") return null;
  return Number(value);
}

function cellError(value: string): string | null {
  const n = parseCell(value);
  if (n === null) return null;
  if (Number.isNaN(n) || n < 0) return "Enter a positive number of hours";
  if (n > MAX_HOURS_PER_DAY) return `Max ${MAX_HOURS_PER_DAY} h per day`;
  return null;
}

export function TimesheetProvider({ children }: { children: React.ReactNode }) {
  const [mode, setMode] = useState<Mode>("Week");
  const [hours, setHours] = useState<Record<string, string[]>>(() =>
    Object.fromEntries(weeklyTimesheets.map((r): [string, string[]] => [r.name, r.hours.map((h) => (h === null ? "" : String(h)))])),
  );
  const [statuses, setStatuses] = useState<Record<string, TimesheetStatus>>(() =>
    Object.fromEntries(weeklyTimesheets.map((r): [string, TimesheetStatus] => [r.name, r.status])),
  );
  const [sent, setSent] = useState(false);

  const errors = useMemo(() => {
    const list: CellError[] = [];
    for (const [name, days] of Object.entries(hours)) {
      days.forEach((v, i) => {
        const message = cellError(v);
        if (message) list.push({ name, day: weekDays[i] ?? "", message });
      });
    }
    return list;
  }, [hours]);

  return (
    <TimesheetContext.Provider
      value={{
        mode,
        setMode,
        hours,
        setCell: (name, day, value) => {
          setHours((prev) => ({ ...prev, [name]: (prev[name] ?? []).map((v, i) => (i === day ? value : v)) }));
          setSent(false);
        },
        statuses,
        errors,
        approveAll: () =>
          setStatuses((prev) =>
            Object.fromEntries(Object.entries(prev).map(([k, s]): [string, TimesheetStatus] => [k, s === "Submitted" ? "Approved" : s])),
          ),
        sent,
        sendToFinance: () => setSent(true),
      }}
    >
      {children}
    </TimesheetContext.Provider>
  );
}

export function TimesheetActions() {
  const { mode, setMode, statuses, errors, approveAll, sent, sendToFinance } = useTimesheets();
  const hasSubmitted = Object.values(statuses).includes("Submitted");
  const blocked = errors.length > 0;
  return (
    <>
      <Segmented value={mode} onChange={(v) => setMode(v as Mode)} items={[{ label: "Week" }, { label: "Month" }]} />
      <Button icon={Calendar}>{mode === "Week" ? "Week 42" : "October 2026"}</Button>
      <Button icon={Check} onClick={approveAll} disabled={!hasSubmitted || blocked}>
        Approve all
      </Button>
      <Button variant="primary" icon={sent ? Check : Send} onClick={sendToFinance} disabled={sent || blocked}>
        {sent ? "Sent to Finance" : "Send to Finance"}
      </Button>
    </>
  );
}

export function TimesheetKpis() {
  const { mode, statuses } = useTimesheets();
  const k = mode === "Week" ? timesheetKpis.week : timesheetKpis.month;
  const pending = Object.values(statuses).filter((s) => s !== "Approved").length;
  return (
    <div className="grid grid-cols-4 gap-4">
      <KpiCard label={k.hours.label} value={k.hours.value} icon={Clock} delta={k.hours.delta} note={k.hours.note} />
      <KpiCard label="Billable" value={k.billable.value} icon={Check} delta={k.billable.delta} note={k.billable.note} />
      <KpiCard label="Pending Approval" value={pending} icon={TriangleAlert} delta="timesheets" deltaTone="orange" note={k.pendingNote} />
      <KpiCard
        label="Unbilled Value"
        value={timesheetKpis.unbilled.value}
        icon={Receipt}
        delta={timesheetKpis.unbilled.delta}
        deltaTone="info"
        note={timesheetKpis.unbilled.note}
        href="/finance/invoices"
      />
    </div>
  );
}

function MemberCell({ name, project }: { name: string; project: string }) {
  return (
    <div className="flex items-center gap-2.5">
      <Avatar name={name} size={30} />
      <div className="flex flex-col gap-0.5">
        <span className="text-[13px] font-semibold text-ink">{name}</span>
        <span className="text-xs font-normal text-muted">{project}</span>
      </div>
    </div>
  );
}

function WeekTable() {
  const { hours, setCell, statuses, errors } = useTimesheets();
  return (
    <>
      <Table>
        <THead>
          <TH className="w-[240px]">Team member</TH>
          {weekDays.map((d) => (
            <TH key={d} align="center" className="px-1">
              {d}
            </TH>
          ))}
          <TH align="right">Total</TH>
          <TH>Status</TH>
        </THead>
        <tbody>
          {weeklyTimesheets.map((row) => {
            const status = statuses[row.name] ?? row.status;
            const locked = status === "Approved";
            const days = hours[row.name] ?? [];
            const total = days.reduce((sum, v) => {
              const n = parseCell(v);
              return n === null || Number.isNaN(n) || n < 0 ? sum : sum + n;
            }, 0);
            return (
              <tr key={row.name} className="border-b border-line last:border-b-0">
                <TD className="py-[11px]">
                  <MemberCell name={row.name} project={row.project} />
                </TD>
                {days.map((v, i) => {
                  const err = cellError(v);
                  return (
                    <TD key={i} align="center" className="px-1">
                      {locked ? (
                        <span
                          className={cn(
                            "inline-flex h-[25px] w-8 items-center justify-center rounded-[6px] text-[13px] font-semibold tabular-nums",
                            v ? "bg-primary-softer text-primary" : "bg-subtle text-muted",
                          )}
                        >
                          {v || "-"}
                        </span>
                      ) : (
                        <input
                          aria-label={`${row.name} ${weekDays[i]} hours`}
                          aria-invalid={!!err}
                          title={err ?? undefined}
                          inputMode="decimal"
                          value={v}
                          placeholder="-"
                          onChange={(e) => setCell(row.name, i, e.target.value)}
                          className={cn(
                            "h-[25px] w-8 rounded-[6px] border text-center text-[13px] font-semibold text-ink tabular-nums outline-none placeholder:text-muted focus:border-primary focus:ring-2 focus:ring-primary/15",
                            err ? "border-danger bg-danger-soft text-danger" : "border-line bg-surface",
                          )}
                        />
                      )}
                    </TD>
                  );
                })}
                <TD align="right" className="font-bold text-ink tabular-nums">
                  {total} h
                </TD>
                <TD>
                  <StatusBadge status={status} />
                </TD>
              </tr>
            );
          })}
        </tbody>
      </Table>
      {errors.length > 0 ? (
        <div className="flex items-start gap-2 rounded-control border border-danger/30 bg-danger-soft px-3.5 py-2.5 text-xs font-medium text-danger">
          <TriangleAlert className="mt-px size-4 shrink-0" strokeWidth={1.9} />
          <div className="flex flex-col gap-0.5">
            {errors.map((e) => (
              <span key={`${e.name}-${e.day}`}>
                {e.name} - {e.day}: {e.message}
              </span>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-xs text-muted">
          Approved timesheets are locked and post labour cost to the project budget. A day can&apos;t exceed {MAX_HOURS_PER_DAY} h.
        </p>
      )}
    </>
  );
}

function MonthTable() {
  const { statuses } = useTimesheets();
  return (
    <Table>
      <THead>
        <TH className="w-[240px]">Team member</TH>
        {monthWeeks.map((w) => (
          <TH key={w} align="center" className="px-1.5">
            {w}
          </TH>
        ))}
        <TH align="right">Month</TH>
        <TH>Status</TH>
      </THead>
      <tbody>
        {monthlyTimesheets.map((row) => {
          const status = statuses[row.name] ?? row.status;
          const total = row.weeks.reduce((s, w) => s + w.hours, 0);
          return (
            <tr key={row.name} className="border-b border-line last:border-b-0">
              <TD className="py-[11px]">
                <MemberCell name={row.name} project={row.project} />
              </TD>
              {row.weeks.map((w, i) => {
                const pending = w.pending && status !== "Approved";
                return (
                  <TD key={i} align="center" className="px-1.5">
                    <span
                      className={cn(
                        "inline-flex h-[25px] min-w-[38px] items-center justify-center rounded-[6px] px-1.5 text-xs font-semibold tabular-nums",
                        pending ? "bg-warning-soft text-warning" : "bg-primary-softer text-primary",
                      )}
                    >
                      {w.hours} h
                    </span>
                  </TD>
                );
              })}
              <TD align="right" className="font-bold text-ink tabular-nums">
                {total} h
              </TD>
              <TD>
                <StatusBadge status={status} />
              </TD>
            </tr>
          );
        })}
      </tbody>
    </Table>
  );
}

export function TimesheetTable() {
  const { mode } = useTimesheets();
  return (
    <div className="card flex flex-col gap-3.5 p-5">
      <CardHeader
        title={mode === "Week" ? "Team timesheets" : "Monthly timesheet totals"}
        subtitle={mode === "Week" ? "All projects, week 42" : "All projects, October 2026 (weeks 40 - 44)"}
        action="Projects"
        actionHref="/projects"
      />
      {mode === "Week" ? <WeekTable /> : <MonthTable />}
    </div>
  );
}
