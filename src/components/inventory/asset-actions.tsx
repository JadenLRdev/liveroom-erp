"use client";

import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { Pencil, Plus, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { currentUser } from "@/lib/mock/common";
import { assetCategories, assetLocations, assignees, type Asset } from "@/lib/mock/inventory";
import { saveAsset } from "./asset-store";

type Mode = "add" | "edit" | "assign";
const unassigned = "Unassigned";
const required = { required: true, maxLength: 100, pattern: ".*\\S.*" };

export function AssetActions({ asset, onSaved }: { asset?: Asset; onSaved?: () => void }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const [session, setSession] = useState<{ mode: Mode; original?: Asset }>();
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const original = session?.original;
  const assigning = session?.mode === "assign";
  const adding = session?.mode === "add";

  function open(mode: Mode) {
    setError("");
    setNotice("");
    setSession({ mode, original: asset });
  }

  useLayoutEffect(() => {
    if (session) dialog.current?.showModal();
  }, [session]);

  function purchaseDate(value?: string) {
    if (!value || /^\d{4}-/.test(value)) return value;
    const [day, month, year] = value.split(" ");
    const index = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ").indexOf(month);
    return [year, String(index + 1).padStart(2, "0"), day].join("-");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (key: string) => String(data.get(key) ?? "").trim();
    let next: Asset;
    let title: string;

    if (assigning && original) {
      const owner = field("owner") === unassigned ? null : field("owner");
      const location = field("location");
      const moved = location !== original.location;
      const reassigned = owner !== original.assignedTo;
      if (!moved && !reassigned) return setError("Choose a different assignee or location.");
      next = {
        ...original, assignedTo: owner, location,
        locationDetail: moved ? location : original.locationDetail,
        assigneeRole: reassigned ? undefined : original.assigneeRole,
        assigneeContext: reassigned ? undefined : original.assigneeContext,
        status: owner ? "In use" : "Available",
      };
      const changes = [];
      if (reassigned) changes.push(`${original.assignedTo ?? unassigned} → ${owner ?? unassigned}`);
      if (moved) changes.push(`${original.location} → ${location}`);
      title = changes.join(" · ");
    } else {
      const value = Number(field("value"));
      const bookValue = Number(field("bookValue"));
      if (bookValue > value) return setError("Book value cannot exceed purchase price.");
      const location = field("location");
      const category = assetCategories.find(c => c === field("category"));
      if (!category) return setError("Select a category.");
      const usefulLifeYears = Number(field("life"));
      const base: Asset = original ?? {
        id: "local-" + Array.from(crypto.getRandomValues(new Uint32Array(4)), n => n.toString(16)).join("-"), status: "Available", assignedTo: null,
        location, locationDetail: location, po: { number: "", requestId: "", approved: "" },
        expense: { id: "", category: "" }, maintenance: [], history: [], depreciation: [],
        name: "", tag: "", serial: "", model: "", category, vendor: "", warranty: "",
        purchaseDate: "", value, bookValue, usefulLifeYears,
      };
      next = {
        ...base, name: field("name"), tag: field("tag").toUpperCase(), category,
        serial: field("serial"), model: field("model"), vendor: field("vendor"),
        warranty: field("warranty"), purchaseDate: field("purchaseDate"),
        value, bookValue, usefulLifeYears,
        depreciation: value === base.value && usefulLifeYears === base.usefulLifeYears ? base.depreciation : [],
      };
      title = adding ? "Asset registered" : "Asset information updated";
    }
    next.history = [{ who: currentUser.name, title, sub: new Date().toLocaleString("en-GB") }, ...next.history];
    const problem = saveAsset(next, original);
    if (problem) return setError(problem);
    dialog.current?.close();
    onSaved?.();
    setNotice(`${next.tag} saved in this browser.`);
  }

  return (
    <>
      {!asset ? <Button variant="primary" icon={Plus} onClick={() => open("add")}>Add asset</Button> : (
        <>
          <Button icon={Pencil} onClick={() => open("edit")}>Edit asset</Button>
          {(asset.status === "Available" || asset.status === "In use") &&
            <Button variant="primary" icon={UserRound} onClick={() => open("assign")}>
              {asset.assignedTo ? "Transfer or return" : "Assign asset"}
            </Button>}
        </>
      )}
      {notice && <p role="status" className="text-sm text-success">{notice}</p>}
      <dialog ref={dialog} aria-labelledby={heading} onClose={() => setSession(undefined)}
        className="m-auto max-h-[90dvh] w-[min(94vw,640px)] overflow-y-auto rounded-card bg-surface text-ink shadow-dialog backdrop:bg-black/50">
        {session && (
          <form className="space-y-5 p-5" onSubmit={submit}>
            <h2 id={heading} className="text-xl font-bold">
              {adding ? "Add asset" : assigning ? "Assignment and location" : "Edit asset"}
            </h2>
            <p className="text-sm text-ink-2">{original && original.name + " · "}Demo changes stay in this browser.</p>
            <div className="grid gap-4 sm:grid-cols-2">
              {assigning ? (
                <Field label="Assigned to" hint="Select Unassigned to return the asset.">
                  <Select name="owner" defaultValue={original?.assignedTo ?? unassigned}
                    options={[...new Set([unassigned, ...assignees, original?.assignedTo ?? unassigned])]} />
                </Field>
              ) : (
                <>
                  <Field label="Asset name"><Input name="name" {...required} defaultValue={original?.name} /></Field>
                  <Field label="Asset tag"><Input name="tag" {...required} defaultValue={original?.tag} /></Field>
                  <Field label="Serial number"><Input name="serial" {...required} defaultValue={original?.serial} /></Field>
                  <Field label="Model"><Input name="model" {...required} defaultValue={original?.model} /></Field>
                  <Field label="Category"><Select name="category" options={assetCategories} defaultValue={original?.category} /></Field>
                  <Field label="Vendor"><Input name="vendor" {...required} defaultValue={original?.vendor} /></Field>
                  <Field label="Purchase date"><Input name="purchaseDate" type="date" required defaultValue={purchaseDate(original?.purchaseDate)} /></Field>
                  <Field label="Useful life (years)"><Input name="life" type="number" required min={1} max={100} defaultValue={original?.usefulLifeYears ?? 3} /></Field>
                  <Field label="Purchase price (LKR)"><Input name="value" type="number" min={0} max={1e12} required defaultValue={original?.value} /></Field>
                  <Field label="Book value (LKR)"><Input name="bookValue" type="number" min={0} max={1e12} required defaultValue={original?.bookValue} /></Field>
                  <Field label="Warranty (optional)"><Input name="warranty" maxLength={120} defaultValue={original?.warranty} /></Field>
                </>
              )}
              {(adding || assigning) && <Field label="Location">
                <Select name="location" options={assetLocations} defaultValue={original?.location} />
              </Field>}
            </div>
            {error && <p role="alert" className="text-sm text-danger">{error}</p>}
            <div className="flex justify-end gap-3">
              <Button onClick={() => dialog.current?.close()}>Cancel</Button>
              <Button type="submit" variant="primary">{adding ? "Save asset" : "Save changes"}</Button>
            </div>
          </form>
        )}
      </dialog>
    </>
  );
}
