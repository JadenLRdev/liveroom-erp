"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/form";
import { formatLKR } from "@/lib/utils";

import { useRouter } from "next/navigation";
import { recordOrder, type Order } from "./procurement-store";

const storageKey = "inventory:request-draft:v1";
const empty = { item: "", vendor: "", qty: "1", cost: "" };

function legacyDraft() {
  try {
    const draft = JSON.parse(localStorage.getItem(storageKey) ?? "null");
    if (draft && Object.keys(empty).every(k => typeof draft[k] === "string")) return draft as typeof empty;
  } catch { /* Ignore an unreadable legacy draft. */ }
  return empty;
}

export function RequestDraft({ order }: { order?: Order }) {
  const [initial] = useState(() => order ? empty : legacyDraft());
  const [editing, setEditing] = useState(false);
  if (!editing) return <Button variant="primary" onClick={() => setEditing(true)}>
    {order ? "Edit request" : initial !== empty ? "Continue saved draft" : "New request"}
  </Button>;
  return <DraftForm order={order} initial={initial} close={() => setEditing(false)} />;
}

function DraftForm({ order, initial, close }: {
  order?: Order;
  initial: typeof empty;
  close: () => void;
}) {
  const router = useRouter();
  const [error, setError] = useState("");
  const [lines, setLines] = useState(() => order?.lineItems.map(l => ({
    item: l.item, spec: l.spec, qty: String(l.qty), cost: String(l.unitPrice),
  })) ?? [{ ...initial, spec: "" }]);
  const lineItems = lines.map(l => ({
    item: l.item.trim(), spec: l.spec.trim(), qty: Number(l.qty), unitPrice: Number(l.cost),
  }));
  const amount = lineItems.reduce((sum, l) => sum + l.qty * l.unitPrice, 0);

  function save(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const data = new FormData(e.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    const title = field("title"), vendor = field("vendor"), requestedBy = field("requestedBy");
    const department = field("department");
    if (!title || !vendor || !requestedBy || !department || lineItems.some(l => !l.item))
      return setError("Fill in all required fields without blank names.");
    if (!Number.isSafeInteger(amount)) return setError("Check quantities and whole rupee prices.");
    const suffix = crypto.getRandomValues(new Uint32Array(1))[0].toString(16).toUpperCase();
    const next: Order = {
      id: "local-" + suffix, code: "PR-" + suffix, requestedOn: new Date().toLocaleDateString("en-GB"),
      budgetLine: "", costCentre: "", expectedDelivery: "", paymentTerms: "", approvals: [],
      ...order, status: "Draft", title, vendor, requestedBy, department, lineItems, amount,
      po: "", receipt: "Pending", budget: undefined, expense: undefined, payments: undefined,
    };
    const message = recordOrder(next, order, order ? "Edited draft" : "Created draft", requestedBy);
    if (message) return setError(message);
    if (initial !== empty) {
      try { localStorage.removeItem(storageKey); } catch { /* Draft already saved. */ }
    }
    close();
    if (!order) router.push("/inventory/procurement/" + next.id);
  }

  return <Card>
    <form onSubmit={save} className="space-y-4">
      <h2 className="font-semibold">{order ? "Edit request" : "New purchase request"}</h2>
      <div className="grid gap-3 sm:grid-cols-2">
        <Field label="Request title"><Input required maxLength={100} name="title" defaultValue={order?.title ?? initial.item} /></Field>
        <Field label="Vendor"><Input required maxLength={80} name="vendor" defaultValue={order?.vendor ?? initial.vendor} /></Field>
        <Field label="Requested by"><Input required maxLength={70} name="requestedBy" defaultValue={order?.requestedBy} /></Field>
        <Field label="Department"><Input required maxLength={70} name="department" defaultValue={order?.department} /></Field>
      </div>
      {lines.map((line, i) => {
        const change = (key: string, value: string) =>
          setLines(lines.map((l, j) => i === j ? { ...l, [key]: value } : l));
        return <fieldset key={i} className="grid min-w-0 gap-3 border-t border-line pt-3 sm:grid-cols-2">
          <legend className="text-sm font-semibold">Line {i + 1}</legend>
          <Field label="Item"><Input required maxLength={80} value={line.item} onChange={e => change("item", e.target.value)} /></Field>
          <Field label="Specification (optional)"><Input maxLength={120} value={line.spec} onChange={e => change("spec", e.target.value)} /></Field>
          <Field label="Quantity"><Input type="number" min={1} max={1000} required value={line.qty} onChange={e => change("qty", e.target.value)} /></Field>
          <Field label="Unit price (LKR)"><Input type="number" min={1} max={999999999} required value={line.cost} onChange={e => change("cost", e.target.value)} /></Field>
          <span>{formatLKR(Number(line.qty) * Number(line.cost))}</span>
          {lines.length > 1 && <Button onClick={() => setLines(lines.filter((_, j) => i !== j))}>Remove line {i + 1}</Button>}
        </fieldset>;
      })}
      <Button onClick={() => setLines([...lines, { ...empty, spec: "" }])}>Add line</Button>
      <p className="font-semibold">Total · {formatLKR(amount)}</p>
      {error && <p role="alert">{error}</p>}
      <div className="flex flex-wrap gap-2">
        <Button type="submit" variant="primary">Save draft</Button>
        <Button onClick={close}>Cancel</Button>
      </div>
    </form>
  </Card>;
}
