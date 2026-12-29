"use client";

import { createContext, useContext, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Briefcase, Building2, Calendar, Check, Clock, CopyPlus, Download, Eye, FileText, Flag, Maximize2, Plus, Save, Send, Trash2, X } from "lucide-react";
import { StatusBadge } from "@/components/domain/status";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Dialog } from "@/components/ui/interactive";
import { StatRow } from "@/components/ui/misc";
import { TH, THead, Table } from "@/components/ui/table";
import { api } from "@/lib/api-client";
import { cn, fmtDate, formatNumber } from "@/lib/utils";
import { billingTypes, milestonePresets, rateCard, templateLines, type LineItem, type LineType } from "@/lib/mock/crm";
import type { ProposalEditorData } from "@/server/crm/queries";
import { proposalTotals } from "@/server/crm/totals";
import { useFlash } from "./flash";

type Details = {
  clientId: string;
  dealId: string;
  validUntil: string;
  billing: string;
  paymentTerms: string;
  discountPct: number;
  vatPct: number;
};

type Totals = { subtotal: number; discount: number; vat: number; total: number };
type Status = "Draft" | "Sent" | "Accepted" | "Rejected" | "Expired";

type ProposalState = {
  data: ProposalEditorData;
  details: Details;
  setDetail: <K extends keyof Details>(key: K, value: Details[K]) => void;
  lines: LineItem[];
  addLines: (items: Omit<LineItem, "id">[]) => void;
  updateLine: (id: string, patch: Partial<LineItem>) => void;
  removeLine: (id: string) => void;
  totals: Totals;
  reference: string;
  clientName: string;
  dealLabel: string;
  preparedBy: string;
  status: Status;
  editable: boolean;
  canWrite: boolean;
  busy: boolean;
  openPreview: () => void;
  save: () => Promise<string | null>;
  send: () => Promise<void>;
  downloadPdf: () => Promise<void>;
  newVersion: () => Promise<void>;
  decide: (status: "Accepted" | "Rejected") => Promise<void>;
};

const ProposalContext = createContext<ProposalState | null>(null);

function useProposal() {
  const ctx = useContext(ProposalContext);
  if (!ctx) throw new Error("useProposal must be used inside <ProposalProvider>");
  return ctx;
}

const money = (n: number) => formatNumber(n, 2);
const lineTypes: LineType[] = ["Service", "Licence", "Milestone"];
const DEFAULT_TERMS = "Payment terms: 30% on signing, 40% on UAT sign-off, 30% on go-live.";
const plus30 = () => {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().slice(0, 10);
};

