"use client";

import { useMemo, useSyncExternalStore } from "react";
import { licenses as samples, licenseStatusTone, type License } from "@/lib/mock/inventory";
import { currentUser } from "@/lib/mock/common";

export type Subscription = Omit<License, "daysToRenewal" | "status"> & {
  archived: boolean;
  history: { action: string; at: string; by: string }[];
};

export const tones = { ...licenseStatusTone, Expired: "danger" } as const;
const key = "inventory:licenses:v1";
const dayMs = 86400000;

export function today() {
  const date = new Date();
  return new Date(date.getTime() - date.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function plusDays(date: string, count: number) {
  return new Date(Date.parse(date) + count * dayMs).toISOString().slice(0, 10);
}

export function renewalLabel(days: number) {
  if (days === 0) return "Due today";
  const interval = Math.abs(days) + (Math.abs(days) === 1 ? " day" : " days");
  return days < 0 ? interval + " overdue" : "In " + interval;
}

function seed(day: string): Subscription[] {
  return samples.map(l => ({
    id: l.id, product: l.product, vendor: l.vendor, seatsUsed: l.seatsUsed,
    seatsTotal: l.seatsTotal, annual: l.annual, renews: plusDays(day, l.daysToRenewal),
    archived: false, history: [],
  }));
}

function read(raw: string): Subscription[] {
  const rows = JSON.parse(raw);
  if (!Array.isArray(rows) || rows.some(row =>
    !row || ![row.id, row.product, row.vendor].every(v => typeof v === "string" && v.trim()) ||
    !Number.isSafeInteger(row.seatsTotal) || row.seatsTotal < 1 ||
    !Number.isSafeInteger(row.seatsUsed) || row.seatsUsed < 0 || row.seatsUsed > row.seatsTotal ||
    !Number.isFinite(row.annual) || row.annual < 0 || typeof row.archived !== "boolean" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(row.renews) || !Number.isFinite(Date.parse(row.renews)) ||
    !Array.isArray(row.history) || row.history.some((e: Subscription["history"][number]) =>
      !e || ![e.action, e.at, e.by].every(v => typeof v === "string"))
  )) throw new Error("Invalid license data");
  return rows;
}

function subscribe(refresh: () => void) {
  try {
    if (localStorage.getItem(key) === null) localStorage.setItem(key, JSON.stringify(seed(today())));
  } catch { /* Show the read-only samples when browser storage is unavailable. */ }
  window.addEventListener(key, refresh);
  window.addEventListener("storage", refresh);
  window.addEventListener("focus", refresh);
  const timer = window.setInterval(refresh, 60000);
  refresh();
  return () => {
    window.removeEventListener(key, refresh);
    window.removeEventListener("storage", refresh);
    window.removeEventListener("focus", refresh);
    window.clearInterval(timer);
  };
}

function snapshot() {
  try { return today() + (localStorage.getItem(key) ?? ""); }
  catch { return today(); }
}

function describe(record: Subscription, day: string) {
  const daysToRenewal = (Date.parse(record.renews) - Date.parse(day)) / dayMs;
  const status: keyof typeof tones = daysToRenewal < 0 ? "Expired" :
    daysToRenewal <= 10 ? "Expiring" : daysToRenewal <= 30 ? "Renew soon" :
    record.seatsUsed / record.seatsTotal <= 0.8 ? "Under-used" : "Active";
  return { record, daysToRenewal, status };
}

export function useLicenses() {
  const raw = useSyncExternalStore(subscribe, snapshot, () => null);
  return useMemo(() => {
    // The initial HTML uses a fixed date to avoid reading the clock during prerendering.
    const day = raw?.slice(0, 10) ?? "2026-10-18";
    let unavailable = false;
    let records: Subscription[];
    try { records = raw === null ? seed(day) : read(raw.slice(10)); }
    catch { unavailable = true; records = seed(day); }
    const all = records.map(r => describe(r, day)).sort((a, b) => a.daysToRenewal - b.daysToRenewal);
    const current = all.filter(l => !l.record.archived);
    const due = current.filter(l => l.daysToRenewal >= 0 && l.daysToRenewal <= 30);
    const expired = current.filter(l => l.daysToRenewal < 0);
    return { all, current, due, expired, unavailable, ready: raw !== null };
  }, [raw]);
}

export function saveLicense(next: Subscription, original: Subscription | undefined, action: string) {
  try {
    const records = read(localStorage.getItem(key) ?? "");
    const current = records.find(l => l.id === next.id);
    if (JSON.stringify(original) !== JSON.stringify(current)) {
      return "This license changed in another window. Close and reopen the form.";
    }
    const normalize = (value: string) => value.trim().toLowerCase();
    const duplicate = records.find(l => l.id !== next.id &&
      normalize(l.product) === normalize(next.product) && normalize(l.vendor) === normalize(next.vendor));
    if (duplicate) return duplicate.archived ? "This license is archived. Restore it instead." : "This product and vendor already exist.";
    const entry = { action, at: new Date().toISOString(), by: currentUser.name };
    const updated = { ...next, history: [entry, ...next.history] };
    const result = JSON.stringify([updated, ...records.filter(l => l.id !== next.id)]);
    read(result);
    localStorage.setItem(key, result);
    window.dispatchEvent(new Event(key));
    return "";
  } catch {
    return "License could not be saved. Check your entries and browser storage.";
  }
}
