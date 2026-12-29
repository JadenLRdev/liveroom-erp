"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, FileText, Filter } from "lucide-react";
import { StatusBadge } from "@/components/domain/status";
import { Tabs, LinkRow } from "@/components/ui/interactive";
import { Avatar, IconTile } from "@/components/ui/misc";
import { Cell2, TD, TH, THead, Table } from "@/components/ui/table";
import { api } from "@/lib/api-client";
import { cn, formatNumber } from "@/lib/utils";
import type { ContractRow, ProposalRow } from "@/server/crm/queries";
import { LinkChip, SearchBox, ToolSelect } from "./crm-ui";
import { useFlash } from "./flash";

type Tab = "Contracts" | "Proposals" | "Templates";

const proposalTone: Record<ProposalRow["status"], "neutral" | "info" | "success" | "danger" | "warning"> = {
  Draft: "neutral",
  Sent: "info",
  Accepted: "success",
  Rejected: "danger",
  Expired: "warning",
};

const statusOptions: Record<Tab, string[]> = {
  Contracts: ["All", "Signed", "Awaiting signature", "Draft", "Expired"],
  Proposals: ["All", "Draft", "Sent", "Accepted", "Rejected"],
  Templates: ["All"],
};

/** Next contract status offered as a one-click action. */
const NEXT_ACTION: Partial<Record<ContractRow["status"], { label: string; to: ContractRow["status"] }>> = {
  Draft: { label: "Send for signature", to: "Awaiting signature" },
  "Awaiting signature": { label: "Mark signed", to: "Signed" },
};

type ContractResult = { contract: { code: string }; automation: { project: { code: string } | null; invoice: { number: string } | null; milestones: number } | null };

