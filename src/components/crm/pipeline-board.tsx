"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Plus, Users, Zap } from "lucide-react";
import { BarsChart, chartColors } from "@/components/charts";
import { StatusBadge } from "@/components/domain/status";
import { Badge, type Tone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { Dialog, LinkRow, Segmented } from "@/components/ui/interactive";
import { Avatar, LegendDot, StatRow } from "@/components/ui/misc";
import { Cell2, TD, TH, THead, Table } from "@/components/ui/table";
import { api, errorMessage } from "@/lib/api-client";
import { cn, formatNumber } from "@/lib/utils";
import { lkrM, stages, type Stage } from "@/lib/mock/crm";
import type { BoardDeal, Option } from "@/server/crm/queries";
import { weightedPipeline } from "@/server/crm/totals";
import { FormError, LinkChip, SearchBox, ToolSelect } from "./crm-ui";
import { WinDealDialog, wonMessage } from "./deal-dialogs";
import { useFlash } from "./flash";

const NEW_DEAL_EVENT = "crm:new-deal";
const DRAG_TYPE = "application/x-liveroom-deal";
const stageProbability: Record<Stage, number> = { Lead: 20, Qualified: 40, Proposal: 55, Negotiation: 75, Won: 100 };

export function NewDealButton() {
  return (
    <Button variant="primary" icon={Plus} onClick={() => window.dispatchEvent(new CustomEvent<Stage>(NEW_DEAL_EVENT, { detail: "Lead" }))}>
      New Deal
    </Button>
  );
}

function probabilityTone(d: BoardDeal): Tone {
  if (d.stage === "Won") return "success";
  if (d.probability >= 60) return "orange";
  if (d.probability >= 35) return "primary";
  return "neutral";
}

type View = "Board" | "List" | "Forecast";

export function PipelineBoard({
  deals: initialDeals,
  quarters,
  owners,
  clients,
  managers,
  canWrite,
  initialNew,
}: {
  deals: BoardDeal[];
  quarters: string[];
  owners: Option[];
  clients: Option[];
  managers: (Option & { title: string })[];
  canWrite: boolean;
  initialNew?: { clientId?: string } | null;
}) {
  const router = useRouter();
  const [deals, setDeals] = useState<BoardDeal[]>(initialDeals);
  const [view, setView] = useState<View>("Board");
  const [query, setQuery] = useState("");
  const [owner, setOwner] = useState("All");
  const [close, setClose] = useState("All");
  const [dragId, setDragId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<Stage | null>(null);
  const [newDealStage, setNewDealStage] = useState<Stage | null>(initialNew && canWrite ? "Lead" : null);
  const [winning, setWinning] = useState<BoardDeal | null>(null);
  const { node, flash, fail } = useFlash(3200);

  // Refresh the board when new deals arrive from the server (instead of an effect).
  const [prevInitialDeals, setPrevInitialDeals] = useState(initialDeals);
  if (initialDeals !== prevInitialDeals) {
    setPrevInitialDeals(initialDeals);
    setDeals(initialDeals);
  }

  useEffect(() => {
    const open = (e: Event) => setNewDealStage((e as CustomEvent<Stage>).detail ?? "Lead");
    window.addEventListener(NEW_DEAL_EVENT, open);
    return () => window.removeEventListener(NEW_DEAL_EVENT, open);
  }, []);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return deals.filter(
      (d) => (owner === "All" || d.owner === owner) && (close === "All" || d.quarter === close) && (!q || `${d.client} ${d.title} ${d.code}`.toLowerCase().includes(q)),
    );
  }, [deals, query, owner, close]);

  const moveDeal = async (id: string, stage: Stage) => {
    const deal = deals.find((d) => d.id === id);
    if (!deal || deal.stage === stage) return;
    if (!canWrite) return fail(new Error("You don't have permission to change deals"));
    if (deal.stage === "Won") return fail(new Error(`${deal.code} is won - its contract and project already exist`));
    if (stage === "Won") return setWinning(deal);

    const before = deals;
    const forward = stages.indexOf(stage) > stages.indexOf(deal.stage);
    const probability = forward ? Math.max(deal.probability, stageProbability[stage]) : stageProbability[stage];
    setDeals((ds) => ds.map((d) => (d.id === id ? { ...d, stage, probability } : d)));
    try {
      await api.patch(`/api/crm/deals/${id}`, { stage });
      flash(`${deal.code} moved to ${stage}`);
      router.refresh();
    } catch (err) {
      setDeals(before);
      fail(err);
    }
  };

  return (
    <>
      <div className="flex items-center justify-between gap-4">
        <Segmented items={[{ label: "Board" }, { label: "List" }, { label: "Forecast" }]} value={view} onChange={(v) => setView(v as View)} />
        <div className="flex items-center gap-2">
          <SearchBox placeholder="Search deals" value={query} onChange={setQuery} className="w-[220px]" />
          <ToolSelect icon={Users} label="Owner" value={owner} options={["All", ...owners.map((o) => o.name)]} onChange={setOwner} />
          <ToolSelect icon={Calendar} label="Close" value={close} options={["All", ...quarters]} onChange={setClose} />
        </div>
      </div>

      {view === "Board" && (
        <div className="grid grid-cols-5 items-start gap-3.5">
          {stages.map((stage) => {
            const column = visible.filter((d) => d.stage === stage);
            const total = column.reduce((s, d) => s + d.value, 0);
            const isOver = overStage === stage && dragId !== null;
            return (
              <section
                key={stage}
                aria-label={`${stage} column`}
                onDragOver={(e) => {
                  if (!e.dataTransfer.types.includes(DRAG_TYPE)) return;
                  e.preventDefault();
                  e.dataTransfer.dropEffect = "move";
                  if (overStage !== stage) setOverStage(stage);
                }}
                onDragLeave={(e) => {
                  if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOverStage((s) => (s === stage ? null : s));
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  const id = e.dataTransfer.getData(DRAG_TYPE);
                  if (id) void moveDeal(id, stage);
                  setOverStage(null);
                  setDragId(null);
                }}
                className={cn(
                  "flex min-h-[420px] flex-col gap-2.5 rounded-card border bg-subtle p-0 transition-colors",
                  isOver ? "border-primary-strong bg-warning-soft/60" : "border-line",
                )}
              >
                <header className="flex h-[39px] items-center justify-between border-b border-line px-3">
                  <span className="flex items-center gap-1.5 text-[13px] font-bold text-ink">
                    {stage}
                    <span className="inline-flex h-4 min-w-[21px] items-center justify-center rounded-full bg-surface px-1.5 text-[11px] font-semibold text-muted">
                      {column.length}
                    </span>
                  </span>
                  <span className="text-xs font-semibold text-ink-2 tabular-nums">{lkrM(total)}</span>
                </header>
                <div className="flex flex-col gap-2.5 px-2">
                  {column.map((d) => (
                    <article
                      key={d.id}
                      draggable={canWrite && d.stage !== "Won"}
                      role="link"
                      tabIndex={0}
                      onDragStart={(e) => {
                        e.dataTransfer.setData(DRAG_TYPE, d.id);
                        e.dataTransfer.effectAllowed = "move";
                        setDragId(d.id);
                      }}
                      onDragEnd={() => {
                        setDragId(null);
                        setOverStage(null);
                      }}
                      onClick={() => router.push(`/crm/deals/${d.id}`)}
                      onKeyDown={(e) => e.key === "Enter" && router.push(`/crm/deals/${d.id}`)}
                      className={cn(
                        "card flex flex-col gap-2 p-[14px] transition-shadow hover:shadow-md",
                        canWrite && d.stage !== "Won" ? "cursor-grab active:cursor-grabbing" : "cursor-pointer",
                        dragId === d.id && "opacity-50",
                      )}
                    >
                      <span className="text-[13px] font-bold text-ink">{d.client}</span>
                      <span className="text-xs leading-[15px] text-muted">{d.title}</span>
                      <span className="text-base font-extrabold text-ink tabular-nums">{lkrM(d.value)}</span>
                      <div className="flex items-center justify-between gap-2">
                        <span className="flex items-center gap-1.5 text-[11px] font-medium text-ink-2" title={d.owner}>
                          <Avatar name={d.owner} size={22} />
                          {d.close}
                        </span>
                        <Badge tone={probabilityTone(d)}>{d.stage === "Won" ? "Won" : `${d.probability}%`}</Badge>
                      </div>
                      {d.stage === "Won" && (
                        <div className="flex flex-col gap-1.5 rounded-[8px] bg-success-soft px-2.5 py-2">
                          <span className="flex items-center gap-1 text-[11px] font-semibold text-success">
                            <Zap className="size-3" /> {d.project ? "Created automatically" : "Contract signed"}
                          </span>
                          {d.project || d.invoice ? (
                            <div className="flex flex-wrap gap-1.5">
                              {d.project && <LinkChip chip={{ label: d.project.code, href: d.project.href, kind: "project" }} stopPropagation className="bg-surface" />}
                              {d.invoice && <LinkChip chip={{ label: d.invoice.code, href: d.invoice.href, kind: "invoice" }} stopPropagation className="bg-surface" />}
                            </div>
                          ) : (
                            <span className="text-[11px] text-ink-2">Contract, project & draft invoice</span>
                          )}
                        </div>
                      )}
                    </article>
                  ))}
                </div>
                {canWrite && (
                  <button
                    type="button"
                    onClick={() => setNewDealStage(stage)}
                    className="mx-2 mb-2 flex h-[35px] items-center justify-center gap-1.5 rounded-[8px] text-xs font-semibold text-muted hover:bg-surface hover:text-primary"
                  >
                    <Plus className="size-[13px]" /> Add deal
                  </button>
                )}
              </section>
            );
          })}
        </div>
      )}

      {view === "List" && (
        <Card>
          <CardHeader title="All deals" subtitle={`${visible.length} deals | drag on the board or change stage from the deal page`} />
          <Table>
            <THead>
              <TH>Deal</TH>
              <TH>Stage</TH>
              <TH>Owner</TH>
              <TH>Close</TH>
              <TH align="right">Probability</TH>
              <TH align="right">Value (LKR)</TH>
              <TH align="right">Weighted (LKR)</TH>
            </THead>
            <tbody>
              {visible.map((d) => (
                <LinkRow key={d.id} href={`/crm/deals/${d.id}`}>
                  <TD>
                    <Cell2 title={d.client} sub={`${d.code} | ${d.title}`} />
                  </TD>
                  <TD>
                    <StatusBadge status={d.stage} tone={d.stage === "Won" ? "success" : d.stage === "Negotiation" ? "orange" : d.stage === "Lead" ? "neutral" : "primary"} />
                  </TD>
                  <TD>
                    <span className="flex items-center gap-2">
                      <Avatar name={d.owner} size={24} />
                      {d.owner}
                    </span>
                  </TD>
                  <TD>{d.close}</TD>
                  <TD align="right" className="tabular-nums">
                    {d.probability}%
                  </TD>
                  <TD align="right" className="font-semibold text-ink tabular-nums">
                    {formatNumber(d.value)}
                  </TD>
                  <TD align="right" className="tabular-nums">
                    {d.stage === "Won" ? "-" : formatNumber((d.value * d.probability) / 100)}
                  </TD>
                </LinkRow>
              ))}
            </tbody>
          </Table>
        </Card>
      )}

      {view === "Forecast" && <Forecast deals={visible} label={close === "All" ? "Deals on the board" : `Deals closing ${close}`} />}

      {canWrite && (
        <NewDealDialog
          stage={newDealStage}
          initialClientId={initialNew?.clientId}
          clients={clients}
          owners={owners}
          onClose={() => setNewDealStage(null)}
          onSaved={(code, stage) => {
            setNewDealStage(null);
            flash(`Deal ${code} created in ${stage}`);
            router.refresh();
          }}
        />
      )}
      <WinDealDialog
        deal={winning}
        managers={managers}
        onClose={() => setWinning(null)}
        onWon={(r) => {
          setWinning(null);
          flash(wonMessage(r));
          router.refresh();
        }}
      />
      {node}
    </>
  );
}

