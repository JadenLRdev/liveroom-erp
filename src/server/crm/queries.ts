import { allDeals, billingTypes, clientKpis, clients, contracts, conversionFunnel, dealDetails, getClientProfile as mockClientProfile, leadSources, leads, pipelineDeals, pipelineKpis, proposalDraft, proposalTemplates, proposals, recentWins, renewals, slugify, topPerformers, wonVsTarget } from "@/lib/mock/crm";
import { formatLKR } from "@/lib/utils";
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

// ---------------------------------------------------------------------------
// Sales pipeline
// ---------------------------------------------------------------------------

export type OpenStage = "Lead" | "Qualified" | "Proposal" | "Negotiation";

export type BoardDeal = {
  id: string;
  code: string;
  clientId: string;
  client: string;
  title: string;
  value: number;
  probability: number;
  ownerId: string | null;
  owner: string;
  close: string;
  expectedClose: string | null;
  quarter: string;
  stage: OpenStage | "Won";
  source: string;
  project?: { code: string; href: string };
  invoice?: { code: string; href: string };
};

const lkr = (n: number) => formatLKR(n, { compact: true });

// Mock close dates have no year ("30 Dec", "Signed 01 Oct"), so we assume
// Oct-Dec = 2026 and Jan-Sep = 2027 (current quarter and the next ones).
const MONTH_QUARTER: Record<string, number> = { Jan: 1, Feb: 1, Mar: 1, Apr: 2, May: 2, Jun: 2, Jul: 3, Aug: 3, Sep: 3, Oct: 4, Nov: 4, Dec: 4 };

function quarterOfClose(close: string) {
  const q = MONTH_QUARTER[close.slice(-3)];
  if (!q) return "";
  return `Q${q} ${q === 4 ? 2026 : 2027}`;
}

export async function getClientOptions(): Promise<Option[]> {
  return clients.map((c) => ({ id: c.slug, name: c.name }));
}

export async function getManagers(): Promise<(Option & { title: string })[]> {
  // Mock: the deal owners act as the managers list.
  const names = Array.from(new Set(pipelineDeals.map((d) => d.owner))).sort();
  return names.map((name) => ({ id: name, name, title: "Account Manager" }));
}

export async function getPipeline() {
  const deals: BoardDeal[] = pipelineDeals.map((d) => ({
    id: d.id,
    code: d.code,
    clientId: slugify(d.client),
    client: d.client,
    title: d.title,
    value: d.value,
    probability: d.probability,
    ownerId: d.owner, // mock: owner name doubles as the id
    owner: d.owner,
    close: d.close,
    expectedClose: null,
    quarter: quarterOfClose(d.close),
    stage: d.stage,
    source: d.source,
    project: d.project,
    invoice: d.invoice,
  }));

  const open = deals.filter((d) => d.stage !== "Won");
  const openTotal = open.reduce((s, d) => s + d.value, 0);
  const weighted = open.reduce((s, d) => s + (d.value * d.probability) / 100, 0);
  const kpis = {
    openPipeline: lkr(openTotal),
    openNote: `${open.length} deals`,
    openDelta: `+${open.filter((d) => d.stage === "Lead").length} new`, // mock: Lead-stage deals count as new
    weightedForecast: lkr(weighted),
    weightedShare: `${Math.round((weighted / Math.max(1, openTotal)) * 100)}% of open`,
    quarter: "Q4 2026",
    winRate: pipelineKpis.winRate, // static mock value (no deal history yet)
    winRateDelta: undefined as string | undefined,
    winRateUp: true,
    avgCycle: pipelineKpis.avgCycle, // static mock value
    avgCycleDelta: undefined as string | undefined,
    avgCycleUp: true,
  };

  const quarters = [...new Set(deals.map((d) => d.quarter).filter(Boolean))].sort((a, b) => a.slice(3).localeCompare(b.slice(3)) || a.localeCompare(b));
  const [clientOptions, managers] = await Promise.all([getClientOptions(), getManagers()]);
  const owners: Option[] = managers.map(({ id, name }) => ({ id, name }));
  return { deals, kpis, quarters, owners, clients: clientOptions, managers };
}

