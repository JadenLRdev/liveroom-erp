"use client";

import { createContext, useContext, useState } from "react";
import { Calendar, Plus } from "lucide-react";
import { Badge, type Tone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CardHeader } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { Dialog } from "@/components/ui/interactive";
import { TD, TH, THead, Table } from "@/components/ui/table";
import { milestoneBilling, type MilestoneBilling } from "@/lib/mock/projects";
import { formatNumber } from "@/lib/utils";
import { InvoiceChip } from "./badges";

const statusTone: Record<MilestoneBilling["status"], Tone> = {
  Paid: "success",
  Invoiced: "info",
  "In progress": "warning",
  Upcoming: "neutral",
};

const billingOptions = ["Auto-bill on completion", "Manual invoice"];

type Ctx = {
  rows: MilestoneBilling[];
  setRows: React.Dispatch<React.SetStateAction<MilestoneBilling[]>>;
  open: boolean;
  setOpen: (v: boolean) => void;
};

const MilestonesContext = createContext<Ctx | null>(null);

function useMilestones() {
  const ctx = useContext(MilestonesContext);
  if (!ctx) throw new Error("useMilestones must be used inside <MilestonesProvider>");
  return ctx;
}

export function MilestonesProvider({ children }: { children: React.ReactNode }) {
  const [rows, setRows] = useState<MilestoneBilling[]>(milestoneBilling);
  const [open, setOpen] = useState(false);
  return (
    <MilestonesContext.Provider value={{ rows, setRows, open, setOpen }}>
      {children}
      {open && <AddMilestoneDialog />}
    </MilestonesContext.Provider>
  );
}

export function AddMilestoneButton() {
  const { setOpen } = useMilestones();
  return (
    <Button variant="primary" icon={Plus} onClick={() => setOpen(true)}>
      Add Milestone
    </Button>
  );
}

function AddMilestoneDialog() {
  const { rows, setRows, setOpen } = useMilestones();
  const [name, setName] = useState("");
  const [due, setDue] = useState("");
  const [amount, setAmount] = useState("");
  const [billing, setBilling] = useState(billingOptions[0]!);

  const amountValue = Number(amount.replace(/,/g, ""));
  const amountInvalid = amount.trim() !== "" && (Number.isNaN(amountValue) || amountValue < 0);
  const invalid = !name.trim() || !due.trim() || amount.trim() === "" || amountInvalid;
  const close = () => setOpen(false);

  const create = () => {
    if (invalid) return;
    setRows((prev) => [
      ...prev,
      {
        name: `M${prev.length + 1} ${name.trim()}`,
        due: due.trim(),
        amount: amountValue,
        status: "Upcoming",
        autoBill: billing === billingOptions[0],
      },
    ]);
    close();
  };

  return (
    <Dialog
      open
      onClose={close}
      width={520}
      title="Add milestone"
      subtitle="PRJ-031 ERP Rollout - Phase 2"
      footer={
        <>
          <Button onClick={close}>Cancel</Button>
          <Button variant="primary" icon={Plus} onClick={create} disabled={invalid}>
            Add milestone
          </Button>
        </>
      }
    >
      <Field label="Milestone name" hint={`Will be numbered M${rows.length + 1}`}>
        <Input autoFocus value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Post go-live support" />
      </Field>
      <div className="grid grid-cols-2 gap-4">
        <Field label="Due date">
          <Input icon={Calendar} value={due} onChange={(e) => setDue(e.target.value)} placeholder="31 Dec" />
        </Field>
        <Field label="Amount (LKR)" hint={amountInvalid ? <span className="text-danger">Enter a valid amount</span> : undefined}>
          <Input value={amount} inputMode="decimal" onChange={(e) => setAmount(e.target.value)} placeholder="500,000" />
        </Field>
      </div>
      <Field label="Billing">
        <Select options={billingOptions} value={billing} onChange={(e) => setBilling(e.target.value)} />
      </Field>
    </Dialog>
  );
}

export function MilestoneBillingTable() {
  const { rows, setRows } = useMilestones();

  const createInvoice = (index: number) =>
    setRows((prev) => prev.map((r, i) => (i === index ? { ...r, status: "Invoiced", invoice: "INV-2026-0431" } : r)));

  return (
    <div className="card flex flex-col gap-3.5 p-5">
      <CardHeader title="Milestone billing" action="Contract" actionHref="/crm/proposals" />
      <Table>
        <THead>
          <TH>Milestone</TH>
          <TH>Due</TH>
          <TH align="right">Amount (LKR)</TH>
          <TH>Status</TH>
          <TH>Finance</TH>
        </THead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={r.name} className="border-b border-line last:border-b-0">
              <TD className="w-[45%] font-semibold text-ink">{r.name}</TD>
              <TD>{r.due}</TD>
              <TD align="right" className="font-semibold text-ink tabular-nums">
                {formatNumber(r.amount)}
              </TD>
              <TD>
                <Badge tone={statusTone[r.status]}>{r.status}</Badge>
              </TD>
              <TD>
                {r.invoice ? (
                  <InvoiceChip invoice={r.invoice} />
                ) : r.autoBill ? (
                  <span className="text-xs text-muted">Auto-bills on completion</span>
                ) : (
                  <Button variant="soft" size="sm" icon={Plus} onClick={() => createInvoice(i)} className="h-7 px-2.5">
                    Create invoice
                  </Button>
                )}
              </TD>
            </tr>
          ))}
        </tbody>
      </Table>
    </div>
  );
}
