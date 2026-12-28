import { maintenanceDue } from "@/lib/mock/inventory";
import type { Asset } from "./asset-store";

export type Visit = { task: string; date: string; provider?: string; started?: string };
export type ServiceRecord = Visit & {
  closed: string;
  outcome: "Completed" | "Cancelled";
  notes: string;
  cost?: number;
};

export function serviceFor(asset: Asset): Visit | null {
  if (asset.service !== undefined) return asset.service;
  const sample = maintenanceDue.find(m => m.href === "/inventory/assets/" + asset.id);
  if (!sample && asset.status !== "Maintenance") return null;
  const fact = (label: string) => asset.maintenance.find(m => m.label === label)?.value;
  const [day, month, year] = (fact("Next service") ?? "").split(" ");
  const index = "Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec".split(" ").indexOf(month);
  return {
    task: fact("Issue") ?? sample?.sub.split(" | ")[1] ?? "Repair",
    date: year && index >= 0 ? [year, String(index + 1).padStart(2, "0"), day.padStart(2, "0")].join("-") : "",
  };
}

export function serviceState(asset: Asset, today: string) {
  if (asset.status === "Maintenance") return "In service";
  const visit = serviceFor(asset);
  if (!visit) return "Unscheduled";
  if (visit.date && visit.date < today) return "Overdue";
  return visit.date === today ? "Due today" : "Scheduled";
}

export function localDate() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}