export function DocumentsWorkspace({
  aside,
  contracts,
  proposals,
  templates,
  counts,
  canWrite,
  initialTab = "Contracts",
}: {
  aside: React.ReactNode;
  contracts: ContractRow[];
  proposals: ProposalRow[];
  templates: { name: string; desc: string; uses: number }[];
  counts: { contracts: number; proposals: number; templates: number };
  canWrite: boolean;
  initialTab?: Tab;
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>(initialTab);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("All");
  const [busyId, setBusyId] = useState<string | null>(null);
  const { node, flash, fail } = useFlash(4000);
  const q = query.trim().toLowerCase();

  const contractRows = contracts.filter((c) => (status === "All" || c.status === status) && (!q || `${c.code} ${c.title} ${c.client}`.toLowerCase().includes(q)));
  const proposalRows = proposals.filter((p) => (status === "All" || p.status === status) && (!q || `${p.code} ${p.title} ${p.client}`.toLowerCase().includes(q)));
  const templateRows = templates.filter((t) => !q || `${t.name} ${t.desc}`.toLowerCase().includes(q));

  const advance = async (c: ContractRow, to: ContractRow["status"]) => {
    setBusyId(c.id);
    try {
      const res = await api.patch<ContractResult>(`/api/crm/contracts/${c.id}`, { status: to });
      const a = res.automation;
      flash(
        a?.project
          ? `${c.code} signed - deal won, project ${a.project.code} and ${a.invoice ? `invoice ${a.invoice.number}` : `${a.milestones} billing milestones`} created`
          : `${c.code} moved to ${to}`,
      );
      router.refresh();
    } catch (err) {
      fail(err);
    } finally {
      setBusyId(null);
    }
  };

  return (
    <>
      <Tabs
        items={[
          { label: "Contracts", count: counts.contracts },
          { label: "Proposals", count: counts.proposals },
          { label: "Templates", count: counts.templates },
        ]}
        value={tab}
        onChange={(v) => {
          setTab(v as Tab);
          setStatus("All");
        }}
      />

      <div className="grid grid-cols-[1fr_330px] items-start gap-5">
        <div className="card flex flex-col gap-3.5 p-4">
          <div className="flex items-center justify-between gap-3">
            <SearchBox placeholder={tab === "Templates" ? "Search templates" : "Search documents"} value={query} onChange={setQuery} className="w-[260px]" />
            {tab !== "Templates" && <ToolSelect icon={Filter} label="Status" value={status} options={statusOptions[tab]} onChange={setStatus} />}
          </div>

          {tab === "Contracts" && (
            <Table>
              <THead>
                <TH>Contract</TH>
                <TH>Client</TH>
                <TH align="right">Value (LKR)</TH>
                <TH>Term</TH>
                <TH>Status</TH>
                <TH>Linked to</TH>
              </THead>
              <tbody>
                {contractRows.map((c) => {
                  const next = canWrite ? NEXT_ACTION[c.status] : undefined;
                  return (
                    <LinkRow key={c.code} href={c.dealId ? `/crm/deals/${c.dealId}` : "/crm/proposals"}>
                      <TD className="max-w-[150px] py-3">
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[13px] font-bold text-ink">{c.code}</span>
                          <span className="truncate text-xs font-normal text-muted">{c.title}</span>
                        </div>
                      </TD>
                      <TD>{c.client}</TD>
                      <TD align="right" className="font-bold text-ink tabular-nums">
                        {formatNumber(c.value)}
                      </TD>
                      <TD>
                        <div className="flex flex-col gap-0.5">
                          <span className="text-[13px] text-ink-2">{c.start}</span>
                          <span className="text-xs font-normal text-muted">to {c.end}</span>
                        </div>
                      </TD>
                      <TD>
                        <div className="flex flex-col items-start gap-1">
                          <StatusBadge status={c.status} />
                          {next && (
                            <button
                              type="button"
                              disabled={busyId === c.id}
                              onClick={(e) => {
                                e.stopPropagation();
                                void advance(c, next.to);
                              }}
                              className="text-[11px] font-semibold text-primary hover:underline disabled:opacity-50"
                            >
                              {next.label}
                            </button>
                          )}
                        </div>
                      </TD>
                      <TD>
                        {c.linked.type === "text" ? (
                          <span className={cn("text-xs", c.linked.tone === "danger" ? "font-semibold text-danger" : "text-muted")}>{c.linked.label}</span>
                        ) : (
                          <LinkChip chip={{ label: c.linked.label, href: c.linked.href, kind: c.linked.type }} stopPropagation />
                        )}
                      </TD>
                    </LinkRow>
                  );
                })}
                {contractRows.length === 0 && <EmptyRow cols={6} />}
              </tbody>
            </Table>
          )}

          {tab === "Proposals" && (
            <Table>
              <THead>
                <TH>Proposal</TH>
                <TH>Client</TH>
                <TH align="right">Value (LKR)</TH>
                <TH>Valid until</TH>
                <TH>Owner</TH>
                <TH>Status</TH>
              </THead>
              <tbody>
                {proposalRows.map((p) => (
                  <LinkRow key={p.code} href={`/crm/proposals/new?id=${p.id}`}>
                    <TD className="max-w-[170px] py-3">
                      <div className="flex flex-col gap-0.5">
                        <span className="text-[13px] font-bold text-ink">
                          {p.code} <span className="font-medium text-muted">| {p.version}</span>
                        </span>
                        <span className="truncate text-xs font-normal text-muted">{p.title}</span>
                      </div>
                    </TD>
                    <TD>{p.client}</TD>
                    <TD align="right" className="font-bold text-ink tabular-nums">
                      {formatNumber(p.value)}
                    </TD>
                    <TD>{p.validUntil}</TD>
                    <TD>
                      <span title={p.owner}>
                        <Avatar name={p.owner} size={26} />
                      </span>
                    </TD>
                    <TD>
                      <StatusBadge status={p.status} tone={proposalTone[p.status]} />
                    </TD>
                  </LinkRow>
                ))}
                {proposalRows.length === 0 && <EmptyRow cols={6} />}
              </tbody>
            </Table>
          )}

          {tab === "Templates" && (
            <div className="grid grid-cols-2 gap-3">
              {templateRows.map((t) => (
                <Link
                  key={t.name}
                  href={`/crm/proposals/new?template=${encodeURIComponent(t.name)}`}
                  className="group flex items-start gap-3 rounded-control border border-line p-3.5 transition-colors hover:bg-subtle"
                >
                  <IconTile icon={FileText} size={34} />
                  <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="text-[13px] font-semibold text-ink">{t.name}</span>
                    <span className="text-xs text-muted">{t.desc}</span>
                    <span className="mt-1 text-[11px] text-muted">Used {t.uses} times</span>
                  </span>
                  <ArrowRight className="size-4 text-muted group-hover:text-primary" />
                </Link>
              ))}
            </div>
          )}
        </div>

        {aside}
      </div>
      {node}
    </>
  );
}

function EmptyRow({ cols }: { cols: number }) {
  return (
    <tr>
      <td colSpan={cols} className="px-4 py-10 text-center text-[13px] text-muted">
        No documents match these filters.
      </td>
    </tr>
  );
}
