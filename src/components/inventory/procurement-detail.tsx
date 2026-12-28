"use client";

import { useAdditions, updateRecords } from "./additions";
import { receive } from "./receive";
import { downloadOrder } from "./downloads";
import { createContext, useContext, useState } from "react";
import Link from "next/link";
import { Check, CircleCheck, CircleX, Clock, Download, Landmark, Package, Receipt, Wallet, X } from "lucide-react";
import { ProcurementStatusBadge } from "@/components/inventory/shared";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Textarea } from "@/components/ui/form";
import { useToggle } from "@/components/ui/interactive";
import { Dialog } from "./dialog";
import { Avatar, Flow, IconTile } from "@/components/ui/misc";
import { cn, formatLKR } from "@/lib/utils";
import { currentUser } from "@/lib/mock/common";
import {
  completedSteps,
  procurementSteps,
  type ApprovalEntry,
  type ProcurementRequest,
  type ProcurementStatus,
} from "@/lib/mock/inventory";

type State = { status: ProcurementStatus; approvals: ApprovalEntry[]; notice?: { tone: "success" | "danger"; text: string } };

type Ctx = {
  request: ProcurementRequest;
  state: State;
  approve: () => void;
  reject: (reason: string) => void;
  markReceived: () => void;
};

const DetailContext = createContext<Ctx | null>(null);

function useRequest() {
  const ctx = useContext(DetailContext);
  if (!ctx) throw new Error("useRequest must be used inside <ProcurementDetailProvider>");
  return ctx;
}

function nowLabel() {
  const d = new Date();
  return `${d.toLocaleDateString("en-GB", { day: "2-digit", month: "short" })}, ${d.toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit" })}`;
}

function receivedCount(request: ProcurementRequest) {
  return request.lineItems[0]?.qty ?? 1;
}

export function ProcurementDetailProvider({ request, children }: { request: ProcurementRequest; children: React.ReactNode }) {
  const { orders } = useAdditions();
  const current = orders.find(r => r.id === request.id) ?? request;
  const [notice, setNotice] = useState<State["notice"]>();
  const [rejection, setRejection] = useState<State>();
  const state: State = rejection ?? { status: current.status, approvals: current.approvals, notice };

  function transition(change: (previous: State) => State) {
    const next = change(state);
    // The reference demo lets the reviewer retry a rejection after a reload.
    if (next.status === "Rejected") return setRejection(next);
    const error = updateRecords(data => {
      const previous = data.orders?.[request.id] ?? request;
      if (previous.status !== state.status) return "Order changed. Reload before trying again.";
      if (next.status === "Received") {
        const problem = receive(data, previous);
        if (problem) return problem;
      }
      data.orders = { ...data.orders, [request.id]: { ...previous, status: next.status, approvals: next.approvals } };
    });
    setNotice(error ? { tone: "danger", text: error } : next.notice);
  }

  const approve = () =>
    transition((s) => {
      const time = nowLabel();
      const idx = s.approvals.findIndex((a) => a.state === "pending");
      const approvals = [...s.approvals];
      if (s.status === "Requested") {
        if (idx >= 0) approvals[idx] = { who: currentUser.name, action: "Approved on behalf of manager", time, state: "done" };
        const fin = approvals.findIndex((a) => a.state === "pending");
        if (fin >= 0) approvals[fin] = { ...approvals[fin]!, time: "Waiting on you" };
        return { status: "Finance approval", approvals, notice: { tone: "success", text: "Manager step approved. The request now needs a Finance budget check." } };
      }
      if (idx >= 0) approvals[idx] = { who: currentUser.name, action: "Finance approved - budget OK", time, state: "done" };
      approvals.push({ who: "System", action: `${request.po} issued (demo)`, time, state: "done" });
      return {
        status: "PO issued",
        approvals,
        notice: { tone: "success", text: `Approved. ${request.po} is ready to download. No order was sent or posted to Finance.` },
      };
    });

  const reject = (reason: string) =>
    transition((s) => {
      const idx = s.approvals.findIndex((a) => a.state === "pending");
      const done = s.approvals.slice(0, idx >= 0 ? idx : s.approvals.length);
      return {
        status: "Rejected",
        approvals: [...done, { who: currentUser.name, action: `Rejected${reason ? ` - ${reason}` : ""}`, time: nowLabel(), state: "rejected" }],
        notice: { tone: "danger", text: `Request rejected in this demo. Reload to retry.` },
      };
    });

  const markReceived = () =>
    transition((s) => ({
      status: "Received",
      approvals: [...s.approvals, { who: currentUser.name, action: `Goods received - ${receivedCount(request)} items checked in`, time: nowLabel(), state: "done" }],
      notice: { tone: "success", text: request.receivedNote ?? "Goods received." },
    }));

  return <DetailContext.Provider value={{ request, state, approve, reject, markReceived }}>{children}</DetailContext.Provider>;
}

