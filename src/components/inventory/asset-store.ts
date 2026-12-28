"use client";

import type { Visit, ServiceRecord } from "./maintenance";
import { receivedAssets, useProcurement } from "./procurement-store";
import { useMemo, useSyncExternalStore } from "react";
import { assets as samples, type Asset as BaseAsset } from "@/lib/mock/inventory";

export type Asset = BaseAsset & {
  archived?: boolean;
  service?: Visit | null;
  serviceHistory?: ServiceRecord[];
};

const key = "inventory:assets:v1";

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

function read(raw: string): Asset[] {
  const data = JSON.parse(raw);
  if (!Array.isArray(data) || data.some(a => !a || typeof a.id !== "string" ||
    typeof a.tag !== "string" || typeof a.serial !== "string" ||
    !Array.isArray(a.history) || !Array.isArray(a.depreciation) || !a.po || !a.expense)) {
    throw new Error("Invalid asset data");
  }
  return data;
}

function merge(local: Asset[], received: Asset[]): Asset[] {
  const ids = new Set(local.map(a => a.id));
  return [...local, ...received.filter(a => !ids.has(a.id)), ...samples.filter(a => !ids.has(a.id))];
}

export function useAssets() {
  const { received, unavailable, ready } = useProcurement();
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  return useMemo(() => {
    try { return { assets: merge(read(raw ?? "[]"), received), ready: ready && raw !== null, unavailable }; }
    catch { return { assets: merge([], received), ready: true, unavailable: true }; }
  }, [raw, received, ready, unavailable]);
}

export function saveAsset(next: Asset, original?: Asset) {
  try {
    const local = read(snapshot());
    const all = merge(local, receivedAssets());
    const current = all.find(a => a.id === next.id);
    if (JSON.stringify(original) !== JSON.stringify(current)) {
      return "This record changed. Close the form and try again.";
    }
    for (const a of all) {
      if (a.id === next.id) continue;
      if (a.tag.toLowerCase() === next.tag.toLowerCase()) return "This asset tag is already in use.";
      if (a.serial.toLowerCase() === next.serial.toLowerCase()) return "This serial number is already in use.";
    }
    const updates = [next, ...local.filter(a => a.id !== next.id)];
    localStorage.setItem(key, JSON.stringify(updates));
    window.dispatchEvent(new Event(key));
    return "";
  } catch {
    return "Could not save. Check browser storage permissions and available space.";
  }
}
