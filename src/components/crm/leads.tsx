"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Ban, Building2, CircleCheck, Filter, Mail, Phone, Plus, Target, Upload, Users } from "lucide-react";
import { DonutChart } from "@/components/charts";
import { StatusBadge } from "@/components/domain/status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { Dialog, Tabs } from "@/components/ui/interactive";
import { Avatar, IconTile, LegendDot, Progress } from "@/components/ui/misc";
import { Cell2, TD, TH, THead, Table } from "@/components/ui/table";
import { ApiClientError, api, errorMessage } from "@/lib/api-client";
import { cn } from "@/lib/utils";
import { lkrM } from "@/lib/mock/crm";
import type { ImportResult } from "@/server/crm/commands";
import type { LeadRow, Option } from "@/server/crm/queries";
import { FormError, IconLine, SearchBox, ToolSelect } from "./crm-ui";
import { useFlash } from "./flash";

const NEW_LEAD_EVENT = "crm:new-lead";
type LeadStatus = LeadRow["status"];
const TABS: { label: string; value: LeadStatus | "All" }[] = [
  { label: "All leads", value: "All" },
  { label: "New", value: "New" },
  { label: "Contacted", value: "Contacted" },
  { label: "Qualified", value: "Qualified" },
  { label: "Unqualified", value: "Unqualified" },
  { label: "Converted", value: "Converted" },
];

export function NewLeadButton() {
  return (
    <Button variant="primary" icon={Plus} onClick={() => window.dispatchEvent(new Event(NEW_LEAD_EVENT))}>
      New Lead
    </Button>
  );
}

export function ImportCsvButton({ label = "Import CSV", initialOpen = false }: { label?: string; initialOpen?: boolean }) {
  const router = useRouter();
  const [open, setOpen] = useState(initialOpen);
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportResult | null>(null);
  const { node, flash } = useFlash();

  const close = () => {
    setOpen(false);
    setFile(null);
    setError(null);
    setResult(null);
  };

  const submit = async () => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) return setError("The file is larger than 5 MB");
    setBusy(true);
    setError(null);
    try {
      const res = await api.post<ImportResult>("/api/crm/leads/import", { csv: await file.text(), fileName: file.name });
      setResult(res);
      flash(`${file.name}: ${res.inserted} added, ${res.updated} merged by e-mail, ${res.skipped} skipped`);
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <Button icon={Upload} onClick={() => setOpen(true)}>
        {label}
      </Button>
      <Dialog
        open={open}
        onClose={close}
        title="Import leads"
        subtitle="Upload a CSV with company, contact, email, source and owner columns"
        width={520}
        footer={
          result ? (
            <Button variant="primary" onClick={close}>
              Done
            </Button>
          ) : (
            <>
              <Button onClick={close}>Cancel</Button>
              <Button variant="primary" icon={Upload} disabled={!file || busy} onClick={submit}>
                {busy ? "Importing..." : "Import"}
              </Button>
            </>
          )
        }
      >
        {result ? (
          <div className="flex flex-col gap-3">
            <div className="grid grid-cols-3 gap-2.5">
              {[
                { label: "Inserted", value: result.inserted },
                { label: "Updated", value: result.updated },
                { label: "Skipped", value: result.skipped },
              ].map((s) => (
                <div key={s.label} className="flex flex-col items-center gap-0.5 rounded-control bg-subtle py-3">
                  <span className="text-[22px] leading-[28px] font-extrabold text-ink tabular-nums">{s.value}</span>
                  <span className="text-xs text-muted">{s.label}</span>
                </div>
              ))}
            </div>
            {result.errors.length > 0 && (
              <ul className="flex max-h-40 flex-col gap-1 overflow-y-auto rounded-control border border-line p-3 text-xs text-ink-2">
                {result.errors.map((e) => (
                  <li key={e.row}>
                    Row {e.row}: {e.reason}
                  </li>
                ))}
              </ul>
            )}
            <p className="text-xs text-muted">Rows whose e-mail matched an existing lead updated that lead instead of creating a duplicate.</p>
          </div>
        ) : (
          <>
            <label className="flex cursor-pointer flex-col items-center gap-2 rounded-control border-2 border-dashed border-line-strong bg-subtle px-6 py-9 text-center hover:border-primary">
              <IconTile icon={Upload} size={40} />
              <span className="text-sm font-semibold text-ink">{file?.name ?? "Click to choose a CSV file"}</span>
              <span className="text-xs text-muted">Max 5 MB, UTF-8. Existing leads are matched by email.</span>
              <input
                type="file"
                accept=".csv,text/csv"
                className="sr-only"
                onChange={(e) => {
                  setFile(e.target.files?.[0] ?? null);
                  setError(null);
                }}
              />
            </label>
            <div className="flex flex-wrap gap-1.5">
              {["company", "contact", "email", "source", "owner", "est_value"].map((c) => (
                <span key={c} className="rounded-[6px] border border-line bg-surface px-2 py-0.5 font-mono text-[11px] text-ink-2">
                  {c}
                </span>
              ))}
            </div>
            <FormError message={error} />
          </>
        )}
      </Dialog>
      {node}
    </>
  );
}