export function LiveProcurementStatus() {
  const { state } = useRequest();
  return <ProcurementStatusBadge status={state.status} />;
}

export function ProcurementActions() {
  const { request, state, approve, reject, markReceived } = useRequest();
  const rejectDialog = useToggle();
  const [reason, setReason] = useState("");

  if (state.status === "Requested" || state.status === "Finance approval") {
    return (
      <>
        <Button icon={X} onClick={rejectDialog.show}>
          Reject
        </Button>
        <Button variant="primary" icon={Check} onClick={approve}>
          Approve
        </Button>
        <Dialog
          open={rejectDialog.open}
          onClose={rejectDialog.hide}
          title="Reject request"
          subtitle="Enter the rejection reason. No notification will be sent."
          width={480}
          footer={
            <>
              <Button onClick={rejectDialog.hide}>Cancel</Button>
              <Button
                variant="danger" disabled={!reason.trim()}
                onClick={() => {
                  reject(reason.trim());
                  rejectDialog.hide();
                }}
              >
                Reject request
              </Button>
            </>
          }
        >
          <Field label="Reason">
            <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Over budget this quarter - resubmit in January" />
          </Field>
        </Dialog>
      </>
    );
  }
  if (state.status === "PO issued") {
    return (
      <>
        <Button onClick={() => downloadOrder(request)} icon={Download}>Download PO</Button>
        <Button variant="primary" icon={Check} onClick={markReceived}>
          Mark as received
        </Button>
      </>
    );
  }
  if (state.status === "Received") {
    return (
      <>
        <Button onClick={() => downloadOrder(request)} icon={Download}>Download PO</Button>
        <Button variant="primary" icon={Package} href={["pr-0447", "pr-0438", "pr-0444"].includes(request.id) ? "/inventory/licenses" : "/inventory/assets"}>
          View in register
        </Button>
      </>
    );
  }
  return <Button href="/inventory/procurement">Back to board</Button>;
}

export function ProcurementNotice() {
  const { state } = useRequest();
  if (!state.notice) return null;
  const ok = state.notice.tone === "success";
  return (
    <div
      role="status"
      className={cn(
        "flex items-center gap-2.5 rounded-control border px-4 py-3 text-[13px] font-semibold",
        ok ? "border-success/20 bg-success-soft text-success" : "border-danger/20 bg-danger-soft text-danger",
      )}
    >
      {ok ? <CircleCheck className="size-4" /> : <CircleX className="size-4" />}
      {state.notice.text}
    </div>
  );
}

export function ProcurementStepper() {
  const { state } = useRequest();
  const done = state.status === "PO issued" ? 4 : completedSteps(state.status, state.approvals);
  const rejected = state.status === "Rejected";
  return (
    <div className="card flex flex-col sm:flex-row sm:items-center gap-2.5 px-[21px] py-[17px]">
      {procurementSteps.map((step, i) => {
        const isDone = i < done;
        const isFailed = rejected && i === done;
        const isCurrent = !rejected && i === done;
        return (
          <div key={step} className={cn("flex items-center gap-2.5", i < procurementSteps.length - 1 && "flex-1")}>
            <span className="flex shrink-0 items-center gap-2">
              <span
                className={cn(
                  "flex size-6 items-center justify-center rounded-full text-xs font-bold",
                  isDone && "bg-primary text-white",
                  isFailed && "bg-danger text-white",
                  isCurrent && "border-2 border-primary-strong text-ink",
                  !isDone && !isFailed && !isCurrent && "border border-line-strong text-muted",
                )}
              >
                {isDone ? <Check className="size-3" strokeWidth={3} /> : isFailed ? <X className="size-3" strokeWidth={3} /> : i + 1}
              </span>
              <span className={cn("text-[13px] font-semibold whitespace-nowrap", isDone || isCurrent ? "text-ink" : isFailed ? "text-danger" : "text-muted")}>
                {isFailed ? "Rejected" : step}
              </span>
            </span>
            {i < procurementSteps.length - 1 && (
              <span className={cn("h-0.5 flex-1 rounded-full", (rejected ? i + 1 < done : i < done) ? "bg-primary" : "bg-line")} />
            )}
          </div>
        );
      })}
    </div>
  );
}

export function LivePoNumber() {
  const { request, state } = useRequest();
  const issued = state.status === "PO issued" || state.status === "Received";
  return issued ? <span>{request.po}</span> : <span className="text-muted">Not issued yet</span>;
}

function ChainAvatar({ who }: { who: string }) {
  if (who === "System") {
    return <span className="flex size-[30px] shrink-0 items-center justify-center rounded-full bg-ink text-[10px] font-bold text-white">LR</span>;
  }
  return <Avatar name={who} size={30} />;
}

