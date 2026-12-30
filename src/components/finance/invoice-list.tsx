"use client";

import { useMemo, useState } from "react";
import { Filter, MoreHorizontal, Users } from "lucide-react";
import { StatusBadge } from "@/components/domain/status";
import { ModuleTag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { LinkRow, Tabs } from "@/components/ui/interactive";
import { Cell2, TD, TH, THead, Table } from "@/components/ui/table";
import type { InvoiceSummary } from "@/lib/mock/finance";
import { cn, formatNumber } from "@/lib/utils";
import { DateRangePicker, MenuItem, DropdownButton, SelectMenu, ToolbarSearch } from "./dropdown";

const statusFilters = ["Any status", "Draft", "Sent", "Part paid", "Paid", "Overdue"];
const sourceFilters = ["Any source", "CRM", "Projects", "Manual"];

export function InvoiceList({
  invoices,
  tabs,
  dateRange,
  datePresets,
  totalOutstanding,
}: {
  invoices: InvoiceSummary[];
  tabs: { label: string; value: string; count: number }[];
  dateRange: string;
  datePresets: { label: string; value: string }[];
  totalOutstanding: string;
}) {
  const [tab, setTab] = useState("all");
  const [query, setQuery] = useState("");
  const [client, setClient] = useState("All");
  const [status, setStatus] = useState("Any status");
  const [source, setSource] = useState("Any source");
  const [page, setPage] = useState(1);

  const clients = useMemo(() => ["All", ...Array.from(new Set(invoices.map((i) => i.client)))], [invoices]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return invoices.filter((i) => {
      if (tab !== "all" && i.status !== tab) return false;
      if (status !== "Any status" && i.status !== status) return false;
      if (client !== "All" && i.client !== client) return false;
      if (source !== "Any source" && (i.source?.module ?? "Manual") !== source) return false;
      if (q && ![i.number, i.client, i.project].some((v) => v.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [invoices, tab, status, client, source, query]);

  const activeTab = tabs.find((t) => t.value === tab);
  const filtered = query !== "" || client !== "All" || status !== "Any status" || source !== "Any source";
  const total = filtered ? rows.length : (activeTab?.count ?? rows.length);
  const pages = Math.max(1, Math.ceil(total / 7));
  const extraFilters = (status !== "Any status" ? 1 : 0) + (source !== "Any source" ? 1 : 0);

  return (
    <>
      <Tabs
        items={tabs.map((t) => ({ label: t.label, value: t.value, count: t.count }))}
        value={tab}
        onChange={(v) => {
          setTab(v);
          setPage(1);
        }}
      />

      <Card className="gap-3.5 p-4">
        <div className="flex items-center justify-between gap-3">
          <ToolbarSearch value={query} onChange={setQuery} placeholder="Search by invoice number or client" className="w-[320px]" />
          <div className="flex items-center gap-2">
            <DropdownButton icon={Filter} size="sm" chevron={false} label={extraFilters ? `Filters (${extraFilters})` : "Filters"} panelClassName="w-[240px]">
              {() => (
                <>
                  <span className="px-2.5 pt-1.5 pb-1 text-[11px] font-semibold tracking-wide text-muted uppercase">Status</span>
                  {statusFilters.map((s) => (
                    <MenuItem key={s} selected={status === s} onClick={() => setStatus(s)}>
                      {s === "Part paid" ? "Partially paid" : s}
                    </MenuItem>
                  ))}
                  <span className="mt-1 border-t border-line px-2.5 pt-2.5 pb-1 text-[11px] font-semibold tracking-wide text-muted uppercase">Source</span>
                  {sourceFilters.map((s) => (
                    <MenuItem key={s} selected={source === s} onClick={() => setSource(s)}>
                      {s}
                    </MenuItem>
                  ))}
                </>
              )}
            </DropdownButton>
            <SelectMenu icon={Users} size="sm" prefix="Client" options={clients} value={client} onChange={setClient} />
            <DateRangePicker size="sm" defaultValue={dateRange} presets={datePresets} />
          </div>
        </div>

        <Table>
          <THead>
            <TH>Invoice</TH>
            <TH>Client / Project</TH>
            <TH>Issued</TH>
            <TH>Due</TH>
            <TH align="right">Amount (LKR)</TH>
            <TH>Source</TH>
            <TH>Status</TH>
            <TH className="w-12" />
          </THead>
          <tbody>
            {rows.map((i) => (
              <LinkRow key={i.id} href={`/finance/invoices/${i.id}`}>
                <TD className="font-semibold text-primary">{i.number}</TD>
                <TD>
                  <Cell2 title={i.client} sub={i.project} />
                </TD>
                <TD>{i.issued}</TD>
                <TD className={cn(i.status === "Overdue" && "font-semibold text-danger")}>{i.due}</TD>
                <TD align="right" className="font-bold text-ink tabular-nums">
                  {formatNumber(i.total, 2)}
                </TD>
                <TD>
                  {i.source ? (
                    <span className="flex items-center gap-1.5">
                      <ModuleTag>{i.source.module}</ModuleTag>
                      <span className="text-xs">{i.source.label}</span>
                    </span>
                  ) : (
                    <span className="text-xs">Manual</span>
                  )}
                </TD>
                <TD>
                  <StatusBadge status={i.status} />
                </TD>
                <TD align="center">
                  <MoreHorizontal className="mx-auto size-4 text-ink-2" />
                </TD>
              </LinkRow>
            ))}
            {rows.length === 0 && (
              <tr>
                <td colSpan={8} className="px-4 py-10 text-center text-[13px] text-muted">
                  No invoices match these filters.
                </td>
              </tr>
            )}
          </tbody>
        </Table>

        <div className="flex items-center justify-between gap-3">
          <span className="text-[13px] font-medium text-ink-2">
            Showing {rows.length === 0 ? 0 : 1}-{rows.length} of {total}
            <span className="mx-2 text-line-strong">|</span>
            Outstanding: {totalOutstanding}
          </span>
          <Pagination page={page} pages={pages} onChange={setPage} />
        </div>
      </Card>
    </>
  );
}

function Pagination({ page, pages, onChange }: { page: number; pages: number; onChange: (p: number) => void }) {
  const items: (number | "gap")[] = pages <= 5 ? Array.from({ length: pages }, (_, i) => i + 1) : [1, 2, 3, "gap", pages];
  const cls = "h-[29px] min-w-[30px] rounded-[8px] px-2.5 text-xs";
  return (
    <div className="flex items-center gap-1.5">
      <Button size="sm" className={cls} disabled={page === 1} onClick={() => onChange(page - 1)}>
        Prev
      </Button>
      {items.map((p, idx) =>
        p === "gap" ? (
          <span key={`gap-${idx}`} className={cn(cls, "inline-flex items-center border border-line bg-surface font-semibold text-muted")}>
            ...
          </span>
        ) : (
          <Button key={p} size="sm" variant={p === page ? "primary" : "secondary"} className={cls} onClick={() => onChange(p)}>
            {p}
          </Button>
        ),
      )}
      <Button size="sm" className={cls} disabled={page === pages} onClick={() => onChange(page + 1)}>
        Next
      </Button>
    </div>
  );
}