function temperature(score: number): { label: string; tone: "orange" | "warning" | "neutral" } {
  if (score >= 75) return { label: "Hot lead", tone: "orange" };
  if (score >= 50) return { label: "Warm lead", tone: "warning" };
  return { label: "Cold lead", tone: "neutral" };
}

export function LeadsWorkspace({
  leads,
  counts,
  sources,
  sourceOptions,
  owners,
  canWrite,
  initialOpen = false,
}: {
  leads: LeadRow[];
  counts: Record<string, number>;
  sources: { name: string; value: number; color: string }[];
  sourceOptions: string[];
  owners: Option[];
  canWrite: boolean;
  initialOpen?: boolean;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<LeadStatus | "All">("All");
  const [query, setQuery] = useState("");
  const [source, setSource] = useState("All");
  const [owner, setOwner] = useState("All");
  const [selectedId, setSelectedId] = useState(leads[0]?.id ?? "");
  const [dialogOpen, setDialogOpen] = useState(initialOpen && canWrite);
  const [disqualifyOpen, setDisqualifyOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const { node, flash, fail } = useFlash();

  useEffect(() => {
    const open = () => setDialogOpen(true);
    window.addEventListener(NEW_LEAD_EVENT, open);
    return () => window.removeEventListener(NEW_LEAD_EVENT, open);
  }, []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return leads.filter(
      (l) =>
        (tab === "All" || l.status === tab) &&
        (source === "All" || l.source === source) &&
        (owner === "All" || l.owner === owner) &&
        (!q || `${l.company} ${l.contact} ${l.email}`.toLowerCase().includes(q)),
    );
  }, [leads, tab, query, source, owner]);

  const tabItems = TABS.map((t) => ({ label: t.label, value: t.value, count: counts[t.value] ?? 0 }));
  const selected = leads.find((l) => l.id === selectedId) ?? leads[0];

  const run = async (fn: () => Promise<string>) => {
    setBusy(true);
    try {
      flash(await fn());
      router.refresh();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const convert = (l: LeadRow) =>
    run(async () => {
      const res = await api.post<{ deal: { code: string; stage: string }; client: { name: string; created: boolean } }>(`/api/crm/leads/${l.id}/convert`, {});
      return `${l.company} converted - deal ${res.deal.code} added to the ${res.deal.stage} stage${res.client.created ? " and client profile created" : ""}`;
    });
  const qualify = (l: LeadRow) =>
    run(async () => {
      await api.patch(`/api/crm/leads/${l.id}`, { action: "qualify" });
      return `${l.company} qualified - ready to convert`;
    });
  const logCall = (l: LeadRow) =>
    run(async () => {
      await api.patch(`/api/crm/leads/${l.id}`, { action: "log_call" });
      return `Call with ${l.contact} logged`;
    });

  const temp = selected ? temperature(selected.score) : null;

  return (
    <>
      <Tabs items={tabItems} value={tab} onChange={(v) => setTab(v as LeadStatus | "All")} />

      <div className="grid grid-cols-[1fr_340px] items-start gap-5">
        <div className="card flex flex-col gap-3.5 p-4">
          <div className="flex items-center justify-between gap-3">
            <SearchBox placeholder="Search leads" value={query} onChange={setQuery} className="w-[240px]" />
            <div className="flex items-center gap-2">
              <ToolSelect icon={Filter} label="Source" value={source} options={["All", ...sourceOptions]} onChange={setSource} />
              <ToolSelect icon={Users} label="Owner" value={owner} options={["All", ...owners.map((o) => o.name)]} onChange={setOwner} />
            </div>
          </div>
          <Table>
            <THead>
              <TH>Lead</TH>
              <TH>Source</TH>
              <TH>Owner</TH>
              <TH>Score</TH>
              <TH>Last activity</TH>
              <TH>Status</TH>
            </THead>
            <tbody>
              {filtered.map((l) => (
                <tr
                  key={l.id}
                  onClick={() => setSelectedId(l.id)}
                  aria-selected={l.id === selected?.id}
                  className={cn("cursor-pointer border-b border-line last:border-b-0", l.id === selected?.id ? "bg-primary-softer" : "hover:bg-subtle")}
                >
                  <TD className="py-3">
                    <Cell2 title={l.company} sub={l.contact} />
                  </TD>
                  <TD>{l.source}</TD>
                  <TD>
                    <span title={l.owner}>
                      <Avatar name={l.owner} size={28} />
                    </span>
                  </TD>
                  <TD>
                    <div className="flex items-center gap-2">
                      <Progress value={l.score} tone={l.score >= 75 ? "strong" : l.score >= 50 ? "primary" : "neutral"} className="w-16" />
                      <span className="font-semibold text-ink tabular-nums">{l.score}</span>
                    </div>
                  </TD>
                  <TD>{l.lastActivity}</TD>
                  <TD>
                    <StatusBadge status={l.status} tone={l.status === "Converted" ? "success" : undefined} />
                  </TD>
                </tr>
              ))}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[13px] text-muted">
                    No leads match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </div>

        <div className="flex flex-col gap-4">
          {selected && temp ? (
            <Card>
              <CardHeader title="Lead Preview" action={<Badge tone={temp.tone}>{temp.label}</Badge>} />
              <div className="flex items-center gap-3">
                <IconTile icon={Building2} size={44} />
                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-sm font-bold text-ink">{selected.company}</span>
                  <span className="text-xs text-muted">
                    {selected.industry || "Unclassified"} | {selected.city || "Sri Lanka"}
                  </span>
                </div>
              </div>
              <div className="flex flex-col gap-3.5">
                <IconLine icon={Users}>
                  {selected.contact}
                  {selected.contactTitle ? ` - ${selected.contactTitle}` : ""}
                </IconLine>
                <IconLine icon={Mail}>
                  <a href={`mailto:${selected.email}`} className="hover:text-primary hover:underline">
                    {selected.email}
                  </a>
                </IconLine>
                <IconLine icon={Target}>
                  {selected.interest || "New enquiry"} - est. {lkrM(selected.estValue)}
                </IconLine>
              </div>
              <div className="flex items-center gap-3 rounded-control bg-subtle p-3">
                <span className="w-[35px] shrink-0 text-center text-[26px] leading-none font-extrabold text-primary tabular-nums">{selected.score}</span>
                <span className="text-xs leading-[17px] text-ink-2">{selected.scoreNote}</span>
              </div>
              {selected.status === "Unqualified" && selected.disqualifyReason && (
                <div className="rounded-control border border-line px-3 py-2.5 text-xs text-ink-2">
                  <span className="font-semibold text-ink">Disqualified:</span> {selected.disqualifyReason}
                </div>
              )}
              {selected.status === "Converted" ? (
                <div className="flex items-center justify-between gap-2 rounded-control border border-success/30 bg-success-soft px-3 py-2.5">
                  <span className="flex items-center gap-2 text-[13px] font-semibold text-success">
                    <CircleCheck className="size-4" /> Converted to {selected.dealCode ?? "a deal"}
                  </span>
                  <Link href={selected.dealId ? `/crm/deals/${selected.dealId}` : "/crm/pipeline"} className="text-[13px] font-semibold text-primary hover:underline">
                    Open deal
                  </Link>
                </div>
              ) : canWrite ? (
                <div className="flex flex-col gap-2">
                  <div className="flex items-center gap-2">
                    {selected.status === "Qualified" ? (
                      <Button variant="primary" icon={ArrowRight} className="flex-1" disabled={busy} onClick={() => convert(selected)}>
                        Convert to deal
                      </Button>
                    ) : (
                      <Button variant="primary" icon={CircleCheck} className="flex-1" disabled={busy} onClick={() => qualify(selected)}>
                        {selected.status === "Unqualified" ? "Re-qualify" : "Qualify lead"}
                      </Button>
                    )}
                    <Button icon={Phone} disabled={busy} onClick={() => logCall(selected)}>
                      Log call
                    </Button>
                  </div>
                  {selected.status !== "Unqualified" && (
                    <button
                      type="button"
                      onClick={() => setDisqualifyOpen(true)}
                      className="inline-flex items-center gap-1.5 self-start text-xs font-semibold text-muted hover:text-danger"
                    >
                      <Ban className="size-3.5" /> Disqualify lead
                    </button>
                  )}
                </div>
              ) : null}
            </Card>
          ) : (
            <Card>
              <CardHeader title="Lead Preview" />
              <p className="py-6 text-center text-[13px] text-muted">No leads yet.</p>
            </Card>
          )}

          <Card>
            <CardHeader title="Lead Sources" />
            <div className="flex items-center gap-4">
              <DonutChart
                data={sources}
                size={100}
                thickness={16}
                center={
                  <>
                    <span className="text-lg leading-[21px] font-extrabold text-ink">{counts.All ?? 0}</span>
                    <span className="text-[11px] text-muted">leads</span>
                  </>
                }
              />
              <div className="flex flex-1 flex-col gap-2.5">
                {sources.map((s) => (
                  <LegendDot key={s.name} color={s.color} label={s.name} value={`${s.value}%`} />
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>

      {canWrite && (
        <NewLeadDialog
          open={dialogOpen}
          onClose={() => setDialogOpen(false)}
          owners={owners}
          sources={sourceOptions}
          onSaved={(id, message) => {
            setDialogOpen(false);
            setSelectedId(id);
            setTab("All");
            flash(message);
            router.refresh();
          }}
        />
      )}
      {canWrite && selected && (
        <DisqualifyDialog
          open={disqualifyOpen}
          lead={selected}
          onClose={() => setDisqualifyOpen(false)}
          onDone={(msg) => {
            setDisqualifyOpen(false);
            flash(msg);
            router.refresh();
          }}
        />
      )}
      {node}
    </>
  );
}

function DisqualifyDialog({ open, lead, onClose, onDone }: { open: boolean; lead: LeadRow; onClose: () => void; onDone: (msg: string) => void }) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.patch(`/api/crm/leads/${lead.id}`, { action: "disqualify", reason });
      setReason("");
      onDone(`${lead.company} disqualified`);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="Disqualify lead"
      subtitle={`${lead.company} moves to Unqualified and can't be converted until it is re-qualified`}
      width={480}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="danger" icon={Ban} disabled={!reason.trim() || busy} onClick={save}>
            Disqualify
          </Button>
        </>
      }
    >
      <Field label="Reason">
        <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. No budget this year" />
      </Field>
      <FormError message={error} />
    </Dialog>
  );
}

function NewLeadDialog({
  open,
  onClose,
  onSaved,
  owners,
  sources,
}: {
  open: boolean;
  onClose: () => void;
  onSaved: (id: string, message: string) => void;
  owners: Option[];
  sources: string[];
}) {
  const [company, setCompany] = useState("");
  const [contact, setContact] = useState("");
  const [email, setEmail] = useState("");
  const [source, setSource] = useState(sources[0] ?? "Website");
  const [owner, setOwner] = useState(owners.find((o) => o.name === "Nimali Fernando")?.name ?? owners[0]?.name ?? "");
  const [value, setValue] = useState("2500000");
  const [merge, setMerge] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const reset = () => {
    setCompany("");
    setContact("");
    setEmail("");
    setValue("2500000");
    setMerge(false);
    setError(null);
  };

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      const res = await api.post<{ lead: { id: string; company: string }; action: "created" | "updated" }>("/api/crm/leads", {
        company: company.trim(),
        contact: contact.trim() || "Primary contact",
        email,
        source,
        ownerId: owners.find((o) => o.name === owner)?.id ?? null,
        estValue: Number(value) || 0,
        onDuplicate: merge ? "update" : "reject",
      });
      reset();
      onSaved(res.lead.id, res.action === "updated" ? `Existing lead ${res.lead.company} updated (same e-mail)` : `Lead ${res.lead.company} created`);
    } catch (err) {
      setError(err instanceof ApiClientError && err.status === 409 ? `${err.message}. Tick "update the existing lead" to merge.` : errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title="New lead"
      subtitle="Captured leads start in the New stage and can be converted to a deal"
      width={560}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" icon={Plus} disabled={!company.trim() || !email.trim() || busy} onClick={save}>
            Create lead
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <Field label="Company" className="col-span-2">
          <Input icon={Building2} value={company} onChange={(e) => setCompany(e.target.value)} placeholder="e.g. Kelani Cables" />
        </Field>
        <Field label="Contact person">
          <Input value={contact} onChange={(e) => setContact(e.target.value)} placeholder="Full name" />
        </Field>
        <Field label="Email">
          <Input icon={Mail} type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@company.lk" />
        </Field>
        <Field label="Source">
          <Select options={sources} value={source} onChange={(e) => setSource(e.target.value)} />
        </Field>
        <Field label="Owner">
          <Select options={owners.map((o) => o.name)} value={owner} onChange={(e) => setOwner(e.target.value)} />
        </Field>
        <Field label="Estimated value (LKR)" className="col-span-2">
          <Input inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value.replace(/[^0-9]/g, ""))} />
        </Field>
      </div>
      <Checkbox checked={merge} onChange={setMerge} label="If this e-mail already belongs to a lead, update the existing lead" />
      <FormError message={error} />
    </Dialog>
  );
}
