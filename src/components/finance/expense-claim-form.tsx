
"use client";

import { useRef, useState } from "react";
import {
  AlertTriangle,
  Check,
  FileText,
  SquareKanban,
  Upload,
} from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Divider, IconTile, StatRow } from "@/components/ui/misc";
import DatePicker from "@/components/ui/date-picker";

import {
  claimCategories,
  claimCostCentres,
  claimPaymentMethods,
  claimPolicy,
} from "@/lib/mock/finance";

import { cn, formatNumber } from "@/lib/utils";

type Receipt = {
  name: string;
  size: number;
  when: string;
};

const MAX_BYTES = 10 * 1024 * 1024;
const ACCEPTED = ["application/pdf", "image/jpeg", "image/png"];

// Convert YYYY-MM-DD string into a Date object.
function stringToDate(value: string): Date | null {
  if (!value) return null;

  const [year, month, day] = value.split("-").map(Number);

  if (!year || !month || !day) return null;

  return new Date(year, month - 1, day);
}

// Convert Date object into YYYY-MM-DD string.
function dateToString(date: Date | null): string {
  if (!date) return "";

  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function formatBytes(bytes: number) {
  if (bytes >= 1024 * 1024) {
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  }

  return `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

function parseAmount(s: string) {
  const n = Number(s.replace(/,/g, ""));
  return Number.isFinite(n) && n > 0 ? n : 0;
}

export function ExpenseClaimForm() {
  const fileInput = useRef<HTMLInputElement>(null);

  const [category, setCategory] = useState(claimCategories[0]!);
  const [costCentre, setCostCentre] = useState(claimCostCentres[0]!);

  // Stored as YYYY-MM-DD for consistent date handling.
  const [date, setDate] = useState("2026-10-12");

  const [amountText, setAmountText] = useState("18,450.00");
  const [method, setMethod] = useState(claimPaymentMethods[0]!);
  const [merchant, setMerchant] = useState("PickMe Business");

  const [description, setDescription] = useState(
    "Airport transfer to the Lanka Logistics workshop (Colombo) for the ERP Rollout - Phase 2 kick-off."
  );

  const [receipt, setReceipt] = useState<Receipt | null>({
    name: "pickme-receipt-12-oct.pdf",
    size: 284 * 1024,
    when: "Uploaded just now",
  });

  const [fileError, setFileError] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);

  const amount = parseAmount(amountText);

  const nonReimbursable =
    method === "Company card" ? amount : 0;

  const reimbursable = amount - nonReimbursable;

  const budgetName = category.split(/[\s&]/)[0] ?? "Travel";

  const budgetLeft = claimPolicy.travelQ4Budget - amount;

  const budgetPct = Math.round(
    (Math.max(0, budgetLeft) / claimPolicy.travelQ4Budget) * 100
  );

  const isTravel = category === claimCategories[0];

  const acceptFile = (file: File | undefined) => {
    if (!file) return;

    if (file.type && !ACCEPTED.includes(file.type)) {
      setFileError(
        `${file.name} is not a PDF, JPG or PNG file.`
      );
      return;
    }

    if (file.size > MAX_BYTES) {
      setFileError(
        `${file.name} is ${formatBytes(file.size)}. The limit is 10 MB.`
      );
      return;
    }

    setFileError(null);

    setReceipt({
      name: file.name,
      size: file.size,
      when: "Uploaded just now",
    });
  };

  const checks = [
    receipt
      ? {
          ok: true,
          title: "Receipt attached",
          sub: receipt.name,
        }
      : {
          ok: false,
          title: "Receipt missing",
          sub: "Attach a receipt before submitting",
        },

    amount <= claimPolicy.travelDailyLimit
      ? {
          ok: true,
          title: isTravel
            ? "Within travel limit"
            : "Within policy limit",
          sub: `Daily limit LKR ${formatNumber(
            claimPolicy.travelDailyLimit
          )}`,
        }
      : {
          ok: false,
          title: "Above daily limit",
          sub: `Limit LKR ${formatNumber(
            claimPolicy.travelDailyLimit
          )} - needs extra approval`,
        },

    budgetLeft >= 0
      ? {
          ok: true,
          title: "Budget available",
          sub: `${budgetName} - Q4  |  ${budgetPct}% remaining`,
        }
      : {
          ok: false,
          title: "Budget exceeded",
          sub: `${budgetName} - Q4 over by LKR ${formatNumber(
            -budgetLeft
          )}`,
        },
  ];

  return (
    <div className="grid grid-cols-[1fr_340px] items-start gap-5">
      <div className="flex flex-col gap-5">
        {/* Claim details */}
        <Card>
          <CardHeader title="Claim details" />

          <div className="grid grid-cols-2 gap-x-4 gap-y-3.5">
            <Field label="Expense category">
              <Select
                options={claimCategories}
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              />
            </Field>

            <Field label="Project / cost centre">
              <Select
                icon={SquareKanban}
                options={claimCostCentres}
                value={costCentre}
                onChange={(e) => setCostCentre(e.target.value)}
              />
            </Field>

            {/* Expense date picker */}
            <Field label="Expense date">
              <DatePicker
                value={stringToDate(date)}
                onChange={(selectedDate) =>
                  setDate(dateToString(selectedDate))
                }
                placeholder="Select expense date"
              />
            </Field>

            <Field label="Amount (LKR)">
              <Input
                inputMode="decimal"
                value={amountText}
                onChange={(e) => setAmountText(e.target.value)}
                onBlur={() =>
                  amount > 0 &&
                  setAmountText(formatNumber(amount, 2))
                }
              />
            </Field>

            <Field label="Payment method">
              <Select
                options={claimPaymentMethods}
                value={method}
                onChange={(e) => setMethod(e.target.value)}
              />
            </Field>

            <Field label="Merchant / vendor">
              <Input
                value={merchant}
                onChange={(e) => setMerchant(e.target.value)}
              />
            </Field>
          </div>
        </Card>

        {/* Receipt and notes */}
        <Card>
          <CardHeader
            title="Receipt & notes"
            subtitle="Attach a receipt so Finance can verify the claim"
          />

          <label
            onDragOver={(e) => {
              e.preventDefault();
              setDragging(true);
            }}
            onDragLeave={() => setDragging(false)}
            onDrop={(e) => {
              e.preventDefault();
              setDragging(false);
              acceptFile(e.dataTransfer.files[0]);
            }}
            className={cn(
              "flex cursor-pointer flex-col items-center gap-2 rounded-control border-[1.5px] border-dashed px-6 py-7 text-center transition-colors",
              dragging
                ? "border-primary bg-primary-soft"
                : "border-line-strong bg-primary-softer hover:border-primary"
            )}
          >
            <IconTile
              icon={Upload}
              size={34}
              className="bg-primary-soft"
            />

            <span className="text-[13px] font-semibold text-ink">
              Drag &amp; drop your receipt here, or{" "}
              <span className="text-primary hover:underline">
                browse files
              </span>
            </span>

            <span className="text-xs text-muted">
              PDF, JPG or PNG up to 10 MB
            </span>

            <input
              ref={fileInput}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,application/pdf,image/jpeg,image/png"
              className="sr-only"
              onChange={(e) => {
                acceptFile(e.target.files?.[0]);
                e.target.value = "";
              }}
            />
          </label>

          {fileError && (
            <div className="flex items-center gap-2 rounded-control bg-danger-soft px-3 py-2 text-[13px] font-semibold text-danger">
              <AlertTriangle className="size-4 shrink-0" />
              {fileError}
            </div>
          )}

          {receipt && (
            <div className="flex items-center gap-3 rounded-control border border-line px-3 py-2.5">
              <IconTile icon={FileText} size={32} />

              <div className="flex min-w-0 flex-1 flex-col gap-0.5">
                <span className="truncate text-[13px] font-semibold text-ink">
                  {receipt.name}
                </span>

                <span className="text-xs text-muted">
                  {formatBytes(receipt.size)} | {receipt.when}
                </span>
              </div>

              <Badge tone="success">Attached</Badge>

              <button
                type="button"
                onClick={() => {
                  setReceipt(null);

                  if (fileInput.current) {
                    fileInput.current.value = "";
                  }
                }}
                className="text-xs font-semibold text-danger hover:underline"
              >
                Remove
              </button>
            </div>
          )}

          <Field label="Description">
            <Textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
            />
          </Field>
        </Card>
      </div>

      {/* Right sidebar */}
      <div className="flex flex-col gap-4">
        {/* Claim summary */}
        <Card className="gap-3">
          <CardHeader title="Claim summary" />

          <div className="flex flex-col gap-2.5">
            <StatRow
              label="Claim amount"
              value={formatNumber(amount, 2)}
            />

            <StatRow
              label="Non-reimbursable"
              value={formatNumber(nonReimbursable, 2)}
            />

            <StatRow
              label={`Budget left (${budgetName} Q4)`}
              value={formatNumber(budgetLeft, 2)}
            />
          </div>

          <div className="flex items-center justify-between rounded-control bg-primary-strong px-3.5 py-3 text-ink">
            <span className="text-[13px] font-semibold">
              Reimbursable (LKR)
            </span>

            <span className="text-xl font-extrabold tabular-nums">
              {formatNumber(reimbursable, 2)}
            </span>
          </div>
        </Card>

        {/* Policy check */}
        <Card className="gap-3">
          <CardHeader
            title="Policy check"
            subtitle="Checked automatically before approval"
          />

          <div className="flex flex-col gap-3">
            {checks.map((c) => (
              <div
                key={c.title}
                className="flex items-start gap-3"
              >
                <IconTile
                  icon={c.ok ? Check : AlertTriangle}
                  tone={c.ok ? "success" : "warning"}
                  size={26}
                />

                <div className="flex min-w-0 flex-col gap-0.5">
                  <span className="text-[13px] font-semibold text-ink">
                    {c.title}
                  </span>

                  <span className="truncate text-xs text-muted">
                    {c.sub}
                  </span>
                </div>
              </div>
            ))}
          </div>

          <Divider />

          <span className="text-[13px] font-bold text-ink">
            Approval route
          </span>

          <ol className="flex flex-col gap-3">
            {[
              {
                title: "Submitted by you",
                sub: "Imalka Methmina  |  Employee self-service",
              },
              {
                title: "Finance Manager review",
                sub: "Approve or reject with comments",
              },
              {
                title: "Reimbursed",
                sub: "Paid in the next payment run",
              },
            ].map((s, i) => (
              <li
                key={s.title}
                className="flex items-start gap-3"
              >
                <span className="flex size-[22px] shrink-0 items-center justify-center rounded-full bg-primary-softer text-[11px] font-bold text-primary">
                  {i + 1}
                </span>

                <div className="flex flex-col gap-0.5">
                  <span className="text-[13px] font-semibold text-ink">
                    {s.title}
                  </span>

                  <span className="text-xs text-muted">
                    {s.sub}
                  </span>
                </div>
              </li>
            ))}
          </ol>
        </Card>
      </div>
    </div>
  );
}
