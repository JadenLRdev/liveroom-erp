"use client";

import { Fragment, useState } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import {
  ArrowRight,
  Calendar,
  ChevronDown,
  ChevronRight,
  Clock,
  Download,
  FileText,
  LayoutGrid,
  Receipt,
  Search,
  Shield,
  Sparkles,
  SquareKanban,
  Target,
  Users,
  Zap,
} from "lucide-react";
import { ModuleTag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";
import { Avatar } from "@/components/ui/misc";
import { TD, TH, THead, Table } from "@/components/ui/table";
import { auditDateRanges, auditEntries, auditModules, type AuditEntry, type AuditRecordKind } from "@/lib/mock/admin";
import { cn } from "@/lib/utils";
import { toast } from "./toast";

const recordIcons: Record<AuditRecordKind, LucideIcon> = {
  expense: Receipt,
  invoice: Receipt,
  project: SquareKanban,
  deal: Target,
  user: Users,
  security: Shield,
  po: FileText,
  timesheet: Clock,
  report: Sparkles,
};

const ALL_MODULES = "Module: All";
const ALL_ACTORS = "Actor: All";
const actors = Array.from(new Set(auditEntries.map((e) => e.actor)));

function toCsv(rows: AuditEntry[]) {
  const esc = (v: string) => `"${v.replace(/"/g, '""')}"`;
  const header = ["Event", "Time", "Day", "User", "Action", "Module", "Record", "IP address", "Field", "Old value", "New value"];
  const lines = rows.flatMap((e) =>
    e.changes.map((c) => [e.id, e.time, e.day, e.actor, e.action, e.module, e.record.label, e.ip, c.field, c.old, c.new].map(esc).join(",")),
  );
  return [header.join(","), ...lines].join("\r\n");
}

function download(rows: AuditEntry[]) {
  const blob = new Blob([toCsv(rows)], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "liveroomone-audit-log.csv";
  a.click();
  URL.revokeObjectURL(url);
  toast(`Exported ${rows.length} audit events to CSV`);
}

export function ExportCsvButton() {
  return (
    <Button icon={Download} onClick={() => download(auditEntries)}>
      Export CSV
    </Button>
  );
}

export function AuditLogPanel() {
  const [query, setQuery] = useState("");
  const [module, setModule] = useState(ALL_MODULES);
  const [actor, setActor] = useState(ALL_ACTORS);
  const [range, setRange] = useState("Last 30 days");
  const [expanded, setExpanded] = useState<string | null>(auditEntries[0]!.id);

  const maxDays = auditDateRanges.find((r) => r.label === range)?.maxDays ?? Infinity;
  const q = query.trim().toLowerCase();
  const rows = auditEntries.filter(
    (e) =>
      (module === ALL_MODULES || e.module === module) &&
      (actor === ALL_ACTORS || e.actor === actor) &&
      e.daysAgo <= maxDays &&
      (!q || [e.actor, e.action, e.record.label, e.module, e.ip].some((v) => v.toLowerCase().includes(q))),
  );
  const filtered = q !== "" || module !== ALL_MODULES || actor !== ALL_ACTORS || range !== "Last 30 days";

  return (
    <div className="card flex flex-col gap-3.5 p-[17px]">
      <div className="flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <Input
          icon={Search}
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search actions, users or records"
          className="h-9 w-full text-[13px] md:w-[320px]"
        />
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3 md:flex md:items-center">
          <Select
            icon={LayoutGrid}
            options={[ALL_MODULES, ...auditModules]}
            value={module}
            onChange={(e) => setModule(e.target.value)}
            className="h-[34px] w-full text-[13px] md:w-[150px]"
          />
          <Select
            icon={Users}
            options={[ALL_ACTORS, ...actors]}
            value={actor}
            onChange={(e) => setActor(e.target.value)}
            className="h-[34px] w-full text-[13px] md:w-[170px]"
          />
          <Select
            icon={Calendar}
            options={auditDateRanges.map((r) => r.label)}
            value={range}
            onChange={(e) => setRange(e.target.value)}
            className="h-[34px] w-full text-[13px] md:w-[150px]"
          />
        </div>
      </div>

      <Table className="[container-type:inline-size]">
        <THead>
          <TH className="w-[70px]">Time</TH>
          <TH>User</TH>
          <TH>Action</TH>
          <TH>Module</TH>
          <TH>Record</TH>
          <TH>IP address</TH>
          <TH className="w-10">
            <span className="sr-only">Details</span>
          </TH>
        </THead>
        <tbody>
          {rows.map((e) => {
            const open = expanded === e.id;
            const RecordIcon = recordIcons[e.record.kind];
            return (
              <Fragment key={e.id}>
                <tr
                  onClick={() => setExpanded(open ? null : e.id)}
                  aria-expanded={open}
                  className={cn("cursor-pointer border-b border-line hover:bg-subtle", open && "bg-subtle")}
                >
                  <TD>
                    <div className="flex flex-col gap-0.5">
                      <span className="font-semibold text-ink tabular-nums">{e.time}</span>
                      <span className="text-xs font-normal text-muted">{e.day}</span>
                    </div>
                  </TD>
                  <TD>
                    <span className="flex items-center gap-2">
                      {e.system ? (
                        <span className="inline-flex size-[26px] items-center justify-center rounded-full bg-warning-soft text-ink">
                          <Zap className="size-[13px]" strokeWidth={2} />
                        </span>
                      ) : (
                        <Avatar name={e.actor.split("@")[0]!.replace(/[._]/g, " ")} size={26} />
                      )}
                      <span className="font-semibold text-ink">{e.actor}</span>
                    </span>
                  </TD>
                  <TD className="text-ink">{e.action}</TD>
                  <TD>
                    <ModuleTag>{e.module}</ModuleTag>
                  </TD>
                  <TD>
                    <Link
                      href={e.record.href}
                      onClick={(ev) => ev.stopPropagation()}
                      className="inline-flex h-5 items-center gap-1 rounded-[6px] border border-line bg-surface px-2 text-[11px] font-semibold text-primary hover:bg-primary-softer"
                    >
                      <RecordIcon className="size-3" strokeWidth={2} />
                      {e.record.label}
                    </Link>
                  </TD>
                  <TD className="font-mono text-xs">{e.ip}</TD>
                  <TD>
                    {open ? <ChevronDown className="size-4 text-ink-2" /> : <ChevronRight className="size-4 text-muted" />}
                  </TD>
                </tr>
                {open && (
                  <tr className="border-b border-line bg-subtle">
                    <td colSpan={7} className="p-0">
                      <div className="sticky left-0 w-[100cqw] px-4 pt-1 pb-4">
                      <div className="grid grid-cols-1 gap-4 rounded-control border border-line bg-surface p-4 md:grid-cols-[minmax(0,1fr)_260px]">
                        <div className="flex min-w-0 flex-col gap-2">
                          <span className="text-xs font-semibold text-muted">Changed values</span>
                          {e.changes.map((c) => (
                            <div key={c.field} className="grid grid-cols-1 items-center gap-1 text-[13px] sm:grid-cols-[190px_minmax(0,1fr)] sm:gap-3">
                              <span className="font-mono text-xs text-ink-2">{c.field}</span>
                              <span className="flex flex-wrap items-center gap-2">
                                <span className="rounded-[6px] bg-danger-soft px-2 py-0.5 font-medium text-danger line-through decoration-danger/50">
                                  {c.old}
                                </span>
                                <ArrowRight className="size-3.5 text-muted" />
                                <span className="rounded-[6px] bg-success-soft px-2 py-0.5 font-semibold text-success">{c.new}</span>
                              </span>
                            </div>
                          ))}
                        </div>
                        <dl className="flex flex-col gap-1.5 border-t border-line pt-3 text-xs md:border-t-0 md:border-l md:pt-0 md:pl-4">
                          {[
                            ["Event ID", e.id],
                            ["Recorded", `${e.day}, ${e.time}`],
                            ["IP address", e.ip],
                            ["Client", e.agent],
                          ].map(([k, v]) => (
                            <div key={k} className="flex flex-col gap-0.5">
                              <dt className="text-muted">{k}</dt>
                              <dd className="font-semibold text-ink">{v}</dd>
                            </div>
                          ))}
                        </dl>
                      </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            );
          })}
          {rows.length === 0 && (
            <tr>
              <td colSpan={7} className="px-4 py-10 text-center text-[13px] text-muted">
                No audit events match these filters.
              </td>
            </tr>
          )}
        </tbody>
      </Table>

      <div className="flex items-center justify-between text-xs text-muted">
        <span>
          Showing {rows.length} of {auditEntries.length} events{filtered ? " (filtered)" : ""} | Click a row to see old and new values
        </span>
        {filtered && (
          <button
            type="button"
            onClick={() => {
              setQuery("");
              setModule(ALL_MODULES);
              setActor(ALL_ACTORS);
              setRange("Last 30 days");
            }}
            className="font-semibold text-primary hover:underline"
          >
            Reset filters
          </button>
        )}
      </div>
    </div>
  );
}
