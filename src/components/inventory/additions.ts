"use client";

import { useSyncExternalStore } from "react";
import { assets, licenses, renewalQueue, type Asset, type License } from "@/lib/mock/inventory";
import { formatLKR } from "@/lib/utils";

const key = "inventory:additions:v1";
type Records = { assets: Asset[]; licenses: License[] };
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
  const queue = [...renewalQueue, ...due.map(l => ({
    product: l.product, days: l.daysToRenewal, seats: l.seatsTotal + " seats", cost: formatLKR(l.annual),
  }))].sort((a, b) => a.days - b.days);
  return { assets: data.assets, licenses: added, due, queue, ready: raw !== null, unavailable };
}

export function saveNew(record: Asset | License) {
  try {
    const data = read(snapshot());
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
    localStorage.setItem(key, JSON.stringify(data));
    window.dispatchEvent(new Event(key));
    return "";
  } catch {
    return "Unable to save. Check browser storage permissions and available space.";
  }
}
