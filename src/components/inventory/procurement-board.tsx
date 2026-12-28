"use client";

import { createContext, useContext, useState } from "react";
import Link from "next/link";
import { Building2, Clock, FileText, Package, CircleCheck, Plus, Wallet } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Dialog } from "./dialog";
import { Avatar, Flow, KpiCard } from "@/components/ui/misc";
import { cn, formatLKR } from "@/lib/utils";
import { currentUser } from "@/lib/mock/common";
import { useAdditions } from "./additions";
import { procurementColumns, procurementRequests, type ProcurementStatus } from "@/lib/mock/inventory";

type BoardCard = {
  id: string;
  title: string;
  amountLabel: string;
  requestedBy: string;
  department: string;
  status: ProcurementStatus;
  date: string;
  po: string;
  budgetLine: string;
  receipt: string;
  local?: boolean;
};

type Ctx = { cards: BoardCard[]; openNew: () => void };
const BoardContext = createContext<Ctx | null>(null);

function useBoard() {
  const ctx = useContext(BoardContext);
  if (!ctx) throw new Error("useBoard must be used inside <ProcurementBoardProvider>");
  return ctx;
}

const departments = ["IT", "IT Infrastructure", "Engineering", "Design", "HR", "Finance", "Sales"];
const budgetLines = ["IT Infrastructure", "Software & Licences", "HR & Facilities", "Sales & Marketing"];

function compactLKR(value: number) {
  if (value >= 1_000_000) return `LKR ${(value / 1_000_000).toFixed(2)}M`;
  if (value >= 1_000) return `LKR ${Math.round(value / 1_000)}K`;
  return formatLKR(value);
}

export function ProcurementBoardProvider({ children }: { children: React.ReactNode }) {
  const { orders } = useAdditions();
  const seedCards: BoardCard[] = orders
  .filter((r) => !r.archived)
  .map((r) => ({
    id: r.id,
    title: r.boardTitle,
    amountLabel: r.amountLabel,
    requestedBy: r.requestedBy,
    department: r.department,
    status: r.status,
    date: r.boardDate,
    po: r.po,
    budgetLine: r.budgetLine,
    receipt: r.status === "Received" ? r.receivedNote ?? r.receipt : r.receipt,
  }));

  const [cards, setCards] = useState<BoardCard[]>([]);
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState("");
  const [amount, setAmount] = useState("");
  const [department, setDepartment] = useState(departments[0]!);
  const [budgetLine, setBudgetLine] = useState(budgetLines[0]!);
  const [justification, setJustification] = useState("");

  const value = Number(amount.replaceAll(",", ""));
  const valid = title.trim().length > 2 && Number.isFinite(value) && value > 0;

  const submit = () => {
    const next = 448 + cards.filter((c) => c.local).length;
    setCards((prev) => [
      {
        id: `pr-0${next}`,
        title: title.trim(),
        amountLabel: compactLKR(value),
        requestedBy: currentUser.name,
        department,
        status: "Requested",
        date: "10 Nov",
        po: `PO-0${next}`,
        budgetLine,
        receipt: "",
        local: true,
      },
      ...prev,
    ]);
    setTitle("");
    setAmount("");
    setJustification("");
    setOpen(false);
  };

  return (
    <BoardContext.Provider value={{ cards: [...cards, ...seedCards], openNew: () => setOpen(true) }}>
      {children}
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="New procurement request"
        subtitle="Goes to manager approval, then a Finance budget check before a PO is issued."
        width={560}
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="primary" disabled={!valid} onClick={submit}>
              Submit request
            </Button>
          </>
        }
      >
        <Field label="What do you need?">
          <Input value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. 10x Dell P2723 monitors" autoFocus />
        </Field>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Estimated cost (LKR)">
            <Input value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0" inputMode="numeric" />
          </Field>
          <Field label="Department">
            <Select value={department} onChange={(e) => setDepartment(e.target.value)} options={departments} />
          </Field>
        </div>
        <Field label="Budget line" hint="Finance checks remaining budget on this line before approval">
          <Select value={budgetLine} onChange={(e) => setBudgetLine(e.target.value)} options={budgetLines} />
        </Field>
        <Field label="Justification">
          <Textarea value={justification} onChange={(e) => setJustification(e.target.value)} placeholder="Why is this needed and by when?" />
        </Field>
      </Dialog>
    </BoardContext.Provider>
  );
}

export function NewRequestButton() {
  const { openNew } = useBoard();
  return (
    <Button variant="primary" icon={Plus} onClick={openNew}>
      New Request
    </Button>
  );
}