// ---------------------------------------------------------------------------
// Deal detail
// ---------------------------------------------------------------------------

export type Stage = "Lead" | "Qualified" | "Proposal" | "Negotiation" | "Won" | "Lost";

export type Automation = { title: string; detail: string; href: string; from: string; to?: string; done: boolean };

export async function getDealDetail(id: string) {
  const d = allDeals.find((x) => x.id === id.toLowerCase());
  if (!d) return null;

  // Full mock details exist only for the won deal dl-118; other deals use defaults.
  const extra = dealDetails[d.id];
  const client = clients.find((c) => c.name === d.client);
  const clientId = client?.slug ?? slugify(d.client);
  const won = d.stage === "Won";

  const automation: Automation[] = extra
    ? extra.automation.map((a) => ({ ...a, done: won }))
    : [
        { title: "Contract generated", detail: "Contract created with the deal value, period and billing type", href: "/crm/proposals", from: "CRM", done: false },
        { title: "Project created", detail: "Budget, dates and client copied from the contract", href: "/projects", from: "CRM", to: "Projects", done: false },
        { title: "Draft invoice / billing schedule", detail: "Fixed price -> draft invoice; Milestone -> 30 / 40 / 30 billing schedule", href: "/finance/invoices", from: "CRM", to: "Finance", done: false },
        { title: "Client becomes an active customer", detail: `${d.client} profile updated`, href: `/crm/clients/${clientId}`, from: "CRM", done: false },
        { title: "Kick-off notification", detail: "Project Manager and Finance team notified", href: "/notifications", from: "CRM", to: "Admin", done: false },
      ];

  return {
    deal: {
      id: d.id,
      code: d.code,
      title: d.title,
      heading: extra?.heading ?? d.title.charAt(0).toUpperCase() + d.title.slice(1),
      value: d.value,
      probability: d.probability,
      stage: d.stage as Stage,
      source: d.source || "-",
      owner: d.owner,
      ownerId: d.owner, // mock: owner name doubles as the id
      expectedClose: null as string | null,
      close: d.close,
      closedOn: extra?.closedOn ?? (won ? d.close.replace("Signed ", "") : "-"),
      lostReason: null as string | null,
      clientId,
      client: d.client,
    },
    client: {
      id: clientId,
      legalName: extra?.clientLegalName ?? d.client,
      meta: extra?.clientMeta ?? (client ? `${client.industry} | ${client.city}` : "Prospect"),
      contact: extra?.clientContact ?? (client ? `${client.contact} - Primary contact` : "Contact not assigned"),
      email: extra?.clientEmail ?? "-",
      lifetime: extra?.clientLifetime ?? (client ? `Lifetime value ${client.lifetime}` : "New prospect"),
    },
    contractLabel: extra?.contract ?? "Generated on win",
    billing: extra?.billing ?? "To be agreed",
    project: d.project ? { id: d.project.href.split("/").pop()!, code: d.project.code } : null,
    invoice: d.invoice ? { id: d.invoice.href.split("/").pop()!, number: d.invoice.code } : null,
    automation,
    timeline: extra?.timeline ?? [{ title: `Deal in ${d.stage} stage`, date: `Expected close ${d.close}` }],
  };
}

export type DealDetail = NonNullable<Awaited<ReturnType<typeof getDealDetail>>>;

// ---------------------------------------------------------------------------
// Proposals & contracts
// ---------------------------------------------------------------------------

export type ContractRow = {
  id: string;
  code: string;
  title: string;
  client: string;
  value: number;
  start: string;
  end: string;
  startDate: string;
  endDate: string;
  billingType: string;
  status: "Draft" | "Awaiting signature" | "Signed" | "Expired";
  dealId: string | null;
  dealOpen: boolean;
  linked: { type: "project" | "invoice"; label: string; href: string } | { type: "text"; label: string; tone?: "danger" };
};

export type ProposalRow = {
  id: string;
  code: string;
  version: string;
  title: string;
  client: string;
  value: number;
  validUntil: string;
  owner: string;
  status: "Draft" | "Sent" | "Accepted" | "Rejected" | "Expired";
  dealId: string;
};

