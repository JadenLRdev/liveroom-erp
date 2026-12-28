"use client";

import { useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { assetCategories, assetLocations } from "@/lib/mock/inventory";
import { currentUser } from "@/lib/mock/common";
import { Dialog } from "./dialog";
import { classify, saveNew, today } from "./additions";

const text = { required: true, maxLength: 90, pattern: ".*\\S.*" };
const money = { type: "number", required: true, min: 0, max: 999999999999, step: 1 };

export function AddRecord({ kind }: { kind: "Asset" | "License" }) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const asset = kind === "Asset";

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const get = (key: string) => String(data.get(key) ?? "").trim();
    const vendor = get("vendor");
    const name = get("name");
    const id = "local-" + Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16)).join("-");
    let problem: string;
    if (asset) {
      const category = assetCategories.find(c => c === get("category"));
      if (!category) return setError("Select an asset category.");
      const location = get("location");
      const value = Number(get("value"));
      const bookValue = get("book") ? Number(get("book")) : value;
      if (bookValue > value) return setError("Book value cannot exceed purchase cost.");
      problem = saveNew({
        id, name, vendor, category, location, locationDetail: location, value, bookValue,
        tag: get("tag").toUpperCase(), serial: get("serial"), model: get("model") || name,
        assignedTo: null, status: "Available", purchaseDate: get("purchase"), warranty: get("warranty") || "Not specified",
        usefulLifeYears: Number(get("life")), maintenance: [{ label: "Last service", value: "Never" }],
        po: { number: "", requestId: "", approved: "" }, expense: { id: "", category: "" }, depreciation: [],
        history: [{ who: currentUser.name, title: "Asset registered", sub: today() + " · " + location }],
      });
    } else {
      const seatsUsed = Number(get("used")), seatsTotal = Number(get("total"));
      if (seatsUsed > seatsTotal) return setError("Seats used cannot exceed total seats.");
      problem = saveNew(classify({ id, product: name, vendor, seatsUsed, seatsTotal,
        annual: Number(get("annual")), renews: get("renews"), daysToRenewal: 0, status: "Active" }));
    }
    if (problem) return setError(problem);
    setNotice(name + " added to this browser.");
    setOpen(false);
  }

  return <>
    <Button variant="primary" icon={Plus} onClick={() => { setNotice(""); setError(""); setOpen(true); }}>Add {kind}</Button>
    {notice && <p role="status" className="text-sm text-success">{notice}</p>}
    <Dialog title={"Add " + kind} subtitle="Saved in this browser only." open={open} onClose={() => setOpen(false)}>
      {open && <form onSubmit={submit} className="space-y-4">
        <div className="grid gap-3 sm:grid-cols-2">
          <Field label={asset ? "Asset name" : "Product name"}><Input name="name" {...text} /></Field>
          <Field label="Vendor"><Input name="vendor" {...text} /></Field>
          {asset ? <>
            <Field label="Asset tag"><Input name="tag" {...text} /></Field>
            <Field label="Serial number"><Input name="serial" {...text} /></Field>
            <Field label="Category"><Select name="category" options={assetCategories} /></Field>
            <Field label="Location"><Select name="location" options={assetLocations} /></Field>
            <Field label="Model (optional)"><Input name="model" maxLength={90} /></Field>
            <Field label="Warranty (optional)"><Input name="warranty" maxLength={90} /></Field>
            <Field label="Purchase date"><Input name="purchase" type="date" required max={today()} defaultValue={today()} /></Field>
            <Field label="Useful life (years)"><Input name="life" type="number" min={1} max={100} required defaultValue={3} /></Field>
            <Field label="Purchase cost (LKR)"><Input name="value" {...money} /></Field>
            <Field label="Book value (LKR)"><Input name="book" {...money} required={false} placeholder="Defaults to purchase cost" /></Field>
          </> : <>
            <Field label="Total seats"><Input name="total" type="number" required min={1} max={1000000} /></Field>
            <Field label="Seats used"><Input name="used" type="number" required min={0} defaultValue={0} /></Field>
            <Field label="Annual cost (LKR)"><Input name="annual" {...money} /></Field>
            <Field label="Renewal date"><Input name="renews" type="date" required min={today()} /></Field>
          </>}
        </div>
        {error && <p role="alert" className="text-sm text-danger">{error}</p>}
        <div className="flex flex-wrap justify-end gap-2">
          <Button onClick={() => setOpen(false)}>Cancel</Button>
          <Button type="submit" variant="primary">Save {kind}</Button>
        </div>
      </form>}
    </Dialog>
  </>;
}
