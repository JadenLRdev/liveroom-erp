"use client";

import { useId, useLayoutEffect, useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Field, Input } from "@/components/ui/form";
import { StatRow } from "@/components/ui/misc";
import { formatLKR } from "@/lib/utils";
import { plusDays, saveLicense, today, type Subscription } from "./license-store";

const labels = {
  add: "Add license", edit: "Edit license", renew: "Renew license", seats: "Manage seats",
  archive: "Archive license", restore: "Restore license", view: "License details",
};
type Mode = keyof typeof labels;

export function LicenseEditor({ original, close, saved }: {
  original?: Subscription;
  close: () => void;
  saved: (message: string, archived: boolean) => void;
}) {
  const [mode, setMode] = useState<Mode>(original ? "view" : "add");
  const [error, setError] = useState("");
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useId();
  const editing = mode === "edit" || mode === "add";
  const renewing = mode === "renew";
  const minimum = renewing && original ? plusDays(original.renews > today() ? original.renews : today(), 1) : undefined;

  useLayoutEffect(() => {
    const el = ref.current!;
    el.showModal();
    return () => el.close();
  }, []);

  function change(to: Mode) {
    setMode(to);
    setError("");
    ref.current?.scrollTo(0, 0);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    const field = (name: string) => String(data.get(name) ?? "").trim();
    const next: Subscription = original ? { ...original } : {
      id: "lic-" + crypto.getRandomValues(new Uint32Array(4)).join("-"),
      product: "", vendor: "", seatsUsed: 0, seatsTotal: 1, annual: 0, renews: "", archived: false, history: [],
    };
    if (editing) {
      next.product = field("product");
      next.vendor = field("vendor");
      if (!next.product || !next.vendor) return setError("Enter a product and vendor.");
    }
    if (editing || renewing) {
      next.annual = Number(field("annual"));
      next.renews = field("renews");
      if (minimum && next.renews < minimum) return setError("Choose a later renewal date.");
    }
    if (editing || mode === "seats") {
      next.seatsTotal = Number(field("total"));
      next.seatsUsed = Number(field("used"));
      if (next.seatsUsed > next.seatsTotal) return setError("Allocated seats cannot exceed total seats.");
    }
    if (mode === "archive" || mode === "restore") next.archived = mode === "archive";
    const summary = {
      add: "License added", edit: "License updated", seats: "Seats updated", renew: "Renewal recorded",
      archive: "License archived", restore: "License restored", view: "",
    }[mode];
    const action = [summary, next.renews, next.seatsUsed + "/" + next.seatsTotal + " seats", formatLKR(next.annual, { decimals: 2 })].join(" · ");
    const problem = saveLicense(next, original, action);
    if (problem) return setError(problem);
    saved(next.product + " · " + summary, next.archived);
  }

  return (
    <dialog ref={ref} aria-labelledby={heading} onCancel={close}
      className="m-auto max-h-[90dvh] w-[min(94vw,560px)] overflow-y-auto rounded-card bg-surface p-5 text-ink shadow-dialog backdrop:bg-black/50">
      <div className="mb-4 flex items-start justify-between gap-3">
        <div>
          <h2 id={heading} className="text-xl font-bold">{labels[mode]}</h2>
          {original && <p className="text-sm text-ink-2">{original.product} · {original.vendor}</p>}
        </div>
        <Button size="sm" onClick={close}>Close</Button>
      </div>
      {mode === "view" && original ? (
        <div className="space-y-4">
          <StatRow label="Annual cost" value={formatLKR(original.annual, { decimals: 2 })} />
          <StatRow label="Next renewal" value={original.renews} />
          <StatRow label="Seats available" value={original.seatsTotal - original.seatsUsed} />
          <div className="flex flex-wrap gap-2">
            {original.archived ? <Button variant="primary" onClick={() => change("restore")}>Restore</Button> :
              <>
                <Button variant="primary" onClick={() => change("renew")}>Renew</Button>
                <Button onClick={() => change("seats")}>Manage seats</Button>
                <Button onClick={() => change("edit")}>Edit</Button>
                <Button variant="ghost" onClick={() => change("archive")}>Archive</Button>
              </>}
          </div>
          <h3 className="border-t border-line pt-4 font-semibold">Activity history</h3>
          {!original.history.length && <p className="text-sm text-ink-2">No local changes yet.</p>}
          {original.history.map(entry => <div className="text-sm" key={entry.at}>
            <p>{entry.action}</p>
            <p className="text-xs text-ink-2">{entry.by} · {new Date(entry.at).toLocaleString()}</p>
          </div>)}
        </div>
      ) : (
        <form key={mode} className="space-y-4" onSubmit={submit}>
          {editing && <>
            <Field label="Product"><Input name="product" required maxLength={100} defaultValue={original?.product} /></Field>
            <Field label="Vendor"><Input name="vendor" required maxLength={100} defaultValue={original?.vendor} /></Field>
          </>}
          {(editing || mode === "seats") && <div className="grid grid-cols-2 gap-3">
            <Field label="Total seats"><Input name="total" type="number" min={1} max={1000000} required defaultValue={original?.seatsTotal ?? 1} /></Field>
            <Field label="Allocated seats"><Input name="used" type="number" min={0} max={1000000} required defaultValue={original?.seatsUsed ?? 0} /></Field>
          </div>}
          {(editing || renewing) && <>
            <Field label="Annual cost (LKR)"><Input name="annual" type="number" required min={0} max={1e12} step="0.01" defaultValue={original?.annual} /></Field>
            <Field label="Next renewal" hint={minimum ? "Earliest date: " + minimum : undefined}>
              <Input name="renews" type="date" required min={minimum ?? "1900-01-01"} max="9999-12-31" defaultValue={renewing ? undefined : original?.renews} />
            </Field>
          </>}
          {mode === "archive" && <p>Exclude this subscription from totals and reminders? You can restore it from Archived.</p>}
          {mode === "restore" && <p>Include this license in the register, costs and renewal reminders again?</p>}
          {renewing && <p className="text-sm text-ink-2">Records a renewal in this browser only. No vendor will be contacted or charged.</p>}
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <div className="flex flex-wrap justify-end gap-2">
            <Button onClick={() => original ? change("view") : close()}>Cancel</Button>
            <Button type="submit" variant={mode === "archive" ? "danger" : "primary"}>
              {editing || mode === "seats" ? "Save license" : renewing ? "Record renewal" : labels[mode]}
            </Button>
          </div>
        </form>
      )}
    </dialog>
  );
}
