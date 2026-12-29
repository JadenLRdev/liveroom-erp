"use client";

import { createContext, useContext, useMemo, useState } from "react";
import { Building2, Calendar, File, Plus, Shield, Users, X } from "lucide-react";
import { ProgressCell, StatusBadge } from "@/components/domain/status";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { Dialog, LinkRow, Segmented } from "@/components/ui/interactive";
import { Avatar } from "@/components/ui/misc";
import { Cell2, TD, TH, THead, Table } from "@/components/ui/table";
import { newProjectDefaults, projectManagers, projects as seedProjects, teamPeople, type Project } from "@/lib/mock/projects";
import { cn } from "@/lib/utils";
import { DealChip, RecordChip } from "./badges";

type Ctx = {
  open: boolean;
  setOpen: (v: boolean) => void;
  projects: Project[];
  addProject: (p: Project) => void;
};

const ProjectsContext = createContext<Ctx | null>(null);

function useProjects() {
  const ctx = useContext(ProjectsContext);
  if (!ctx) throw new Error("useProjects must be used inside <ProjectsProvider>");
  return ctx;
}

export function ProjectsProvider({ initialOpen = false, children }: { initialOpen?: boolean; children: React.ReactNode }) {
  const [open, setOpenState] = useState(initialOpen);
  const [projects, setProjects] = useState<Project[]>(seedProjects);

  const setOpen = (v: boolean) => {
    setOpenState(v);
    if (!v && window.location.search.includes("new=1")) window.history.replaceState(null, "", "/projects");
  };

  return (
    <ProjectsContext.Provider value={{ open, setOpen, projects, addProject: (p) => setProjects((prev) => [p, ...prev]) }}>
      {children}
      <NewProjectDialog />
    </ProjectsContext.Provider>
  );
}

export function NewProjectButton() {
  const { setOpen } = useProjects();
  return (
    <Button variant="primary" icon={Plus} onClick={() => setOpen(true)}>
      New Project
    </Button>
  );
}

// ---------------------------------------------------------------------------
// Projects table
// ---------------------------------------------------------------------------

type Filter = "Active" | "Completed" | "All";

