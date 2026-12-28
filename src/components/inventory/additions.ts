"use client";

import { useSyncExternalStore } from "react";
import { procurementRequests, type ProcurementRequest, type AssetStatus, assets, licenses, renewalQueue, type Asset, type License } from "@/lib/mock/inventory";
import { formatLKR } from "@/lib/utils";

const key = "inventory:additions:v1";
export type Records = {
  assets: Asset[];
  licenses: License[];
  changes?: Record<string, Asset>;
  renewed?: Record<string, License>;
  orders?: Record<string, ProcurementRequest>;
};
function read(raw: string): Records {
  const data = JSON.parse(raw);
  if (!Array.isArray(data.assets) || !Array.isArray(data.licenses)) throw new Error("Invalid inventory data");
  return data;
}

function snapshot() {
  try { return localStorage.getItem(key) ?? '{"assets":[],"licenses":[]}'; }
  catch { return ""; }
}

function subscribe(update: () => void) {
  window.addEventListener(key, update);
  window.addEventListener("storage", update);
  return () => {
    window.removeEventListener(key, update);
    window.removeEventListener("storage", update);
  };
}

export function today() {
  const date = new Date();
  return new Date(date.valueOf() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function classify(l: License): License {
  const days = (Date.parse(l.renews) - Date.parse(today())) / 86400000;
  return { ...l, daysToRenewal: days, status: days <= 10 ? "Expiring" : days <= 30 ? "Renew soon" :
    l.seatsUsed / l.seatsTotal <= 0.8 ? "Under-used" : "Active" };
}

export function useAdditions() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  let data: Records = { assets: [], licenses: [] };
  let unavailable = false;
  try { if (raw !== null) data = read(raw); }
  catch { unavailable = true; }
  const added = data.licenses.map(classify);
  const due = added.filter(l => l.daysToRenewal <= 30);
  const renewed: Record<string, License> = Object.fromEntries(
    Object.entries(data.renewed ?? {}).map(([id, l]) => [id, classify(l)]));
  const replaced = Object.values(renewed);
  const upcoming = [...due, ...replaced.filter(l => l.daysToRenewal <= 30)];
  const queue = [...renewalQueue.filter(r => !replaced.some(l => l.product === r.product)), ...upcoming.map(l => ({
    product: l.product, days: l.daysToRenewal, seats: l.seatsTotal + " seats", cost: formatLKR(l.annual),
  }))].sort((a, b) => a.days - b.days);
  const register = [...data.assets, ...assets].map(a => data.changes?.[a.id] ?? a);
  const delta = (status: AssetStatus) => register.filter(a => a.status === status).length -
    assets.filter(a => a.status === status).length;
  const orders = procurementRequests.map(r => data.orders?.[r.id] ?? r);
  const renewalCount = 14 + upcoming.length - replaced.length;
  return { assets: data.assets, register, delta, orders, renewed, renewalCount, licenses: added,
    due, queue, ready: raw !== null, unavailable };
}

export function updateRecords(update: (data: Records) => string | void) {
  try {
    const data = read(snapshot());
    const problem = update(data);
    if (problem) return problem;
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event(key));
    return "";
  } catch {
    return "Unable to save. Check browser storage permissions and available space.";
  }
}

export function saveNew(record: Asset | License) {
  return updateRecords(data => {
    if ("tag" in record) {
      const all = [...assets, ...data.assets];
      if (all.some(a => a.tag.toUpperCase() === record.tag)) return "This asset tag is already registered.";
      if (all.some(a => a.serial.toUpperCase() === record.serial.toUpperCase())) return "This serial number is already registered.";
      data.assets.unshift(record);
    } else {
      if ([...licenses, ...data.licenses].some(l => l.product.toLowerCase() === record.product.toLowerCase()))
        return "This product is already registered.";
      data.licenses.unshift(record);
    }
  });
}

export function saveAsset(original: Asset, next: Asset) {
  return updateRecords(data => {
    const current = data.changes?.[original.id] ?? [...data.assets, ...assets].find(a => a.id === original.id);
    if (JSON.stringify(current) !== JSON.stringify(original)) return "Record changed. Refresh and try again.";
    data.changes = { ...data.changes, [original.id]: next };
  });
}
