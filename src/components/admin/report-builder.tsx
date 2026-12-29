"use client";

import { useMemo, useState } from "react";
import { Calendar, Check, Database, Download, Plus, X } from "lucide-react";
import { DonutChart, SimpleLineChart, chartColors } from "@/components/charts";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { Segmented } from "@/components/ui/interactive";
import { LegendDot } from "@/components/ui/misc";
import { TD, TH, THead, TR, Table } from "@/components/ui/table";
import {
  builderDataSources,
  builderDatasets,
  builderDateRanges,
  builderGroupBy,
  builderMeasures,
  defaultBuilderFilters,
  extraBuilderFilters,
  type BuilderFilter,
  type BuilderGroupBy,
  type BuilderMeasureKey,
  type BuilderRow,
  type ModuleName,
} from "@/lib/mock/admin";
import { cn, formatNumber } from "@/lib/utils";
import { toast } from "./toast";

type Viz = "Table" | "Bar" | "Line" | "Pie";

const pieColors = [chartColors.orange, chartColors.dark, chartColors.blue, chartColors.grey, chartColors.greyLight];
const linkedRecords: Partial<Record<ModuleName, string>> = { Projects: "5 projects", Inventory: "12 assets" };

function compactLKR(v: number) {
  return `LKR ${(v / 1_000_000).toFixed(1)}M`;
}

function scaleRows(rows: BuilderRow[], factor: number): BuilderRow[] {
  if (factor === 1) return rows;
  const round = (v: number) => Math.round((v * factor) / 100_000) * 100_000;
  return rows.map((r) => {
    const paid = round(r.paid);
    const outstanding = round(r.outstanding);
    return { ...r, invoices: Math.max(1, Math.round(r.invoices * factor)), paid, outstanding, total: paid + outstanding };
  });
}