export function ProjectsTable() {
  const { projects } = useProjects();
  const [filter, setFilter] = useState<Filter>("Active");
  const [query, setQuery] = useState("");

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return projects.filter(
      (p) =>
        (filter === "All" || p.status === filter) &&
        (!q || `${p.name} ${p.code} ${p.client}`.toLowerCase().includes(q)),
    );
  }, [projects, filter, query]);

  return (
    <div className="card flex flex-col gap-3.5 p-[17px]">
      <div className="flex items-center justify-between gap-3">
        <Segmented
          value={filter}
          onChange={(v) => setFilter(v as Filter)}
          items={[{ label: "Active" }, { label: "Completed" }, { label: "All" }]}
        />
        <div className="relative flex h-9 w-[240px] items-center">
          <svg className="pointer-events-none absolute left-3 size-4 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search projects"
            className="h-9 w-full rounded-control border border-line bg-subtle pr-3 pl-9 text-[13px] font-medium text-ink outline-none placeholder:text-muted focus:border-primary focus:bg-surface"
          />
        </div>
      </div>

      <Table>
        <THead>
          <TH>Project</TH>
          <TH>PM</TH>
          <TH>Progress</TH>
          <TH align="right">Budget</TH>
          <TH>Due</TH>
          <TH>Source</TH>
          <TH>Health</TH>
        </THead>
        <tbody>
          {rows.map((p) => (
            <LinkRow key={p.id} href={`/projects/${p.id}`}>
              <TD className="py-[11px]">
                <Cell2 title={p.name} sub={`${p.code} | ${p.client}`} />
              </TD>
              <TD>
                <span title={p.pm}>
                  <Avatar name={p.pm} size={28} />
                </span>
              </TD>
              <TD>
                <ProgressCell value={p.progress} status={p.status === "Completed" ? undefined : p.health} />
              </TD>
              <TD align="right" className="tabular-nums">
                {p.budgetUsedPct}%
              </TD>
              <TD>{p.due}</TD>
              <TD>
                {p.deal ? (
                  <DealChip deal={p.deal} />
                ) : p.contract ? (
                  <RecordChip href="/crm/proposals" icon={File}>
                    {p.contract}
                  </RecordChip>
                ) : (
                  <span className="text-xs text-muted">Manual</span>
                )}
              </TD>
              <TD>
                <StatusBadge status={p.status === "Completed" ? "Completed" : p.health} />
              </TD>
            </LinkRow>
          ))}
          {rows.length === 0 && (
            <tr>
              <td colSpan={7} className="px-4 py-10 text-center text-[13px] font-medium text-muted">
                No projects match your filters.
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </div>
  );
}

// ---------------------------------------------------------------------------
// New project dialog (P6)
// ---------------------------------------------------------------------------

type Mode = "contract" | "manual";
type Member = { name: string; short: string; allocation: number };

function contractParts(label: string) {
  const [code = "", rest = ""] = label.split(" | ");
  const [client = "", name = ""] = rest.split(" - ");
  return { code, client, name };
}

function NewProjectDialog() {
  const { open, setOpen, addProject } = useProjects();
  const d = newProjectDefaults;

  const [mode, setMode] = useState<Mode>("contract");
  const [contract, setContract] = useState(d.contractLabel);
  const [name, setName] = useState(d.name);
  const [code, setCode] = useState(d.code);
  const [client, setClient] = useState(d.client);
  const [pm, setPm] = useState(d.pm);
  const [start, setStart] = useState(d.start);
  const [end, setEnd] = useState(d.end);
  const [budget, setBudget] = useState(d.budget);
  const [billing, setBilling] = useState(d.billingType);
  const [team, setTeam] = useState<Member[]>(d.team);

  const contractCode = contractParts(contract).code;
  const badAllocation = team.some((m) => m.allocation < 1 || m.allocation > 100);
  const invalid = !name.trim() || !code.trim() || badAllocation;
  const available = teamPeople.filter((p) => !team.some((m) => m.name === p));

  const close = () => setOpen(false);

  const onContractChange = (label: string) => {
    setContract(label);
    const parts = contractParts(label);
    if (parts.client) setClient(parts.client);
    if (parts.name) setName(`${parts.name} - Phase 2`);
  };

  const addMember = () => {
    const next = available[0];
    if (!next) return;
    const [first = next, last = ""] = next.split(" ");
    setTeam((t) => [...t, { name: next, short: `${first} ${last.charAt(0)}.`, allocation: 50 }]);
  };

  const create = () => {
    if (invalid) return;
    const budgetValue = Number(budget.replace(/[^0-9.]/g, "")) || 0;
    addProject({
      id: code.trim().toLowerCase(),
      code: code.trim(),
      name: name.trim(),
      client,
      pm,
      status: "Active",
      progress: 0,
      plannedProgress: 0,
      budget: budgetValue,
      budgetUsedPct: 0,
      start,
      end,
      due: end.split(" ").slice(0, 2).join(" "),
      deal: "",
      contract: mode === "contract" ? contractCode : "",
      hoursLogged: 0,
      hoursThisWeek: 0,
      openTasks: 0,
      overdueTasks: 0,
      dueThisWeek: 0,
      health: "On track",
    });
    close();
  };

  return (
    <Dialog
      open={open}
      onClose={close}
      width={640}
      title="New project"
      subtitle="Start from a won contract or set up a project manually"
      footer={
        <>
          <Button onClick={close}>Cancel</Button>
          <Button variant="primary" icon={Plus} onClick={create} disabled={invalid}>
            Create project
          </Button>
        </>
      }
    >
      <Segmented
        stretch
        value={mode}
        onChange={(v) => setMode(v as Mode)}
        items={[
          { label: "From won contract", value: "contract" },
          { label: "Manual setup", value: "manual" },
        ]}
      />

      {mode === "contract" && (
        <Field label="Linked contract">
          <Select icon={File} options={d.contracts} value={contract} onChange={(e) => onContractChange(e.target.value)} />
        </Field>
      )}

      <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
        <Field label="Project name">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. POS Integration - Phase 2" />
        </Field>
        <Field label="Project code">
          <Input value={code} onChange={(e) => setCode(e.target.value)} />
        </Field>
        <Field label="Client">
          <Select icon={Building2} options={d.clients} value={client} onChange={(e) => setClient(e.target.value)} />
        </Field>
        <Field label="Project manager">
          <Select icon={Users} options={projectManagers} value={pm} onChange={(e) => setPm(e.target.value)} />
        </Field>
        <Field label="Start date">
          <Input icon={Calendar} value={start} onChange={(e) => setStart(e.target.value)} />
        </Field>
        <Field label="End date">
          <Input icon={Calendar} value={end} onChange={(e) => setEnd(e.target.value)} />
        </Field>
        <Field label="Budget (LKR)">
          <Input value={budget} inputMode="decimal" onChange={(e) => setBudget(e.target.value)} />
        </Field>
        <Field label="Billing type">
          <Select options={d.billingTypes} value={billing} onChange={(e) => setBilling(e.target.value)} />
        </Field>
      </div>

      <div className="flex flex-col gap-2">
        <span className="text-[13px] font-semibold text-ink">Team &amp; allocation</span>
        <div className="flex flex-wrap items-center gap-2">
          {team.map((m, i) => {
            const bad = m.allocation < 1 || m.allocation > 100;
            return (
              <span
                key={m.name}
                className={cn(
                  "group inline-flex h-8 items-center gap-2 rounded-full border bg-surface pr-2 pl-1",
                  bad ? "border-danger bg-danger-soft" : "border-line",
                )}
              >
                <Avatar name={m.name} size={22} />
                <span className="text-xs font-semibold text-ink">{m.short}</span>
                <span className="flex items-center text-xs font-medium text-muted">
                  <input
                    type="number"
                    min={1}
                    max={100}
                    step={10}
                    aria-label={`${m.name} allocation`}
                    value={m.allocation}
                    onChange={(e) =>
                      setTeam((t) => t.map((x, j) => (j === i ? { ...x, allocation: Number(e.target.value) } : x)))
                    }
                    className={cn(
                      "w-8 bg-transparent text-right outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none",
                      bad && "text-danger",
                    )}
                  />
                  %
                </span>
                <button
                  type="button"
                  aria-label={`Remove ${m.name}`}
                  onClick={() => setTeam((t) => t.filter((_, j) => j !== i))}
                  className="hidden rounded-full text-muted group-hover:inline-flex hover:text-ink"
                >
                  <X className="size-3" />
                </button>
              </span>
            );
          })}
          {available.length > 0 && (
            <Button variant="soft" size="sm" icon={Plus} onClick={addMember} className="h-7 px-2.5 text-xs">
              Add
            </Button>
          )}
        </div>
        {badAllocation && <span className="text-xs font-medium text-danger">Allocation must be between 1% and 100% per person.</span>}
      </div>

      <div className="flex items-start gap-2.5 rounded-control bg-primary-softer px-3.5 py-3 text-xs leading-[18px] font-medium text-ink-2">
        <Shield className="mt-px size-4 shrink-0 text-primary" strokeWidth={1.9} />
        {mode === "contract" ? (
          <span>
            Client, value and dates are copied from {contractCode}. Finance will create the milestone billing schedule automatically.
          </span>
        ) : (
          <span>Manual projects are not linked to a contract. Set up the billing schedule in Finance after the project is created.</span>
        )}
      </div>
    </Dialog>
  );
}
