import { clientKpis, clients, leadSources, leads } from "@/lib/mock/crm";
import type { ClientHealth } from "@/lib/mock/crm";

/**
 * Temporary stand-in for the real database queries.
 * Same function names as the full system, but returns mock data.
 */

export type Option = { id: string; name: string };

export type ClientRow = {
  id: string;
  name: string;
  industry: string;
  city: string;
  contact: string;
  projects: number;
  lifetime: number;
  outstanding: number;
  health: ClientHealth;
  owner: string;
  ownerId: string | null;
};

// "LKR 38.6M" -> 38600000, "-" -> 0
const toNumber = (s: string) => {
  const m = s.match(/([\d.]+)M/);
  return m ? Math.round(parseFloat(m[1]!) * 1_000_000) : 0;
};

export async function getOwners(): Promise<Option[]> {
  const names = Array.from(new Set(clients.map((c) => c.owner))).sort();
  return names.map((name) => ({ id: name, name }));
}

export async function getClients() {
  const rows: ClientRow[] = clients.map((c) => ({
    id: c.slug,
    name: c.name,
    industry: c.industry,
    city: c.city,
    contact: c.contact,
    projects: c.projects,
    lifetime: toNumber(c.lifetime),
    outstanding: toNumber(c.outstanding),
    health: c.health,
    owner: c.owner,
    ownerId: null,
  }));
  const k = (i: number) => clientKpis[i]!;
  return {
    rows,
    kpis: { total: k(0), active: k(1), lifetime: k(2), outstanding: k(3) },
  };
}

// ---------------------------------------------------------------------------
// Leads
// ---------------------------------------------------------------------------

export type LeadRow = {
  id: string;
  company: string;
  contact: string;
  contactTitle: string;
  email: string;
  industry: string;
  city: string;
  source: string;
  ownerId: string | null;
  owner: string;
  score: number;
  status: "New" | "Contacted" | "Qualified" | "Unqualified" | "Converted";
  interest: string;
  estValue: number;
  scoreNote: string;
  disqualifyReason: string | null;
  lastActivity: string;
  dealId: string | null;
  dealCode: string | null;
};

const SOURCE_BUCKET: Record<string, string> = { Website: "Website", Referral: "Referral", LinkedIn: "LinkedIn", Event: "Events", Events: "Events" };

export async function getLeads() {
  // Mock data has no database ids / deals yet, so those fields are null.
  const list: LeadRow[] = leads.map((l) => ({
    id: l.id,
    company: l.company,
    contact: l.contact,
    contactTitle: l.contactTitle,
    email: l.email,
    industry: l.industry,
    city: l.city,
    source: l.source,
    ownerId: null,
    owner: l.owner,
    score: l.score,
    status: l.status,
    interest: l.interest,
    estValue: l.estValue,
    scoreNote: l.scoreNote,
    disqualifyReason: null,
    lastActivity: l.lastActivity,
    dealId: null,
    dealCode: null,
  }));

  const counts: Record<string, number> = { All: list.length, New: 0, Contacted: 0, Qualified: 0, Unqualified: 0, Converted: 0 };
  for (const l of list) counts[l.status] = (counts[l.status] ?? 0) + 1;

  const bucketCounts = new Map<string, number>();
  for (const l of list) {
    const b = SOURCE_BUCKET[l.source] ?? "Other";
    bucketCounts.set(b, (bucketCounts.get(b) ?? 0) + 1);
  }
  const sources = leadSources.map((s) => ({ name: s.name, color: s.color, value: list.length ? Math.round(((bucketCounts.get(s.name) ?? 0) / list.length) * 100) : 0 }));
  return { leads: list, counts, sources, sourceOptions: [...new Set(["Website", "Referral", "LinkedIn", "Event", "Cold call", ...list.map((l) => l.source)])] };
}