
"use client";

import React, { useState } from "react";
import {
  ArrowRight,
  Building2,
  Check,
  Clock,
  FileText,
  Flag,
  Plus,
  SquareKanban,
  Trash2,
} from "lucide-react";

import { Badge, ModuleTag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { StatRow } from "@/components/ui/misc";
import { TD, TH, THead, Table } from "@/components/ui/table";
import DatePicker from "@/components/ui/date-picker";

import {
  VAT_RATE,
  billableItems,
  currencies,
  invoiceClients,
  invoiceProjects,
  type BillableItem,
  type InvoiceLine,
} from "@/lib/mock/finance";

import { cn, formatNumber } from "@/lib/utils";

type Line = InvoiceLine & {
  key: string;
  importedFrom?: BillableItem["key"];
};

let seq = 0;
const nextKey = () => `line-${++seq}`;

const initialLines: Line[] = [
  { ...billableItems[1]!.line!, key: "milestone", importedFrom: "milestone" },
  { ...billableItems[0]!.line!, key: "timesheets", importedFrom: "timesheets" },
];

const cellInput =
  "h-8 w-full rounded-[8px] border border-transparent bg-transparent px-2 text-[13px] font-medium text-ink outline-none transition-colors hover:border-line focus:border-primary focus:bg-surface";

function toNumber(v: string) {
  const n = Number(v.replace(/,/g, ""));
  return Number.isFinite(n) && n >= 0 ? n : 0;
}

/** Number input that keeps the raw text while focused and shows a formatted value otherwise. */
function NumericInput({
  value,
  onChange,
  decimals = 0,
  className,
  ...rest
}: {
  value: number;
  onChange: (n: number) => void;
  decimals?: number;
  className?: string;
} & Omit<
  React.InputHTMLAttributes<HTMLInputElement>,
  "value" | "onChange" | "className"
>) {
  const [draft, setDraft] = useState<string | null>(null);

  return (
    <input
      {...rest}
      inputMode="decimal"
      value={draft ?? formatNumber(value, decimals)}
      onFocus={(e) => {
        setDraft(String(value));
        requestAnimationFrame(() => e.target.select());
      }}
      onChange={(e) => {
        setDraft(e.target.value);
        onChange(toNumber(e.target.value));
      }}
      onBlur={() => setDraft(null)}
      className={className}
    />
  );
}

/** Add a number of days to a YYYY-MM-DD date string. */
function addDays(date: string, days: number) {
  const result = new Date(`${date}T00:00:00`);
  result.setDate(result.getDate() + days);

  const year = result.getFullYear();
  const month = String(result.getMonth() + 1).padStart(2, "0");
  const day = String(result.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

/** Convert YYYY-MM-DD into a local Date object without timezone issues. */
function stringToDate(value: string): Date | null {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return null;

  const date = new Date(year, month - 1, day);

  if (
    date.getFullYear() !== year ||
    date.getMonth() !== month - 1 ||
    date.getDate() !== day
  ) {
    return null;
  }

  return date;
}

/** Convert a Date object into YYYY-MM-DD format. */
function dateToString(date: Date | null): string {
  if (!date || isNaN(date.getTime())) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

export function InvoiceEditor() {
  const [client, setClient] = useState(invoiceClients[0]!);
  const [project, setProject] = useState(invoiceProjects[0]!);

  const [invoiceDate, setInvoiceDate] = useState("2026-10-18");
  const [dueDate, setDueDate] = useState("2026-11-01");

  const [currency, setCurrency] = useState(currencies[0]!);
  const [reference, setReference] = useState("LL-PO-7781");
  const [lines, setLines] = useState<Line[]>(initialLines);
  const [discount, setDiscount] = useState(0);
  const [contractLinked, setContractLinked] = useState(true);

  const subtotal = lines.reduce((s, l) => s + l.qty * l.rate, 0);
  const appliedDiscount = Math.min(discount, subtotal);
  const vat =
    Math.round((subtotal - appliedDiscount) * VAT_RATE * 100) / 100;
  const total = subtotal - appliedDiscount + vat;
  const code = currency.slice(0, 3);

  const update = (key: string, patch: Partial<InvoiceLine>) =>
    setLines((ls) =>
      ls.map((l) => (l.key === key ? { ...l, ...patch } : l))
    );

  const remove = (key: string) =>
    setLines((ls) => ls.filter((l) => l.key !== key));

  const addBlank = () =>
    setLines((ls) => [
      ...ls,
      {
        key: nextKey(),
        description: "",
        source: "Manual",
        qty: 1,
        rate: 0,
      },
    ]);

  /** Update invoice date and automatically calculate Net 14 due date. */
  const handleInvoiceDateChange = (date: Date | null) => {
    const value = dateToString(date);

    setInvoiceDate(value);

    if (value) {
      setDueDate(addDays(value, 14));
    } else {
      setDueDate("");
    }
  };

  const isAdded = (item: BillableItem) =>
    item.key === "contract"
      ? contractLinked
      : lines.some((l) => l.importedFrom === item.key);

  const importItem = (key: BillableItem["key"]) => {
    if (key === "contract") {
      setContractLinked(true);
      setClient(invoiceClients[0]!);
      setProject(invoiceProjects[0]!);
      setDueDate(addDays(invoiceDate, 14));
      return;
    }

    const item = billableItems.find((b) => b.key === key);

    if (!item?.line || lines.some((l) => l.importedFrom === key)) return;

    setLines((ls) => [
      ...ls,
      { ...item.line!, key: nextKey(), importedFrom: key },
    ]);
  };

  return (
    <div className="grid grid-cols-[1fr_340px] items-start gap-5">
      <div className="flex flex-col gap-5">
        <Card>
          <CardHeader title="Invoice details" />

          <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
            <Field label="Client">
              <Select
                icon={Building2}
                options={invoiceClients}
                value={client}
                onChange={(e) => setClient(e.target.value)}
              />
            </Field>

            <Field label="Project">
              <Select
                icon={SquareKanban}
                options={invoiceProjects}
                value={project}
                onChange={(e) => setProject(e.target.value)}
              />
            </Field>

            {/* Invoice Date */}
            <Field label="Invoice date">
              <DatePicker
                value={stringToDate(invoiceDate)}
                onChange={handleInvoiceDateChange}
                placeholder="Select invoice date"
              />
            </Field>

            {/* Due Date */}
            <Field label="Due date (Net 14)">
              <DatePicker
                value={stringToDate(dueDate)}
                onChange={(date) => setDueDate(dateToString(date))}
                placeholder="Select due date"
                minDate={stringToDate(invoiceDate)}
              />
            </Field>

            <Field label="Currency">
              <Select
                options={currencies}
                value={currency}
                onChange={(e) => setCurrency(e.target.value)}
              />
            </Field>

            <Field label="Client PO / reference">
              <Input
                value={reference}
                onChange={(e) => setReference(e.target.value)}
              />
            </Field>
          </div>
        </Card>

        <Card>
          <CardHeader
            title="Line items"
            subtitle="Import billable items from connected modules"
          />

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="soft"
              icon={Clock}
              onClick={() => importItem("timesheets")}
            >
              From timesheets
            </Button>

            <Button
              variant="soft"
              icon={Flag}
              onClick={() => importItem("milestone")}
            >
              From milestones
            </Button>

            <Button
              variant="soft"
              icon={FileText}
              onClick={() => importItem("contract")}
            >
              From contract
            </Button>
          </div>

          <Table>
            <THead>
              <TH>Description</TH>
              <TH>Source</TH>
              <TH align="right" className="w-[90px]">
                Qty
              </TH>
              <TH align="right" className="w-[130px]">
                Rate
              </TH>
              <TH align="right" className="w-[120px]">
                Amount
              </TH>
              <TH className="w-10" />
            </THead>

            <tbody>
              {lines.map((l) => (
                <tr key={l.key} className="group border-b border-line">
                  <TD className="py-1.5 pl-2.5">
                    <input
                      aria-label="Description"
                      value={l.description}
                      placeholder="Describe the work or item"
                      onChange={(e) =>
                        update(l.key, { description: e.target.value })
                      }
                      className={cn(
                        cellInput,
                        "font-semibold placeholder:font-medium placeholder:text-muted"
                      )}
                    />
                  </TD>

                  <TD className="py-1.5">
                    {l.source === "Manual" ? (
                      <span className="text-xs">Manual</span>
                    ) : (
                      <ModuleTag>{l.source}</ModuleTag>
                    )}
                  </TD>

                  <TD align="right" className="py-1.5">
                    <div className="flex items-center justify-end gap-1">
                      <NumericInput
                        aria-label="Quantity"
                        value={l.qty}
                        decimals={Number.isInteger(l.qty) ? 0 : 2}
                        onChange={(qty) => update(l.key, { qty })}
                        className={cn(
                          cellInput,
                          "w-14 text-right tabular-nums"
                        )}
                      />

                      {l.unit && (
                        <span className="text-xs text-muted">{l.unit}</span>
                      )}
                    </div>
                  </TD>

                  <TD align="right" className="py-1.5">
                    <NumericInput
                      aria-label="Rate"
                      value={l.rate}
                      onChange={(rate) => update(l.key, { rate })}
                      className={cn(cellInput, "text-right tabular-nums")}
                    />
                  </TD>

                  <TD
                    align="right"
                    className="py-1.5 font-bold text-ink tabular-nums"
                  >
                    {formatNumber(l.qty * l.rate)}
                  </TD>

                  <TD className="py-1.5 pr-2.5 pl-0">
                    <button
                      type="button"
                      onClick={() => remove(l.key)}
                      aria-label={`Remove ${l.description || "line"}`}
                      className="rounded-md p-1.5 text-danger opacity-0 transition hover:bg-danger-soft group-hover:opacity-100 focus:opacity-100"
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </TD>
                </tr>
              ))}

              <tr>
                <td colSpan={6} className="px-4 py-2.5">
                  <button
                    type="button"
                    onClick={addBlank}
                    className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:underline"
                  >
                    <Plus className="size-3.5" strokeWidth={2.4} />
                    Add line item
                  </button>
                </td>
              </tr>
            </tbody>
          </Table>
        </Card>
      </div>

      <div className="flex flex-col gap-4">
        <Card className="gap-3">
          <CardHeader title="Summary" />

          <div className="flex flex-col gap-2.5">
            <StatRow
              label="Subtotal"
              value={formatNumber(subtotal, 2)}
            />

            <div className="flex items-center justify-between gap-3 text-[13px]">
              <label
                htmlFor="invoice-discount"
                className="font-medium text-ink-2"
              >
                Discount
              </label>

              <NumericInput
                id="invoice-discount"
                value={discount}
                decimals={2}
                onChange={setDiscount}
                className="h-7 w-[120px] rounded-[7px] border border-transparent bg-transparent px-1.5 text-right font-semibold text-ink tabular-nums outline-none hover:border-line focus:border-primary"
              />
            </div>

            <StatRow
              label={`VAT (${Math.round(VAT_RATE * 100)}%)`}
              value={formatNumber(vat, 2)}
            />
          </div>

          <div className="flex items-center justify-between rounded-control bg-primary-strong px-3.5 py-3 text-ink">
            <span className="text-[13px] font-semibold">
              Total ({code})
            </span>

            <span className="text-xl font-extrabold tabular-nums">
              {formatNumber(total, 2)}
            </span>
          </div>
        </Card>

        <Card className="gap-3">
          <CardHeader
            title="Billable items found"
            subtitle="Unbilled work for PRJ-031"
          />

          {billableItems.map((item) => {
            const added = isAdded(item);

            return (
              <div
                key={item.key}
                className="flex flex-col gap-2 rounded-control border border-line p-3"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5">
                    <ModuleTag>{item.from}</ModuleTag>
                    <ArrowRight className="size-3 text-ink-2" />
                    <ModuleTag>Finance</ModuleTag>
                  </span>

                  {added ? (
                    <Badge tone="success">Added</Badge>
                  ) : (
                    <Button
                      size="sm"
                      variant="soft"
                      icon={Plus}
                      className="h-[22px] rounded-full px-2.5 text-xs"
                      onClick={() => importItem(item.key)}
                    >
                      Add
                    </Button>
                  )}
                </div>

                <span className="text-[13px] font-semibold text-ink">
                  {item.title}
                </span>

                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-muted">{item.sub}</span>

                  <span className="flex items-center gap-1 font-bold text-ink">
                    {item.key === "contract" && added && (
                      <Check
                        className="size-3.5 text-success"
                        strokeWidth={2.4}
                      />
                    )}

                    {item.amountLabel}
                  </span>
                </div>
              </div>
            );
          })}
        </Card>
      </div>
    </div>
  );
}
