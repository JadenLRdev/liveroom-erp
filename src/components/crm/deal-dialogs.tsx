"use client";

import { useState } from "react";
import { Ban, Calendar, Trophy, Zap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select, Textarea } from "@/components/ui/form";
import { Dialog } from "@/components/ui/interactive";
import { Flow } from "@/components/ui/misc";
import { api, errorMessage } from "@/lib/api-client";
import { formatNumber } from "@/lib/utils";
import { FormError } from "./crm-ui";

export type WonResult = {
  deal: { id: string; code: string };
  contract: { id: string; code: string; billingType: string };
  project: { id: string; code: string };
  invoice: { id: string; number: string; total: number } | null;
  milestones: { id: string; name: string; amount: number; dueDate: string }[];
};

const BILLING = ["Milestone", "Fixed", "Retainer", "Time & materials"];
const isoToday = () => new Date().toISOString().slice(0, 10);
const plusDays = (iso: string, days: number) => {
  const d = new Date(`${iso}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + days);
  return d.toISOString().slice(0, 10);
};

export function wonMessage(r: WonResult) {
  const billing = r.invoice ? `draft invoice ${r.invoice.number}` : `${r.milestones.length} billing milestones`;
  return `${r.deal.code} won - ${r.contract.code}, project ${r.project.code} and ${billing} created`;
}

/** Report 6.8.1: collects the contract terms, then POST /won runs the whole automation in one transaction. */
export function WinDealDialog({
  deal,
  managers,
  onClose,
  onWon,
}: {
  deal: { id: string; code: string; client: string; title: string; value: number } | null;
  managers: { id: string; name: string; title: string }[];
  onClose: () => void;
  onWon: (r: WonResult) => void;
}) {
  const [billing, setBilling] = useState("Milestone");
  const [start, setStart] = useState(isoToday());
  const [end, setEnd] = useState(plusDays(isoToday(), 180));
  const [manager, setManager] = useState(managers[0]?.name ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Reset the form when a different deal is opened (instead of an effect).
  const [prevDeal, setPrevDeal] = useState(deal);
  if (deal !== prevDeal) {
    setPrevDeal(deal);
    if (deal) {
      setError(null);
      setStart(isoToday());
      setEnd(plusDays(isoToday(), 180));
    }
  }

  const save = async () => {
    if (!deal) return;
    setBusy(true);
    setError(null);
    try {
      const res = await api.post<WonResult>(`/api/crm/deals/${deal.id}/won`, {
        billingType: billing,
        startDate: start,
        endDate: end,
        managerId: managers.find((m) => m.name === manager)?.id ?? null,
      });
      onWon(res);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={deal !== null}
      onClose={onClose}
      title={`Mark ${deal?.code ?? ""} as won`}
      subtitle={deal ? `${deal.client} | ${deal.title} | LKR ${formatNumber(deal.value)}` : undefined}
      width={560}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" icon={Trophy} disabled={busy || !start || !end} onClick={save}>
            {busy ? "Creating records..." : "Mark as won"}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <Field label="Billing type">
          <Select options={BILLING} value={billing} onChange={(e) => setBilling(e.target.value)} />
        </Field>
        <Field label="Project manager">
          <Select options={managers.map((m) => m.name)} value={manager} onChange={(e) => setManager(e.target.value)} />
        </Field>
        <Field label="Contract start">
          <Input icon={Calendar} type="date" value={start} onChange={(e) => setStart(e.target.value)} />
        </Field>
        <Field label="Contract end">
          <Input icon={Calendar} type="date" value={end} min={start} onChange={(e) => setEnd(e.target.value)} />
        </Field>
      </div>
      <div className="flex flex-col gap-2 rounded-control border border-line bg-subtle p-3">
        <span className="flex items-center gap-1.5 text-[13px] font-semibold text-ink">
          <Zap className="size-3.5 text-primary-strong" /> Created in one step - if anything fails, nothing is saved
        </span>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-xs text-ink-2">
          <span>Signed contract</span>
          <Flow from="CRM" to="Projects" />
          <span>Project + budget</span>
          <Flow from="CRM" to="Finance" />
          <span>{billing === "Milestone" ? "30 / 40 / 30 billing schedule" : "Draft invoice"}</span>
        </div>
      </div>
      <FormError message={error} />
    </Dialog>
  );
}

export function LostDealDialog({
  deal,
  onClose,
  onLost,
}: {
  deal: { id: string; code: string; client: string } | null;
  onClose: () => void;
  onLost: (code: string) => void;
}) {
  const [reason, setReason] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const save = async () => {
    if (!deal) return;
    setBusy(true);
    setError(null);
    try {
      await api.post(`/api/crm/deals/${deal.id}/lost`, { reason });
      setReason("");
      onLost(deal.code);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };
  return (
    <Dialog
      open={deal !== null}
      onClose={onClose}
      title={`Mark ${deal?.code ?? ""} as lost`}
      subtitle={deal ? `${deal.client} - the deal leaves the pipeline and counts against the win rate` : undefined}
      width={480}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="danger" icon={Ban} disabled={!reason.trim() || busy} onClick={save}>
            Mark as lost
          </Button>
        </>
      }
    >
      <Field label="Reason">
        <Textarea value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g. Lost to a competitor on price" />
      </Field>
      <FormError message={error} />
    </Dialog>
  );
}
