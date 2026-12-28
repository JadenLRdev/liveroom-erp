"use client";

import { useMemo, useSyncExternalStore } from "react";
import {
  procurementRequests, procurementStatusTone, type ProcurementRequest,
  type ApprovalEntry, type Asset,
} from "@/lib/mock/inventory";

export const tones = { ...procurementStatusTone, Draft: "neutral" as const };
export type Order = Omit<ProcurementRequest, "status" | "budget" | "boardTitle" | "boardDate" | "amountLabel"> & {
  status: keyof typeof tones;
  budget?: ProcurementRequest["budget"];
  registered?: Asset[];
};

const key = "inventory:procurement:v1";
function subscribe(refresh: () => void) {
  window.addEventListener("storage", refresh);
  window.addEventListener(key, refresh);
  return () => {
    window.removeEventListener("storage", refresh);
    window.removeEventListener(key, refresh);
  };
}

function snapshot() {
  try { return localStorage.getItem(key) ?? "[]"; }
  catch { return ""; }
}

function read(raw: string): Order[] {
  const data = JSON.parse(raw);
  if (!Array.isArray(data) || data.some(r => !r || typeof r.id !== "string" ||
    !Object.hasOwn(tones, r.status) || !Array.isArray(r.lineItems) || !Array.isArray(r.approvals) ||
    (r.registered && !Array.isArray(r.registered)))) throw new Error("Invalid procurement data");
  return data;
}

function merge(local: Order[]): Order[] {
  const ids = new Set(local.map(r => r.id));
  return [...local, ...procurementRequests.filter(r => !ids.has(r.id))];
}

export function receivedAssets() {
  return read(snapshot()).flatMap(r => r.registered ?? []);
}

export function useProcurement() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  return useMemo(() => {
    try {
      const orders = merge(read(raw ?? "[]"));
      return { orders, received: orders.flatMap(r => r.registered ?? []), unavailable: false, ready: raw !== null };
    } catch {
      return { orders: merge([]), received: [], unavailable: true, ready: true };
    }
  }, [raw]);
}

// Store the receipt and its assets together so a failed write cannot leave a partial delivery.
export function recordOrder(next: Order, original: Order | undefined, action: string, who: string) {
  try {
    const local = read(snapshot());
    const all = merge(local);
    const current = all.find(r => r.id === next.id);
    if (JSON.stringify(current) !== JSON.stringify(original) ||
      all.some(r => r.code === next.code && r.id !== next.id)) {
      return "The request changed. Reload before trying again.";
    }
    const approvals = next.approvals.filter(a => a.state !== "pending");
    const entry: ApprovalEntry = {
      who, action, time: new Date().toLocaleString("en-GB"),
      state: action.startsWith("Rejected") ? "rejected" : "done",
    };
    approvals.push(entry);
    if (!next.archived && (next.status === "Requested" || next.status === "Finance approval")) {
      const role = next.status === "Requested" ? "Manager" : "Finance";
      approvals.push({ who: role, action: role + " approval", state: "pending", time: "Awaiting review" });
    }
    localStorage.setItem(key, JSON.stringify([{ ...next, approvals }, ...local.filter(r => r.id !== next.id)]));
    window.dispatchEvent(new Event(key));
    return "";
  } catch {
    return "Could not save. Check browser storage permissions and available space.";
  }
}