function Forecast({ deals, label }: { deals: BoardDeal[]; label: string }) {
  const weighted = weightedPipeline(deals);
  const data = stages.map((stage) => {
    const inStage = deals.filter((d) => d.stage === stage);
    const value = inStage.reduce((s, d) => s + d.value, 0);
    const w = stage === "Won" ? value : (weighted.byStage[stage] ?? 0);
    return { stage, value: +(value / 1e6).toFixed(1), weighted: +(w / 1e6).toFixed(2) };
  });
  const open = deals.filter((d) => d.stage !== "Won");
  const openValue = open.reduce((s, d) => s + d.value, 0);
  const won = deals.filter((d) => d.stage === "Won").reduce((s, d) => s + d.value, 0);

  return (
    <div className="grid grid-cols-[1fr_340px] items-start gap-5">
      <Card>
        <CardHeader
          title="Weighted forecast by stage"
          subtitle="LKR millions | weighted = value x probability"
          action={
            <div className="flex items-center gap-4 text-xs font-medium text-ink-2">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-line-strong" /> Pipeline value
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-primary-strong" /> Weighted
              </span>
            </div>
          }
        />
        <BarsChart
          data={data}
          xKey="stage"
          height={260}
          series={[
            { key: "value", label: "Pipeline value", color: chartColors.greyLight },
            { key: "weighted", label: "Weighted", color: chartColors.orange },
          ]}
        />
      </Card>
      <Card>
        <CardHeader title="Forecast summary" subtitle={label} />
        <div className="flex flex-col gap-3">
          <StatRow label="Open deals" value={open.length} />
          <StatRow label="Open pipeline value" value={lkrM(openValue)} />
          <StatRow label="Weighted pipeline value" value={lkrM(weighted.total)} strong />
          <StatRow label="Won this quarter" value={lkrM(won)} />
        </div>
        <div className="h-px bg-line" />
        <div className="flex flex-col gap-2.5">
          {data
            .filter((d) => d.stage !== "Won")
            .map((d) => (
              <LegendDot key={d.stage} color={chartColors.orange} label={d.stage} value={`LKR ${d.weighted.toFixed(2)}M`} />
            ))}
        </div>
      </Card>
    </div>
  );
}