export function ApprovalChainCard() {
  const { state } = useRequest();
  return (
    <Card className="gap-3">
      <CardHeader title="Approval chain" />
      {state.approvals.map((a, i) => (
        <div key={`${a.who}-${a.action}-${i}`} className="flex items-center gap-2.5">
          <ChainAvatar who={a.who} />
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <span className={cn("text-[13px] font-semibold", a.state === "pending" ? "text-ink-2" : "text-ink")}>{a.who}</span>
            <span className={cn("text-xs", a.state === "rejected" ? "font-semibold text-danger" : "text-muted")}>
              {a.action} | {a.time}
            </span>
          </div>
          {a.state === "done" && <CircleCheck className="size-4 shrink-0 text-success" />}
          {a.state === "pending" && <Clock className="size-4 shrink-0 text-muted" />}
          {a.state === "rejected" && <CircleX className="size-4 shrink-0 text-danger" />}
        </div>
      ))}
    </Card>
  );
}

function ImpactRow({ href, icon, title, sub }: { href: string; icon: typeof Wallet; title: string; sub: string }) {
  return (
    <Link href={href} className="flex items-center gap-2.5 rounded-control border border-line px-[11px] py-[9px] transition-colors hover:bg-subtle">
      <IconTile icon={icon} size={30} />
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="text-[13px] font-semibold text-ink">{title}</span>
        <span className="text-xs text-muted">{sub}</span>
      </span>
    </Link>
  );
}

export function FinanceSideCard() {
  const { request, state } = useRequest();
  const { budget } = request;
  const committed = state.status === "PO issued" || state.status === "Received";

  if (committed) {
    return (
      <Card className="gap-2">
        <CardHeader icon={<Flow from="Inventory" to="Finance" />} title="Finance impact" subtitle="Demo projection" className="mb-1" />
        <ImpactRow
          href="/finance/expenses"
          icon={Receipt}
          title={`Expense ${request.expense ?? "EXP-2301"}`}
          sub={`${formatLKR(request.amount)} | ${request.budgetLine === "Software & Licences" ? "Software" : "Hardware"}`}
        />
        <ImpactRow
          href="/finance/payments"
          icon={Landmark}
          title="Payments scheduled"
          sub={request.payments ?? `Per terms: ${request.paymentTerms}`}
        />
        <ImpactRow href="/finance/budgets" icon={Wallet} title={`${budget.name} budget`} sub={`${budget.usedPct}% used -> ${budget.afterPct}% after this PO`} />
      </Card>
    );
  }

  const within = budget.afterPct <= 85;
  const rejected = state.status === "Rejected";
  return (
    <Card className="gap-3">
      <CardHeader icon={<Flow from="Inventory" to="Finance" />} title="Budget check" subtitle="Sample budget" action="Budget" actionHref="/finance/budgets" />
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <span className="text-[13px] font-semibold text-ink">{budget.name}</span>
          <span className="text-xs text-muted">Annual budget {formatLKR(budget.annual, { compact: true })}</span>
        </div>
        {rejected ? (
          <Badge tone="neutral">Not committed</Badge>
        ) : (
          <Badge tone={within ? "success" : "warning"}>{within ? "Within plan" : "Needs CFO sign-off"}</Badge>
        )}
      </div>
      <div className="flex h-2 w-full overflow-hidden rounded-full bg-line">
        <div className="h-full bg-primary" style={{ width: `${budget.usedPct}%` }} />
        {!rejected && <div className="h-full bg-primary-strong" style={{ width: `${budget.afterPct - budget.usedPct}%` }} />}
      </div>
      <div className="grid grid-cols-3 gap-2 text-xs">
        <span className="flex flex-col gap-0.5">
          <span className="text-muted">Used</span>
          <span className="font-bold text-ink tabular-nums">{budget.usedPct}%</span>
        </span>
        <span className="flex flex-col gap-0.5">
          <span className="text-muted">This request</span>
          <span className="font-bold text-ink tabular-nums">{formatLKR(request.amount, { compact: true, decimals: 2 })}</span>
        </span>
        <span className="flex flex-col gap-0.5">
          <span className="text-muted">After approval</span>
          <span className="font-bold text-ink tabular-nums">{rejected ? `${budget.usedPct}%` : `${budget.afterPct}%`}</span>
        </span>
      </div>
    </Card>
  );
}

export function OnReceiptCard() {
  const { request, state } = useRequest();
  const received = state.status === "Received";
  return (
    <Card className="gap-3">
      <CardHeader title="On receipt" />
      <Link
        href={["pr-0447", "pr-0438", "pr-0444"].includes(request.id) ? "/inventory/licenses" : "/inventory/assets"}
        className={cn(
          "flex items-center gap-2.5 rounded-control px-3 py-3 text-[13px] font-medium transition-colors",
          received ? "bg-success-soft text-success" : "bg-subtle text-ink-2 hover:bg-primary-softer",
        )}
      >
        {received ? <CircleCheck className="size-[18px] shrink-0" /> : <Package className="size-[18px] shrink-0 text-primary" />}
        {received ? request.receivedNote ?? request.receipt : request.receipt}
      </Link>
    </Card>
  );
}