export function ProposalProvider({
  data,
  canWrite,
  userName,
  template,
  children,
}: {
  data: ProposalEditorData;
  canWrite: boolean;
  userName: string;
  template?: string;
  children: React.ReactNode;
}) {
  const router = useRouter();
  const p = data.proposal;
  const firstDeal = data.deals.find((d) => d.id === data.defaultDealId) ?? data.deals[0];
  const [id, setId] = useState<string | null>(p?.id ?? null);
  const [details, setDetails] = useState<Details>({
    clientId: firstDeal?.clientId ?? "",
    dealId: firstDeal?.id ?? "",
    validUntil: p?.validUntil || plus30(),
    billing: p?.billingType || billingTypes[0]!,
    paymentTerms: p?.paymentTerms ?? DEFAULT_TERMS,
    discountPct: p?.discountPct ?? 0,
    vatPct: p?.vatPct ?? 18,
  });
  const nextId = useRef(1);
  const withId = (items: Omit<LineItem, "id">[]) => items.map((i) => ({ ...i, id: `li-${nextId.current++}` }));
  const [lines, setLines] = useState<LineItem[]>(() => withId(p ? data.items : template ? templateLines : []));
  const [dirty, setDirty] = useState(!p);
  const [busy, setBusy] = useState(false);
  const [previewOpen, setPreviewOpen] = useState(false);
  const { node, flash, fail } = useFlash(3200);

  const status: Status = p?.status ?? "Draft";
  const editable = canWrite && status === "Draft";
  const deal = data.deals.find((d) => d.id === details.dealId);
  const client = data.clients.find((c) => c.id === details.clientId);
  const reference = p ? `${p.code} | v${p.version}` : (deal?.nextReference ?? "Choose a deal");
  const totals = useMemo<Totals>(() => proposalTotals(lines, details.discountPct, details.vatPct), [lines, details.discountPct, details.vatPct]);

  const touch = () => setDirty(true);
  const payload = () => ({
    dealId: details.dealId,
    title: deal?.title,
    validUntil: details.validUntil || null,
    billingType: details.billing,
    discountPct: details.discountPct,
    vatPct: details.vatPct,
    paymentTerms: details.paymentTerms,
    items: lines.map(({ description, type, qty, rate }) => ({ description: description.trim() || "Line item", type, qty, rate })),
  });

  /** Creates or updates the draft; returns the proposal id. */
  const persist = async (): Promise<string> => {
    if (id && !dirty) return id;
    if (!details.dealId) throw new Error("Choose a deal for this proposal");
    if (id) {
      const { dealId, ...rest } = payload();
      await api.patch(`/api/crm/proposals/${id}`, dealId === p?.dealId ? rest : { ...rest, dealId });
      setDirty(false);
      return id;
    }
    const row = await api.post<{ id: string; code: string; version: number }>("/api/crm/proposals", payload());
    setId(row.id);
    setDirty(false);
    return row.id;
  };

  const act = async (fn: () => Promise<void>) => {
    setBusy(true);
    try {
      await fn();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  const value: ProposalState = {
    data,
    details,
    setDetail: (key, v) => {
      touch();
      setDetails((d) => {
        if (key === "clientId") {
          const first = data.deals.find((x) => x.clientId === v);
          return { ...d, clientId: v as string, dealId: first?.id ?? "" };
        }
        return { ...d, [key]: v };
      });
    },
    lines,
    addLines: (items) => {
      touch();
      setLines((ls) => [...ls, ...withId(items)]);
    },
    updateLine: (lineId, patch) => {
      touch();
      setLines((ls) => ls.map((l) => (l.id === lineId ? { ...l, ...patch } : l)));
    },
    removeLine: (lineId) => {
      touch();
      setLines((ls) => ls.filter((l) => l.id !== lineId));
    },
    totals,
    reference,
    clientName: client?.legalName || client?.name || "Client",
    dealLabel: deal ? `${deal.code} ${deal.title}` : "",
    preparedBy: p?.preparedBy || userName,
    status,
    editable,
    canWrite,
    busy,
    openPreview: () => setPreviewOpen(true),
    save: async () => {
      let saved: string | null = null;
      await act(async () => {
        const wasNew = !id;
        saved = await persist();
        flash(`Draft ${reference.replace(" | ", " ")} saved`);
        if (wasNew) router.replace(`/crm/proposals/new?id=${saved}`);
        else router.refresh();
      });
      return saved;
    },
    send: () =>
      act(async () => {
        const pid = await persist();
        const res = await api.post<{ sentTo: string | null }>(`/api/crm/proposals/${pid}/send`);
        flash(`Proposal sent to ${client?.name ?? "the client"}${res.sentTo ? ` (${res.sentTo})` : ""}`);
        if (!p) router.replace(`/crm/proposals/new?id=${pid}`);
        else router.refresh();
      }),
    downloadPdf: () =>
      act(async () => {
        const pid = editable ? await persist() : id;
        if (!pid) throw new Error("Save the proposal first");
        const a = document.createElement("a");
        a.href = `/api/crm/proposals/${pid}/pdf`;
        a.download = `${reference.replace(" | ", "-")}.pdf`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        if (!p) router.replace(`/crm/proposals/new?id=${pid}`);
      }),
    newVersion: () =>
      act(async () => {
        if (!id) return;
        const row = await api.post<{ id: string; version: number }>(`/api/crm/proposals/${id}/versions`);
        flash(`Version v${row.version} created as a draft`);
        router.push(`/crm/proposals/new?id=${row.id}`);
      }),
    decide: (s) =>
      act(async () => {
        if (!id) return;
        await api.patch(`/api/crm/proposals/${id}`, { status: s });
        flash(s === "Accepted" ? "Proposal accepted - mark the deal as won to start the project" : "Proposal marked as rejected");
        router.refresh();
      }),
  };

  const doc = <ProposalDocument />;
  return (
    <ProposalContext.Provider value={value}>
      {children}
      <Dialog
        open={previewOpen}
        onClose={() => setPreviewOpen(false)}
        title="Proposal preview"
        subtitle={`${reference} | ${value.clientName}`}
        width={700}
        footer={
          <>
            <Button onClick={() => setPreviewOpen(false)}>Close</Button>
            <Button variant="primary" icon={Download} disabled={busy} onClick={() => void value.downloadPdf()}>
              Download PDF
            </Button>
          </>
        }
      >
        <div className="flex justify-center rounded-control bg-subtle p-5">
          <div className="shadow-card">{doc}</div>
        </div>
      </Dialog>
      {node}
    </ProposalContext.Provider>
  );
}

export function ProposalHeaderBadge() {
  const { status } = useProposal();
  return <StatusBadge status={status} tone={status === "Sent" ? "info" : status === "Draft" ? "neutral" : undefined} />;
}

export function ProposalActions() {
  const { status, canWrite, editable, busy, data, openPreview, save, send, newVersion, decide } = useProposal();
  if (editable) {
    return (
      <>
        <Button icon={Save} disabled={busy} onClick={() => void save()}>
          Save draft
        </Button>
        <Button icon={Eye} onClick={openPreview}>
          Preview PDF
        </Button>
        <Button variant="primary" icon={Send} disabled={busy} onClick={() => void send()}>
          Send to client
        </Button>
      </>
    );
  }
  return (
    <>
      <Button icon={Eye} onClick={openPreview}>
        Preview PDF
      </Button>
      {canWrite && status !== "Accepted" && (
        <Button icon={CopyPlus} disabled={busy} onClick={() => void newVersion()}>
          New version
        </Button>
      )}
      {canWrite && status === "Sent" && (
        <>
          <Button icon={X} disabled={busy} onClick={() => void decide("Rejected")}>
            Mark rejected
          </Button>
          <Button variant="primary" icon={Check} disabled={busy} onClick={() => void decide("Accepted")}>
            Mark accepted
          </Button>
        </>
      )}
      {status === "Accepted" && data.proposal && (
        <Button variant="primary" icon={Briefcase} href={`/crm/deals/${data.proposal.dealId}`}>
          Open deal
        </Button>
      )}
    </>
  );
}

export function ProposalWorkspace() {
  const { data, details, setDetail, lines, addLines, updateLine, removeLine, totals, openPreview, downloadPdf, reference, preparedBy, editable, busy } = useProposal();
  const clientDeals = data.deals.filter((d) => d.clientId === details.clientId);
  const dealLabel = (d: { code: string; title: string }) => `${d.code} ${d.title}`;
  const billingOptions = billingTypes.includes(details.billing) ? billingTypes : [details.billing, ...billingTypes];
  const versions = data.versions;

  return (
    <div className="grid grid-cols-[1fr_340px] items-start gap-5">
      <div className="flex flex-col gap-5">
        <Card>
          <CardHeader
            title="Proposal details"
            subtitle={editable ? undefined : "Sent proposals are locked - create a new version to change them"}
            action={
              versions.length > 1 ? (
                <span className="flex items-center gap-1.5 text-xs font-medium text-muted">
                  Versions:
                  {versions.map((v) => (
                    <Link
                      key={v.id}
                      href={`/crm/proposals/new?id=${v.id}`}
                      className={cn("rounded-[6px] px-1.5 py-0.5 font-semibold", v.id === data.proposal?.id ? "bg-primary-softer text-primary" : "hover:text-primary")}
                      title={v.status}
                    >
                      v{v.version}
                    </Link>
                  ))}
                </span>
              ) : undefined
            }
          />
          <fieldset disabled={!editable} className="grid grid-cols-2 gap-x-3 gap-y-4">
            <Field label="Client">
              <Select
                icon={Building2}
                options={data.clients.map((c) => c.legalName || c.name)}
                value={data.clients.find((c) => c.id === details.clientId)?.legalName || data.clients.find((c) => c.id === details.clientId)?.name || ""}
                onChange={(e) => {
                  const c = data.clients.find((x) => (x.legalName || x.name) === e.target.value);
                  if (c) setDetail("clientId", c.id);
                }}
              />
            </Field>
            <Field label="Deal">
              <Select
                icon={Briefcase}
                options={clientDeals.map(dealLabel)}
                value={clientDeals.find((d) => d.id === details.dealId) ? dealLabel(clientDeals.find((d) => d.id === details.dealId)!) : ""}
                onChange={(e) => {
                  const d = clientDeals.find((x) => dealLabel(x) === e.target.value);
                  if (d) setDetail("dealId", d.id);
                }}
              />
            </Field>
            <Field label="Proposal no. / version">
              <Input value={reference} readOnly />
            </Field>
            <Field label="Valid until">
              <Input icon={Calendar} type="date" value={details.validUntil} onChange={(e) => setDetail("validUntil", e.target.value)} />
            </Field>
            <Field label="Billing type">
              <Select options={billingOptions} value={details.billing} onChange={(e) => setDetail("billing", e.target.value)} />
            </Field>
            <Field label="Prepared by">
              <Input value={preparedBy} readOnly />
            </Field>
            <Field label="Payment terms" className="col-span-2">
              <Textarea value={details.paymentTerms} onChange={(e) => setDetail("paymentTerms", e.target.value)} className="min-h-[64px]" />
            </Field>
          </fieldset>
        </Card>

        <Card>
          <CardHeader title="Quote line items" subtitle="Services, licences and support included in this quote" />
          {editable && (
            <div className="flex flex-wrap gap-2">
              <Button variant="soft" icon={Clock} onClick={() => addLines(rateCard)}>
                From rate card
              </Button>
              <Button variant="soft" icon={Flag} onClick={() => addLines(milestonePresets)}>
                Add milestone
              </Button>
              <Button variant="soft" icon={FileText} onClick={() => addLines(templateLines)}>
                From template
              </Button>
            </div>
          )}
          <Table>
            <THead>
              <TH>Description</TH>
              <TH>Type</TH>
              <TH align="right">Qty</TH>
              <TH align="right">Rate</TH>
              <TH align="right">Amount</TH>
              <TH className="w-10" />
            </THead>
            <tbody>
              {lines.map((l) => (
                <tr key={l.id} className="group border-b border-line">
                  <td className="py-1.5 pr-2 pl-2">
                    <input
                      aria-label="Description"
                      value={l.description}
                      disabled={!editable}
                      onChange={(e) => updateLine(l.id, { description: e.target.value })}
                      className="h-9 w-full min-w-[220px] rounded-[8px] border border-transparent bg-transparent px-2 text-[13px] font-semibold text-ink outline-none hover:border-line focus:border-primary focus:bg-surface disabled:hover:border-transparent"
                    />
                  </td>
                  <td className="px-2 py-1.5">
                    <select
                      aria-label="Type"
                      value={l.type}
                      disabled={!editable}
                      onChange={(e) => updateLine(l.id, { type: e.target.value as LineType })}
                      className="h-[22px] cursor-pointer appearance-none rounded-[6px] border border-line bg-primary-softer px-2 text-[11px] font-semibold text-primary outline-none focus:border-primary"
                    >
                      {lineTypes.map((t) => (
                        <option key={t}>{t}</option>
                      ))}
                    </select>
                  </td>
                  <td className="px-1 py-1.5">
                    <NumberCell value={l.qty} disabled={!editable} onChange={(qty) => updateLine(l.id, { qty })} className="w-14" label="Quantity" />
                  </td>
                  <td className="px-1 py-1.5">
                    <NumberCell value={l.rate} disabled={!editable} onChange={(rate) => updateLine(l.id, { rate })} className="w-[104px]" label="Rate" format />
                  </td>
                  <td className="px-4 py-1.5 text-right text-[13px] font-bold whitespace-nowrap text-ink tabular-nums">{formatNumber(l.qty * l.rate)}</td>
                  <td className="py-1.5 pr-2 text-center">
                    {editable && (
                      <button
                        type="button"
                        aria-label={`Remove ${l.description}`}
                        onClick={() => removeLine(l.id)}
                        className="rounded-md p-1.5 text-muted opacity-0 transition-opacity group-hover:opacity-100 hover:bg-danger-soft hover:text-danger focus:opacity-100"
                      >
                        <Trash2 className="size-4" />
                      </button>
                    )}
                  </td>
                </tr>
              ))}
              {lines.length === 0 && (
                <tr className="border-b border-line">
                  <td colSpan={6} className="px-4 py-6 text-center text-[13px] text-muted">
                    No line items yet - add one below or import from the rate card.
                  </td>
                </tr>
              )}
              {editable && (
                <tr>
                  <td colSpan={6} className="px-4 py-2.5">
                    <button
                      type="button"
                      onClick={() => addLines([{ description: "New line item", type: "Service", qty: 1, rate: 0 }])}
                      className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:underline"
                    >
                      <Plus className="size-3.5" /> Add line item
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card>
      </div>

      <div className="flex flex-col gap-4">
        <Card className="gap-3">
          <CardHeader title="Quote summary" />
          <div className="flex flex-col gap-2.5">
            <StatRow label="Subtotal" value={money(totals.subtotal)} />
            <StatRow
              label={
                <span className="flex items-center gap-1">
                  Discount (<PctInput value={details.discountPct} disabled={!editable} onChange={(v) => setDetail("discountPct", v)} label="Discount percent" />
                  %)
                </span>
              }
              value={money(totals.discount)}
            />
            <StatRow
              label={
                <span className="flex items-center gap-1">
                  VAT (<PctInput value={details.vatPct} disabled={!editable} onChange={(v) => setDetail("vatPct", v)} label="VAT percent" />
                  %)
                </span>
              }
              value={money(totals.vat)}
            />
          </div>
          <div className="flex items-center justify-between rounded-control bg-primary-strong px-3.5 py-3.5 text-ink">
            <span className="text-[13px] font-semibold">Total (LKR)</span>
            <span className="text-xl font-extrabold tabular-nums">{money(totals.total)}</span>
          </div>
        </Card>

        <Card className="gap-3">
          <CardHeader title="PDF preview" subtitle="Live preview of what the client receives" action={<span className="text-xs font-medium text-muted">Page 1 of 1</span>} />
          <button
            type="button"
            onClick={openPreview}
            aria-label="Open full screen preview"
            className="flex justify-center rounded-control bg-subtle px-3 py-4 transition-colors hover:bg-primary-softer"
          >
            <ScaledDocument scale={0.45}>
              <ProposalDocument />
            </ScaledDocument>
          </button>
          <div className="flex items-center gap-2">
            <Button size="sm" icon={Download} disabled={busy} onClick={() => void downloadPdf()}>
              Download PDF
            </Button>
            <Button size="sm" icon={Maximize2} onClick={openPreview}>
              Full screen
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}

function PctInput({ value, onChange, disabled, label }: { value: number; onChange: (v: number) => void; disabled?: boolean; label: string }) {
  return (
    <input
      aria-label={label}
      inputMode="decimal"
      value={String(value)}
      disabled={disabled}
      onChange={(e) => onChange(Math.min(100, Number(e.target.value.replace(/[^0-9.]/g, "")) || 0))}
      className="h-6 w-10 rounded-[6px] border border-line bg-surface px-1 text-center text-[13px] font-semibold text-ink tabular-nums outline-none focus:border-primary disabled:border-transparent disabled:bg-transparent"
    />
  );
}

function NumberCell({
  value,
  onChange,
  className,
  label,
  format,
  disabled,
}: {
  value: number;
  onChange: (v: number) => void;
  className?: string;
  label: string;
  format?: boolean;
  disabled?: boolean;
}) {
  const [editing, setEditing] = useState(false);
  return (
    <input
      aria-label={label}
      inputMode="numeric"
      disabled={disabled}
      value={editing || !format ? String(value) : formatNumber(value)}
      onFocus={() => setEditing(true)}
      onBlur={() => setEditing(false)}
      onChange={(e) => onChange(Number(e.target.value.replace(/[^0-9.]/g, "")) || 0)}
      className={cn(
        "ml-auto block h-9 rounded-[8px] border border-transparent bg-transparent px-2 text-right text-[13px] font-medium text-ink-2 tabular-nums outline-none hover:border-line focus:border-primary focus:bg-surface disabled:hover:border-transparent",
        className,
      )}
    />
  );
}

const A4 = { width: 595, height: 842 };

function ScaledDocument({ scale, children }: { scale: number; children: React.ReactNode }) {
  return (
    <div className="overflow-hidden rounded-[4px] bg-white shadow-card" style={{ width: A4.width * scale, height: A4.height * scale }}>
      <div style={{ width: A4.width, transform: `scale(${scale})`, transformOrigin: "top left" }}>{children}</div>
    </div>
  );
}

/** A4 proposal page rendered at 595px wide; the downloadable PDF is generated on the server with the same layout. */
function ProposalDocument() {
  const { details, lines, totals, reference, clientName, dealLabel, preparedBy } = useProposal();
  const dealTitle = dealLabel.replace(/^DL-\d+\s*/, "");
  return (
    <div className="flex flex-col gap-6 bg-white px-11 py-10 text-left text-ink" style={{ width: A4.width, minHeight: A4.height }}>
      <div className="flex items-start justify-between">
        <div className="flex items-center gap-2.5">
          <span className="flex size-9 items-center justify-center rounded-[9px] bg-gradient-to-br from-[#f9a865] to-primary-strong text-[13px] font-extrabold text-ink">LR</span>
          <span className="flex flex-col">
            <span className="text-[15px] leading-[18px] font-bold">LiveroomOne</span>
            <span className="text-[10px] text-muted">Liveroom Technologies</span>
          </span>
        </div>
        <div className="flex flex-col items-end">
          <span className="text-xl font-extrabold tracking-wide">PROPOSAL</span>
          <span className="text-[11px] text-muted">{reference}</span>
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-[9px] font-semibold tracking-wider text-muted uppercase">Prepared for</span>
        <span className="text-[15px] font-bold">{clientName}</span>
        <span className="text-[11px] text-ink-2">
          {dealTitle} | Valid until {fmtDate(details.validUntil)}
        </span>
      </div>

      <div className="flex flex-col">
        <div className="flex justify-between border-b-2 border-ink pb-1.5 text-[9px] font-bold tracking-wider uppercase">
          <span>Item</span>
          <span>Amount (LKR)</span>
        </div>
        {lines.map((l) => (
          <div key={l.id} className="flex justify-between gap-4 border-b border-line py-2 text-[11px]">
            <span>
              {l.description}
              {l.qty > 1 && (
                <span className="text-muted">
                  {" "}
                  ({l.qty} x {formatNumber(l.rate)})
                </span>
              )}
            </span>
            <span className="font-semibold tabular-nums">{formatNumber(l.qty * l.rate)}</span>
          </div>
        ))}
      </div>

      <div className="ml-auto flex w-[250px] flex-col gap-1.5 text-[11px]">
        <div className="flex justify-between">
          <span className="text-ink-2">Subtotal</span>
          <span className="tabular-nums">{money(totals.subtotal)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-ink-2">Discount ({details.discountPct}%)</span>
          <span className="tabular-nums">-{money(totals.discount)}</span>
        </div>
        <div className="flex justify-between">
          <span className="text-ink-2">VAT ({details.vatPct}%)</span>
          <span className="tabular-nums">{money(totals.vat)}</span>
        </div>
        <div className="mt-1 flex justify-between rounded-[4px] bg-subtle px-2 py-1.5 text-xs font-bold">
          <span>Total (LKR)</span>
          <span className="tabular-nums">{money(totals.total)}</span>
        </div>
      </div>

      <p className="text-[10px] leading-[15px] text-ink-2">
        {details.paymentTerms} Billing: {details.billing}. Prepared by {preparedBy}.
      </p>

      <div className="mt-auto grid grid-cols-2 gap-10 pt-10 text-[10px] text-muted">
        <div className="border-t border-line-strong pt-1.5">Client signature &amp; date</div>
        <div className="border-t border-line-strong pt-1.5">For Liveroom Technologies</div>
      </div>
    </div>
  );
}