function NewDealDialog({
  stage,
  initialClientId,
  clients,
  owners,
  onClose,
  onSaved,
}: {
  stage: Stage | null;
  initialClientId?: string;
  clients: Option[];
  owners: Option[];
  onClose: () => void;
  onSaved: (code: string, stage: Stage) => void;
}) {
  const [client, setClient] = useState(clients.find((c) => c.id === initialClientId)?.name ?? "");
  const [title, setTitle] = useState("");
  const [value, setValue] = useState("5000000");
  const [owner, setOwner] = useState(owners.find((o) => o.name === "Nimali Fernando")?.name ?? owners[0]?.name ?? "");
  const [dealStage, setDealStage] = useState<Stage>("Lead");
  const [close, setClose] = useState(() => {
    const d = new Date();
    return `${d.getFullYear()}-12-31`;
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Apply the column the dialog was opened from (instead of an effect).
  const [prevStage, setPrevStage] = useState<Stage | null>(null);
  if (stage !== prevStage) {
    setPrevStage(stage);
    if (stage) {
      setDealStage(stage === "Won" ? "Negotiation" : stage);
      setError(null);
    }
  }

  const save = async () => {
    setBusy(true);
    setError(null);
    const match = clients.find((c) => c.name.toLowerCase() === client.trim().toLowerCase());
    try {
      const deal = await api.post<{ code: string; stage: Stage }>("/api/crm/deals", {
        clientId: match?.id,
        clientName: match ? undefined : client.trim(),
        title: title.trim() || "New opportunity",
        value: Number(value) || 0,
        stage: dealStage,
        ownerId: owners.find((o) => o.name === owner)?.id ?? null,
        expectedClose: close || null,
        source: "Manual",
      });
      setClient("");
      setTitle("");
      onSaved(deal.code, deal.stage);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={stage !== null}
      onClose={onClose}
      title="New deal"
      subtitle="Deals are won from the board; winning creates the contract, project and draft invoice"
      width={560}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" icon={Plus} disabled={!client.trim() || busy} onClick={save}>
            Create deal
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <Field label="Client" className="col-span-2" hint="Pick an existing client or type a new prospect name">
          <Input list="crm-client-options" value={client} onChange={(e) => setClient(e.target.value)} placeholder="e.g. Colombo Dockyard" />
          <datalist id="crm-client-options">
            {clients.map((c) => (
              <option key={c.id} value={c.name} />
            ))}
          </datalist>
        </Field>
        <Field label="Deal title" className="col-span-2">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="What are we selling?" />
        </Field>
        <Field label="Value (LKR)">
          <Input inputMode="numeric" value={value} onChange={(e) => setValue(e.target.value.replace(/[^0-9]/g, ""))} />
        </Field>
        <Field label="Expected close">
          <Input icon={Calendar} type="date" value={close} onChange={(e) => setClose(e.target.value)} />
        </Field>
        <Field label="Stage">
          <Select options={stages.filter((s) => s !== "Won")} value={dealStage} onChange={(e) => setDealStage(e.target.value as Stage)} />
        </Field>
        <Field label="Owner">
          <Select options={owners.map((o) => o.name)} value={owner} onChange={(e) => setOwner(e.target.value)} />
        </Field>
      </div>
      <FormError message={error} />
    </Dialog>
  );
}