const MONTH_NAMES = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// "01 Jul 2026" -> "2026-07-01"
function toIsoDate(s: string) {
  const [d, m, y] = s.split(" ");
  const month = MONTH_NAMES.indexOf(m ?? "") + 1;
  if (!d || !y || month === 0) return "";
  return `${y}-${String(month).padStart(2, "0")}-${d.padStart(2, "0")}`;
}

export async function getDocuments() {
  const contractRows: ContractRow[] = contracts.map((c) => {
    const deal = allDeals.find((d) => d.id === c.dealId);
    return {
      id: c.code.toLowerCase(),
      code: c.code,
      title: c.title,
      client: c.client,
      value: c.value,
      start: c.start,
      end: c.end,
      startDate: toIsoDate(c.start),
      endDate: toIsoDate(c.end),
      billingType: /retainer/i.test(c.title) ? "Retainer" : "Milestone", // mock data has no billing type
      status: c.status,
      dealId: c.dealId,
      dealOpen: !!deal && deal.stage !== "Won",
      linked: c.linked,
    };
  });

  const proposalRows: ProposalRow[] = proposals.map((p) => ({
    id: `${p.code.toLowerCase()}-${p.version}`,
    code: p.code,
    version: p.version,
    title: p.title,
    client: p.client,
    value: p.value,
    validUntil: p.validUntil,
    owner: p.owner,
    status: p.status,
    dealId: p.dealId,
  }));

  return {
    contracts: contractRows,
    proposals: proposalRows,
    templates: proposalTemplates,
    counts: { contracts: contractRows.length, proposals: proposalRows.length, templates: proposalTemplates.length },
    eSignature: [
      { label: "Signed", value: contractRows.filter((c) => c.status === "Signed").length },
      { label: "Awaiting", value: contractRows.filter((c) => c.status === "Awaiting signature").length },
      { label: "Draft", value: contractRows.filter((c) => c.status === "Draft").length },
    ],
    renewals, // static mock list (no real dates to compare yet)
  };
}

// ---------------------------------------------------------------------------
// Overview
// ---------------------------------------------------------------------------

export async function getOverview() {
  const open = pipelineDeals.filter((d) => d.stage !== "Won");
  const won = pipelineDeals.filter((d) => d.stage === "Won");
  const newLeads = leads.filter((l) => l.status === "New").length;

  const kpis = {
    openPipeline: lkr(open.reduce((s, d) => s + d.value, 0)),
    openNote: `${open.length} deals`,
    openDelta: `+${open.filter((d) => d.stage === "Lead").length} new`, // mock: Lead-stage deals count as new
    wonQuarter: lkr(won.reduce((s, d) => s + d.value, 0)),
    wonDelta: "New", // mock: no previous-quarter history to compare with
    wonNote: `${contracts.filter((c) => c.status === "Signed").length} contracts`,
    winRate: pipelineKpis.winRate, // static mock value, same as the Pipeline page
    winRateDelta: undefined as string | undefined,
    winRateNote: "vs Q3",
    winRateUp: true,
    newLeadsLabel: "New Leads",
    newLeads: String(newLeads),
    newLeadsDelta: `+${newLeads}`,
    newLeadsNote: "awaiting first contact",
  };

  return {
    kpis,
    trend: wonVsTarget,
    topPerformers,
    funnel: conversionFunnel.map(({ stage, color, count, note }) => ({ stage, color, count, note })),
    funnelLabel: "Q4 2026",
    recentWins,
  };
}

// ---------------------------------------------------------------------------
// Client profile
// ---------------------------------------------------------------------------

