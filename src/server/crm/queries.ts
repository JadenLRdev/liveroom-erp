import { clientKpis, clients } from "@/lib/mock/crm";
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