import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatLKR(value: number, opts: { compact?: boolean; decimals?: number } = {}) {
  if (opts.compact) {
    if (Math.abs(value) >= 1_000_000) return `LKR ${(value / 1_000_000).toFixed(opts.decimals ?? 1)}M`;
    if (Math.abs(value) >= 1_000) return `LKR ${(value / 1_000).toFixed(opts.decimals ?? 0)}K`;
  }
  return `LKR ${formatNumber(value, opts.decimals ?? 0)}`;
}

export function formatNumber(value: number, decimals = 0) {
  return value.toLocaleString("en-US", { minimumFractionDigits: decimals, maximumFractionDigits: decimals });
}

export function initials(name: string) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join("");
}


const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** ISO date -> "18 Oct 2026" (or "18 Oct" without the year). */
export function fmtDate(value: string | Date | null | undefined, withYear = true) {
  if (!value) return "-";
  const iso = typeof value === "string" ? value.slice(0, 10) : value.toISOString().slice(0, 10);
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return String(value);
  return `${d} ${MONTHS[Number(m) - 1]}${withYear ? ` ${y}` : ""}`;
}

/** Date -> "18 Oct, 09:15" in Sri Lanka time. */
export function fmtDateTime(value: string | Date | null | undefined) {
  if (!value) return "-";
  const d = typeof value === "string" ? new Date(value) : value;
  return d.toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit", hour12: false, timeZone: "Asia/Colombo" });
}

/** Today's date as an ISO string ("2026-11-24"). */
export function todayIso() {
  return new Date().toISOString().slice(0, 10);
}