export async function getClientProfile(id: string) {
  const c = clients.find((x) => x.slug === id);
  if (!c) return null;
  // Mock profile: full data for Lanka Logistics, a simpler one for other clients.
  const m = mockClientProfile(id);
  return {
    client: {
      id: c.slug,
      name: c.name,
      legalName: m.legalName,
      industry: c.industry,
      city: c.city,
      address: m.address,
      contactName: c.contact,
      contactEmail: m.contacts[0]?.email ?? "",
      ownerId: c.owner as string | null, // mock: owner name doubles as the id
      owner: c.owner,
      since: m.since,
      customerSince: Number(m.since) || null,
      health: c.health,
      phones: [] as string[],
    },
    badge: m.badge,
    kpis: m.kpis,
    deals: m.deals.map((d) => ({ ...d, stage: d.stage as Stage })),
    dealOptions: allDeals.filter((d) => d.client === c.name).map((d) => ({ id: d.id, name: `${d.code} ${d.title}` })),
    projects: m.projects,
    invoices: m.invoices.map((i) => ({ id: i.href.split("/").pop()!, ...i })),
    contacts: m.contacts.map((ct, i) => ({ id: i + 1, name: ct.name, role: ct.role, email: ct.email, phone: "" })),
    // No interaction history in the mock data yet.
    interactions: [] as { id: number; type: "Call" | "Email" | "Meeting" | "Note"; summary: string; date: string; user: string; dealCode: string | null; dealId: string | null }[],
  };
}

export type ClientProfile = NonNullable<Awaited<ReturnType<typeof getClientProfile>>>;


// ---------------------------------------------------------------------------
// Proposal builder
// ---------------------------------------------------------------------------

export type ProposalEditorDeal = { id: string; code: string; title: string; clientId: string; nextReference: string };

type EditorLine = { description: string; type: "Service" | "Licence" | "Milestone"; qty: number; rate: number };

export async function getProposalEditor(opts: { id?: string; dealId?: string }) {
  const rows = (await getDocuments()).proposals;
  const row = opts.id ? (rows.find((r) => r.id === opts.id!.toLowerCase()) ?? null) : null;
  if (opts.id && !row) return null;

  // Full line items exist only for the PR-2026-044 draft; other proposals get one summary line.
  const isDraft = row?.code === proposalDraft.number;
  const items: EditorLine[] = row
    ? isDraft
      ? proposalDraft.lines.map((l) => ({ description: l.description, type: l.type as EditorLine["type"], qty: l.qty, rate: l.rate }))
      : [{ description: row.title, type: "Service", qty: 1, rate: row.value }]
    : [];

  // Next free proposal number, e.g. PR-2026-045.
  const nextNo = Math.max(...proposals.map((p) => Number(p.code.slice(-3)))) + 1;
  const fresh = `PR-2026-${String(nextNo).padStart(3, "0")}`;

  const dealList = allDeals.filter((d) => d.stage !== "Won" || d.id === row?.dealId);
  const deals: ProposalEditorDeal[] = dealList.map((d) => {
    const mine = proposals.filter((p) => p.dealId === d.id);
    const max = mine.reduce((m, p) => Math.max(m, Number(p.version.slice(1))), 0);
    return { id: d.id, code: d.code, title: d.title, clientId: slugify(d.client), nextReference: max ? `${mine[0]!.code} | v${max + 1}` : `${fresh} | v1` };
  });
  const clientOptions = [...new Map(dealList.map((d) => [slugify(d.client), d.client])).entries()].map(([id, name]) => ({
    id,
    name,
    // The builder shows the legal name: from the mock profile when we have one, otherwise "Name (Pvt) Ltd".
    legalName: clients.some((c) => c.slug === id) ? mockClientProfile(id).legalName : name.endsWith(".") ? name : `${name} (Pvt) Ltd`,
  }));
  return {
    proposal: row
      ? {
          id: row.id,
          code: row.code,
          version: Number(row.version.slice(1)),
          status: row.status,
          dealId: row.dealId,
          title: row.title,
          validUntil: toIsoDate(row.validUntil),
          billingType: isDraft ? proposalDraft.billing : billingTypes[0]!,
          discountPct: isDraft ? proposalDraft.discountPct : 0,
          vatPct: isDraft ? proposalDraft.vatPct : 18,
          paymentTerms: isDraft ? proposalDraft.paymentTerms : "",
          preparedBy: row.owner,
          total: row.value,
        }
      : null,
    items,
    versions: row ? [{ id: row.id, version: Number(row.version.slice(1)), status: row.status }] : [],
    deals,
    clients: clientOptions,
    defaultDealId: row?.dealId ?? (opts.dealId && deals.some((d) => d.id === opts.dealId) ? opts.dealId : (deals[0]?.id ?? null)),
  };
}

export type ProposalEditorData = NonNullable<Awaited<ReturnType<typeof getProposalEditor>>>;