export function ProcurementBoard() {
  const { cards, openNew } = useBoard();
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 items-start gap-4">
      {procurementColumns.map((col) => {
        const colCards = cards.filter((c) => c.status === col);
        return (
          <div key={col} className="flex flex-col gap-2.5">
            <div className="flex h-[39px] items-center gap-1.5 px-3">
              <span className="text-[13px] font-bold text-ink">{col}</span>
              <span className="inline-flex h-4 min-w-[19px] items-center justify-center rounded-full bg-surface px-1.5 text-[11px] font-semibold text-muted ring-1 ring-line">
                {colCards.length}
              </span>
            </div>
            {colCards.map((c) => (
              <BoardItem key={c.id} card={c} />
            ))}
            <button
              type="button"
              onClick={openNew}
              className="flex h-[35px] items-center justify-center gap-1.5 rounded-control border border-dashed border-line-strong text-xs font-semibold text-muted transition-colors hover:border-primary hover:text-primary"
            >
              <Plus className="size-[13px]" />
              New request
            </button>
          </div>
        );
      })}
    </div>
  );
}

function BoardItem({ card }: { card: BoardCard }) {
  const body = (
    <>
      <span className="text-[13px] font-semibold text-ink">{card.title}</span>
      <span className="text-[17px] leading-[21px] font-bold text-ink">{card.amountLabel}</span>
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 text-xs font-medium text-ink-2">
          <Avatar name={card.requestedBy} size={22} />
          {card.department}
        </span>
        <span className={cn("text-[11px] font-medium", card.status === "PO issued" ? "font-semibold text-primary" : "text-muted")}>
          {card.status === "PO issued" ? card.po : card.date}
        </span>
      </div>
      {card.status === "Finance approval" && (
        <div className="flex items-center gap-1.5 rounded-[8px] bg-subtle px-2 py-1.5 text-[11px] font-medium text-ink-2">
          <Wallet className="size-[13px] text-primary" />
          Budget check: within {card.budgetLine === "IT Infrastructure" ? "IT" : card.budgetLine} plan
        </div>
      )}
      {card.status === "PO issued" && (
        <div className="flex flex-col gap-1.5 rounded-[8px] bg-subtle p-2.5">
          <Flow from="Inventory" to="Finance" />
          <span className="text-[11px] font-medium text-ink-2">Expense &amp; payment preview</span>
        </div>
      )}
      {card.status === "Received" && (
        <div className="flex items-center gap-1.5 rounded-[8px] bg-success-soft px-2 py-1.5 text-[11px] font-semibold text-success">
          <CircleCheck className="size-[13px]" />
          {card.receipt}
        </div>
      )}
      {card.local && <span className="text-[11px] font-medium text-muted">Submitted just now - awaiting manager approval</span>}
    </>
  );
  const cls = "card flex flex-col gap-2.5 p-[15px]";
  return card.local ? (
    <div className={cls}>{body}</div>
  ) : (
    <Link href={`/inventory/procurement/${card.id}`} className={cn(cls, "transition-shadow hover:shadow-md")}>
      {body}
    </Link>
  );
}

export function VendorsButton() {
  const [open, setOpen] = useState(false);
  const { orders } = useAdditions();
  return <>
    <Button icon={Building2} onClick={() => setOpen(true)}>Vendors</Button>
    <Dialog title="Vendors" subtitle="Vendors on procurement requests" open={open} onClose={() => setOpen(false)}>
      {orders.filter(r => !r.archived).map(r => (
        <Link key={r.id} href={"/inventory/procurement/" + r.id} onClick={() => setOpen(false)}
          className="border-b border-line pb-2 text-sm hover:underline">
          <strong>{r.vendor}</strong> · {r.code} · {r.title}
        </Link>
      ))}
    </Dialog>
  </>;
}

export function ProcurementTotals() {
  const { cards } = useBoard();
  const { orders } = useAdditions();
  const active = orders.filter(r => !r.archived);
  const awaiting = active.filter(r => r.status === "Finance approval");
  const issued = active.filter(r => r.status === "PO issued");
  const amount = (rows: typeof active) => formatLKR(rows.reduce((sum, r) => sum + r.amount, 0), { compact: true });
  const spent = active.filter(r => r.status === "Received" || r.status === "PO issued");
  const baseline = procurementRequests.filter(r => !r.archived && (r.status === "Received" || r.status === "PO issued"));
  const total = 32800000 + spent.reduce((n, r) => n + r.amount, 0) - baseline.reduce((n, r) => n + r.amount, 0);
  return <div className="grid grid-cols-1 sm:grid-cols-2 2xl:grid-cols-4 gap-4">
    <KpiCard label="Open Requests" value={cards.filter(c => c.status !== "Received").length} icon={Package} note="on this board" />
    <KpiCard label="Awaiting Finance" value={awaiting.length} icon={Clock} delta={amount(awaiting)} deltaTone="warning" note="budget check" href="/finance/budgets" />
    <KpiCard label="POs Issued" value={issued.length} icon={FileText} delta={amount(issued)} deltaTone="primary" note="awaiting delivery" />
    <KpiCard label="Spend This Quarter" value={formatLKR(total, { compact: true })} icon={Wallet} note="demo projection" href="/finance/expenses" />
  </div>;
}
