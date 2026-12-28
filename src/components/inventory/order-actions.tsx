"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { assetCategories, type Asset } from "@/lib/mock/inventory";
import { useAssets } from "./asset-store";
import { recordOrder, type Order } from "./procurement-store";
import { RequestDraft } from "./request-draft";

export function OrderActions({ order }: { order: Order }) {
  const [error, setError] = useState("");
  const [rejecting, setRejecting] = useState(false);
  const manager = order.status === "Requested";
  const po = order.code.replace(/^PR-/, "PO-");
  const reviewer = manager ? "Manager" : "Finance";

  function update(changes: Partial<Order>, action: string, who = "Inventory") {
    setError(recordOrder({ ...order, ...changes }, order, action, who));
  }

  return <Card>
    <CardHeader title={order.archived ? "Archived request" : manager ? "Manager approval" : order.status}
      subtitle="Demo only · Changes stay in this browser." />
    {!order.archived && <>
      {(order.status === "Draft" || order.status === "Rejected") && <RequestDraft order={order} />}
      {order.status === "Draft" &&
        <Button onClick={() => update({ status: "Requested" }, "Submitted request", order.requestedBy)}>Submit for approval</Button>}
      {(manager || order.status === "Finance approval") && (rejecting ?
        <form className="space-y-3" onSubmit={e => {
          e.preventDefault();
          const reason = String(new FormData(e.currentTarget).get("reason") ?? "").trim();
          if (!reason) return setError("Enter a rejection reason.");
          update({ status: "Rejected" }, "Rejected · " + reason, reviewer);
        }}>
          <Field label="Rejection reason"><Input name="reason" required maxLength={240} /></Field>
          <Button type="submit" variant="danger">Confirm rejection</Button>
          <Button onClick={() => { setRejecting(false); setError(""); }}>Cancel</Button>
        </form> :
        <div className="flex flex-wrap gap-2">
          {manager ?
            <Button variant="primary" onClick={() => update({ status: "Finance approval" }, "Manager approved", reviewer)}>Approve as manager</Button> :
            <Button variant="primary" onClick={() => update({ status: "PO issued", po }, "Finance approved · Issued " + po, reviewer)}>Approve and issue PO</Button>}
          <Button onClick={() => setRejecting(true)}>Reject</Button>
        </div>)}
      {order.status === "PO issued" && <Receipt order={order} />}
    </>}
    <Button variant="ghost" onClick={() => update({ archived: !order.archived }, order.archived ? "Restored" : "Archived")}>
      {order.archived ? "Restore request" : "Archive request"}
    </Button>
    {error && <p role="alert">{error}</p>}
  </Card>;
}

const service = "No asset (service or license)";
function Receipt({ order }: { order: Order }) {
  const { assets, unavailable } = useAssets();
  const [error, setError] = useState("");
  const [selection, setSelection] = useState<string[]>([]);
  const count = order.lineItems.reduce((n, l, i) => n + (assetCategories.some(c => c === selection[i]) ? l.qty : 0), 0);

  function receive(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const location = String(new FormData(e.currentTarget).get("location") ?? "").trim();
    if (count && !location) return setError("Enter a receiving location.");
    const registered: Asset[] = [];
    const date = new Date().toLocaleDateString("sv-SE");
    for (const [i, line] of order.lineItems.entries()) {
      if (selection[i] === service) continue;
      const category = assetCategories.find(c => c === selection[i]);
      if (!category) return setError("Choose a category or no asset for every line.");
      for (let n = 1; n <= line.qty; n++) {
        const tag = "AV-" + order.po.slice(3) + "-" + (i + 1) + "-" + n;
        const id = "local-" + tag.toLowerCase();
        const serial = "TEMP-" + tag;
        if (assets.some(a => a.id === id || a.tag.toUpperCase() === tag || a.serial.toUpperCase() === serial))
          return setError("Existing asset conflicts with " + tag + ". Check the register.");
        registered.push({
          id, tag, serial, name: line.item, model: line.spec || line.item, category,
          location, locationDetail: location, assignedTo: null, status: "Available",
          vendor: order.vendor, value: line.unitPrice, bookValue: line.unitPrice,
          purchaseDate: date, warranty: "", usefulLifeYears: 3,
          po: { number: order.po, requestId: order.id, approved: order.approvals.findLast(a => a.action.startsWith("Finance approved"))?.time ?? "" },
          expense: { id: order.expense ?? "", category: "Hardware" }, maintenance: [], depreciation: [],
          history: [{ who: "Inventory", title: "Received from " + order.po, sub: date + " · " + location }],
        });
      }
    }
    const receipt = "Received " + date + " · Assets added: " + registered.length;
    setError(recordOrder({ ...order, registered, status: "Received", receivedNote: receipt }, order, receipt, "Inventory"));
  }

  return <form onSubmit={receive} className="space-y-3">
    <p className="text-sm">Confirm the entire delivery for {order.po}. Choose which items to register.</p>
    {order.lineItems.map((l, i) =>
      <Field key={i} label={l.qty + " × " + l.item}>
        <Select options={["Choose category", ...assetCategories, service]} onChange={e => {
          const next = [...selection];
          next[i] = e.target.value;
          setSelection(next);
        }} />
      </Field>)}
    {count > 0 && <>
      <Field label="Receiving location"><Input name="location" required maxLength={70} /></Field>
      <p className="text-sm">Replace temporary serials in the register. Useful life defaults to three years.</p>
    </>}
    <Button type="submit" disabled={unavailable} variant="primary">Receive order ({count} assets)</Button>
    {unavailable && <p role="alert">Asset storage unavailable.</p>}
    {error && <p role="alert">{error}</p>}
  </form>;
}
