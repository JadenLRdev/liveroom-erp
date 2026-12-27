"use client";

import { useState, useSyncExternalStore } from "react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Field, Input } from "@/components/ui/form";
import { formatLKR } from "@/lib/utils";

const storageKey = "inventory:request-draft:v1";
const empty = { item: "", vendor: "", qty: "1", cost: "" };

function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(storageKey, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(storageKey, refresh);
  };
}

function snapshot() {
  try { return localStorage.getItem(storageKey); }
  catch { return null; }
}

function readDraft(raw: string | null): typeof empty | null {
  if (!raw) return null;
  try {
    const data = JSON.parse(raw);
    return Object.keys(empty).every(k => typeof data[k] === "string") ? data : null;
  } catch { return null; }
}

export function RequestDraft() {
  const saved = readDraft(useSyncExternalStore(subscribe, snapshot, () => null));
  const [draft, setDraft] = useState<typeof empty | null>(null);
  const [message, setMessage] = useState("");
  function save(value: typeof empty | null) {
    try {
      if (value) localStorage.setItem(storageKey, JSON.stringify(value));
      else localStorage.removeItem(storageKey);
      window.dispatchEvent(new Event(storageKey));
      setMessage(value ? "Saved on this browser. No request was submitted." : "Draft removed.");
      setDraft(null);
    } catch {
      setMessage("Browser storage is unavailable. Changes could not be saved.");
    }
  }

  return (
    <Card>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="font-bold">{saved ? "Draft · " + saved.item : "Purchase request draft"}</h2>
          <p className="text-sm text-ink-2">
            {saved ? saved.vendor + " · " + formatLKR(Number(saved.qty) * Number(saved.cost), { decimals: 2 }) : "One local draft, visible only in this browser."}
          </p>
        </div>
        {!draft && <Button variant="primary" onClick={() => { setDraft(saved ?? empty); setMessage(""); }}>
          {saved ? "Edit draft" : "New draft"}
        </Button>}
      </div>
      {draft && (
        <form className="space-y-4" onSubmit={e => {
          e.preventDefault();
          save({ ...draft, item: draft.item.trim(), vendor: draft.vendor.trim() });
        }}>
          <div className="grid gap-3 sm:grid-cols-2">
            <Field label="Item"><Input required pattern=".*\S.*" maxLength={100} value={draft.item}
              onChange={e => setDraft({ ...draft, item: e.target.value })} /></Field>
            <Field label="Vendor"><Input required pattern=".*\S.*" maxLength={100} value={draft.vendor}
              onChange={e => setDraft({ ...draft, vendor: e.target.value })} /></Field>
            <Field label="Quantity"><Input type="number" required min={1} max={100000} value={draft.qty}
              onChange={e => setDraft({ ...draft, qty: e.target.value })} /></Field>
            <Field label="Unit price (LKR)"><Input type="number" required min="0.01" max={1000000000} step="0.01" value={draft.cost}
              onChange={e => setDraft({ ...draft, cost: e.target.value })} /></Field>
          </div>
          <p className="text-sm font-semibold">Estimated total · {formatLKR(Number(draft.qty) * Number(draft.cost), { decimals: 2 })}</p>
          <div className="flex flex-wrap gap-2">
            <Button type="submit" variant="primary">Save draft</Button>
            <Button onClick={() => setDraft(null)}>Cancel</Button>
            {saved && <Button variant="ghost" onClick={() => {
              if (window.confirm("Delete the saved draft from this browser?")) save(null);
            }}>Delete draft</Button>}
          </div>
        </form>
      )}
      {message && <p role="status" className="text-sm text-ink-2">{message}</p>}
    </Card>
  );
}