export function ReportBuilder() {
  const [name, setName] = useState("Q3 revenue by client");
  const [sources, setSources] = useState<ModuleName[]>(["Finance", "CRM"]);
  const [range, setRange] = useState(builderDateRanges[0]!.label);
  const [filters, setFilters] = useState<BuilderFilter[]>(defaultBuilderFilters);
  const [groupBy, setGroupBy] = useState<BuilderGroupBy>("Client");
  const [measureLabel, setMeasureLabel] = useState<string>(builderMeasures[0].label);
  const [viz, setViz] = useState<Viz>("Bar");

  const measure: BuilderMeasureKey = builderMeasures.find((m) => m.label === measureLabel)?.key ?? "total";
  const hasFinance = sources.includes("Finance");
  const filterPool = [...defaultBuilderFilters, ...extraBuilderFilters].filter((f) => !filters.some((x) => x.id === f.id));

  const rows = useMemo(() => {
    const base = builderDateRanges.find((r) => r.label === range)?.invoices ?? 66;
    const keep = Math.max(0.05, 1 - filters.reduce((sum, f) => sum + f.exclude, 0));
    const dataset = builderDatasets[groupBy];
    const baseCount = dataset.reduce((s, r) => s + r.invoices, 0);
    return scaleRows(dataset, (base * keep) / baseCount);
  }, [range, filters, groupBy]);

  const totals = rows.reduce(
    (t, r) => ({ invoices: t.invoices + r.invoices, paid: t.paid + r.paid, outstanding: t.outstanding + r.outstanding, total: t.total + r.total }),
    { invoices: 0, paid: 0, outstanding: 0, total: 0 },
  );
  const max = Math.max(...rows.map((r) => r[measure]), 1);
  const fmt = (v: number) => (measure === "invoices" ? formatNumber(v) : compactLKR(v));

  const subtitle = [
    name.trim() || "Untitled report",
    range,
    hasFinance ? `${totals.invoices} invoices` : null,
    ...sources.map((s) => linkedRecords[s]).filter(Boolean),
  ]
    .filter(Boolean)
    .join("  |  ");

  const toggleSource = (s: ModuleName) =>
    setSources((cur) => (cur.includes(s) ? (cur.length > 1 ? cur.filter((x) => x !== s) : cur) : [...cur, s]));

  return (
    <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[360px_minmax(0,1fr)]">
      <Card className="gap-[18px]">
        <CardHeader title="Report setup" subtitle="Pick data, filters and how to show it" />

        <Field label="Report name">
          <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="Untitled report" />
        </Field>

        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-semibold text-ink">Data sources</span>
          <div className="flex flex-wrap gap-1.5">
            {builderDataSources.map((s) => {
              const active = sources.includes(s);
              return (
                <button
                  key={s}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleSource(s)}
                  className={cn(
                    "inline-flex h-[29px] items-center gap-1.5 rounded-full border px-3 text-xs font-semibold transition-colors",
                    active ? "border-primary bg-primary-softer text-primary" : "border-line bg-surface text-ink-2 hover:bg-subtle",
                  )}
                >
                  {active && <Check className="size-3.5" strokeWidth={2.4} />}
                  {s}
                </button>
              );
            })}
          </div>
        </div>

        <Field label="Date range">
          <Select icon={Calendar} options={builderDateRanges.map((r) => r.label)} value={range} onChange={(e) => setRange(e.target.value)} />
        </Field>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span className="text-[13px] font-semibold text-ink">Filters</span>
            {filters.length > 0 && (
              <button type="button" onClick={() => setFilters([])} className="text-xs font-semibold text-muted hover:text-ink">
                Clear all
              </button>
            )}
          </div>
          {filters.map((f) => (
            <div key={f.id} className="flex h-[30px] items-center justify-between gap-2 rounded-[8px] border border-line bg-subtle pr-1.5 pl-2.5 text-xs">
              <span className="flex min-w-0 items-center gap-1.5 truncate">
                <span className="font-semibold text-ink">{f.field}</span>
                <span className="text-muted">{f.op}</span>
                <span className="truncate font-semibold text-primary">{f.value}</span>
              </span>
              <button
                type="button"
                aria-label={`Remove ${f.field} filter`}
                onClick={() => setFilters((cur) => cur.filter((x) => x.id !== f.id))}
                className="rounded p-0.5 text-muted hover:bg-line hover:text-ink"
              >
                <X className="size-3.5" />
              </button>
            </div>
          ))}
          {filters.length === 0 && <p className="text-xs text-muted">No filters - every invoice in the date range is included.</p>}
          <button
            type="button"
            disabled={filterPool.length === 0}
            onClick={() => filterPool[0] && setFilters((cur) => [...cur, filterPool[0]!])}
            className="inline-flex w-fit items-center gap-1.5 text-[13px] font-semibold text-primary hover:underline disabled:pointer-events-none disabled:opacity-40"
          >
            <Plus className="size-4" />
            Add filter
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          <Field label="Group by">
            <Select options={[...builderGroupBy]} value={groupBy} onChange={(e) => setGroupBy(e.target.value as BuilderGroupBy)} />
          </Field>
          <Field label="Measure">
            <Select options={builderMeasures.map((m) => m.label)} value={measureLabel} onChange={(e) => setMeasureLabel(e.target.value)} />
          </Field>
        </div>

        <div className="flex flex-col gap-2">
          <span className="text-[13px] font-semibold text-ink">Visualisation</span>
          <Segmented stretch items={[{ label: "Table" }, { label: "Bar" }, { label: "Line" }, { label: "Pie" }]} value={viz} onChange={(v) => setViz(v as Viz)} />
        </div>
      </Card>

      <Card>
        <CardHeader
          title="Preview"
          subtitle={subtitle}
          action={
            <div className="flex gap-2">
              <Button icon={Download} size="sm" className="h-9" onClick={() => toast(`Exporting "${name || "Untitled report"}" as PDF...`)}>
                Export PDF
              </Button>
              <Button icon={Download} size="sm" className="h-9" onClick={() => toast(`Exporting "${name || "Untitled report"}" as Excel...`)}>
                Export Excel
              </Button>
            </div>
          }
        />

        {!hasFinance ? (
          <div className="flex flex-col items-center gap-2 rounded-control border border-dashed border-line-strong bg-subtle px-6 py-14 text-center">
            <Database className="size-6 text-muted" />
            <p className="text-sm font-semibold text-ink">Invoice data comes from Finance</p>
            <p className="max-w-[340px] text-xs text-muted">Add the Finance data source to report on invoice totals, payments and outstanding balances.</p>
            <Button size="sm" variant="soft" className="mt-1" onClick={() => toggleSource("Finance")}>
              Add Finance
            </Button>
          </div>
        ) : (
          <>
            {viz === "Bar" && (
              <div className="flex flex-col gap-3 rounded-control bg-subtle px-4 py-4">
                {rows.map((r) => (
                  <div key={r.label} className="grid grid-cols-[140px_1fr_80px] items-center gap-3">
                    <span className="truncate text-xs font-medium text-ink-2">{r.label}</span>
                    <div className="h-3.5">
                      <div className="h-full rounded-[4px] bg-primary-strong transition-all" style={{ width: `${(r[measure] / max) * 100}%` }} />
                    </div>
                    <span className="text-right text-xs font-bold text-ink tabular-nums">{fmt(r[measure])}</span>
                  </div>
                ))}
              </div>
            )}

            {viz === "Line" && (
              <div className="rounded-control bg-subtle px-2 pt-3 pb-1">
                <SimpleLineChart
                  data={rows.map((r) => ({ label: r.label, value: measure === "invoices" ? r.invoices : +(r[measure] / 1_000_000).toFixed(2) }))}
                  xKey="label"
                  height={190}
                  series={[{ key: "value", label: measure === "invoices" ? "Invoices" : `${measureLabel} (LKR M)`, color: chartColors.orange }]}
                />
              </div>
            )}

            {viz === "Pie" && (
              <div className="flex items-center gap-8 rounded-control bg-subtle px-6 py-5">
                <DonutChart
                  data={rows.map((r, i) => ({ name: r.label, value: r[measure], color: pieColors[i % pieColors.length]! }))}
                  size={160}
                  thickness={30}
                  center={
                    <>
                      <span className="text-base font-extrabold text-ink">
                        {measure === "invoices" ? totals.invoices : `${(totals[measure] / 1_000_000).toFixed(1)}M`}
                      </span>
                      <span className="text-[11px] text-muted">{measure === "invoices" ? "invoices" : "LKR"}</span>
                    </>
                  }
                />
                <div className="flex flex-1 flex-col gap-2.5">
                  {rows.map((r, i) => (
                    <LegendDot
                      key={r.label}
                      color={pieColors[i % pieColors.length]!}
                      label={r.label}
                      value={`${fmt(r[measure])} (${totals[measure] ? Math.round((r[measure] / totals[measure]) * 100) : 0}%)`}
                    />
                  ))}
                </div>
              </div>
            )}

            <Table>
              <THead>
                <TH>{groupBy}</TH>
                <TH align="right">Invoices</TH>
                <TH align="right">Paid</TH>
                <TH align="right">Outstanding</TH>
                <TH align="right">Total (LKR)</TH>
              </THead>
              <tbody>
                {rows.map((r) => (
                  <TR key={r.label}>
                    <TD className="font-semibold text-ink">{r.label}</TD>
                    <TD align="right" className="tabular-nums">{r.invoices}</TD>
                    <TD align="right" className="tabular-nums">{formatNumber(r.paid)}</TD>
                    <TD align="right" className="tabular-nums">{formatNumber(r.outstanding)}</TD>
                    <TD align="right" className="font-bold text-ink tabular-nums">{formatNumber(r.total)}</TD>
                  </TR>
                ))}
                <tr className="bg-subtle">
                  <TD className="font-bold text-ink">Total</TD>
                  <TD align="right" className="font-semibold text-ink tabular-nums">{totals.invoices}</TD>
                  <TD align="right" className="font-semibold text-ink tabular-nums">{formatNumber(totals.paid)}</TD>
                  <TD align="right" className="font-semibold text-ink tabular-nums">{formatNumber(totals.outstanding)}</TD>
                  <TD align="right" className="font-bold text-ink tabular-nums">{formatNumber(totals.total)}</TD>
                </tr>
              </tbody>
            </Table>
          </>
        )}
      </Card>
    </div>
  );
}
