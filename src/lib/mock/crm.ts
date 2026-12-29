import { people } from "./common";

/* ------------------------------------------------------------------ */
/* Shared helpers                                                      */
/* ------------------------------------------------------------------ */

export function slugify(name: string) {
  return name
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
}

/** LKR 7,200,000 -> "LKR 7.2M" */
export function lkrM(value: number, decimals = 1) {
  return `LKR ${(value / 1_000_000).toFixed(decimals)}M`;
}

/* ------------------------------------------------------------------ */
/* C1 - CRM overview                                                   */
/* ------------------------------------------------------------------ */

export const wonVsTarget = [
  { month: "Jan", won: 4.6, target: 5.2 },
  { month: "Feb", won: 5.4, target: 5.3 },
  { month: "Mar", won: 4.1, target: 5.4 },
  { month: "Apr", won: 6.3, target: 5.5 },
  { month: "May", won: 5.2, target: 5.6 },
  { month: "Jun", won: 6.9, target: 5.8 },
  { month: "Jul", won: 7.6, target: 5.9 },
  { month: "Aug", won: 6.8, target: 6.0 },
  { month: "Sep", won: 7.4, target: 6.1 },
  { month: "Oct", won: 8.6, target: 6.2 },
];

export const topPerformers = [
  { name: people.kasun.name, won: "LKR 9.4M", pct: 94 },
  { name: people.nimali.name, won: "LKR 7.1M", pct: 79 },
  { name: people.ishara.name, won: "LKR 5.1M", pct: 64 },
];

export type FunnelStep = { stage: string; count: number; note: string; color: string };

export const conversionFunnel: FunnelStep[] = [
  { stage: "Leads", count: 46, note: "Top of funnel", color: "#7b8494" },
  { stage: "Qualified", count: 28, note: "61% from previous", color: "#00479a" },
  { stage: "Proposal", count: 15, note: "54% from previous", color: "#00479a" },
  { stage: "Negotiation", count: 8, note: "53% from previous", color: "#252b36" },
  { stage: "Won", count: 5, note: "63% from previous", color: "#2f855a" },
];

export type LinkChip = { label: string; href: string; kind: "project" | "invoice" };

export const recentWins: { client: string; dealId: string; value: string; links: LinkChip[] }[] = [
  {
    client: "Lanka Logistics",
    dealId: "dl-118",
    value: "LKR 7.2M",
    links: [
      { label: "PRJ-031", href: "/projects/prj-031", kind: "project" },
      { label: "INV-0418", href: "/finance/invoices/inv-2026-0418", kind: "invoice" },
    ],
  },
  {
    client: "Kandy Textiles",
    dealId: "dl-119",
    value: "LKR 4.8M",
    links: [
      { label: "PRJ-029", href: "/projects/prj-029", kind: "project" },
      { label: "INV-0416", href: "/finance/invoices/inv-2026-0416", kind: "invoice" },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* C2 - Leads                                                          */
/* ------------------------------------------------------------------ */

export type LeadStatus = "New" | "Contacted" | "Qualified" | "Unqualified";

export type Lead = {
  id: string;
  company: string;
  contact: string;
  contactTitle: string;
  email: string;
  industry: string;
  city: string;
  source: string;
  owner: string;
  score: number;
  lastActivity: string;
  status: LeadStatus;
  interest: string;
  estValue: number;
  scoreNote: string;
};

export const leadTabs: { label: string; value: LeadStatus | "All"; count: number }[] = [
  { label: "All leads", value: "All", count: 46 },
  { label: "New", value: "New", count: 12 },
  { label: "Contacted", value: "Contacted", count: 18 },
  { label: "Qualified", value: "Qualified", count: 9 },
  { label: "Unqualified", value: "Unqualified", count: 7 },
];

export const leads: Lead[] = [
  {
    id: "ld-201",
    company: "Jaffna Edu Trust",
    contact: "Dr. S. Kumaran",
    contactTitle: "Director",
    email: "kumaran@jaffnaedu.lk",
    industry: "Education",
    city: "Jaffna",
    source: "Referral",
    owner: people.nimali.name,
    score: 82,
    lastActivity: "2h ago",
    status: "Qualified",
    interest: "LMS platform",
    estValue: 3_100_000,
    scoreNote: "Lead score - opened the proposal twice and requested a demo.",
  },
  {
    id: "ld-202",
    company: "Nuwara Agro",
    contact: "R. Bandara",
    contactTitle: "General Manager",
    email: "r.bandara@nuwaraagro.lk",
    industry: "Agriculture",
    city: "Nuwara Eliya",
    source: "Website",
    owner: people.nimali.name,
    score: 74,
    lastActivity: "Yesterday",
    status: "Contacted",
    interest: "Farm management ERP module",
    estValue: 4_200_000,
    scoreNote: "Lead score - downloaded the ERP brochure and booked an intro call.",
  },
  {
    id: "ld-203",
    company: "Galle Port Services",
    contact: "A. de Silva",
    contactTitle: "Head of Operations",
    email: "anura@galleport.lk",
    industry: "Logistics",
    city: "Galle",
    source: "Event",
    owner: people.kasun.name,
    score: 68,
    lastActivity: "2 days ago",
    status: "Contacted",
    interest: "Port analytics platform",
    estValue: 6_800_000,
    scoreNote: "Lead score - met at the Colombo Tech Expo, asked for a pricing sheet.",
  },
  {
    id: "ld-204",
    company: "Lanka Hospitals",
    contact: "Dr. M. Perera",
    contactTitle: "Chief Medical Officer",
    email: "m.perera@lankahospitals.lk",
    industry: "Healthcare",
    city: "Colombo",
    source: "LinkedIn",
    owner: people.ishara.name,
    score: 61,
    lastActivity: "3 days ago",
    status: "New",
    interest: "Patient engagement app",
    estValue: 4_600_000,
    scoreNote: "Lead score - replied to the LinkedIn campaign, no meeting yet.",
  },
  {
    id: "ld-205",
    company: "Hatton Plantations",
    contact: "K. Rajan",
    contactTitle: "Estate Manager",
    email: "k.rajan@hattonplantations.lk",
    industry: "Plantations",
    city: "Hatton",
    source: "Website",
    owner: people.nimali.name,
    score: 55,
    lastActivity: "4 days ago",
    status: "New",
    interest: "Supply chain mobile app",
    estValue: 5_600_000,
    scoreNote: "Lead score - filled in the contact form, budget not confirmed.",
  },
  {
    id: "ld-206",
    company: "Kelani Cables",
    contact: "S. Wijeratne",
    contactTitle: "IT Manager",
    email: "s.wijeratne@kelanicables.lk",
    industry: "Manufacturing",
    city: "Wattala",
    source: "Referral",
    owner: people.ishara.name,
    score: 71,
    lastActivity: "1 week ago",
    status: "Qualified",
    interest: "Inventory & asset tracking",
    estValue: 2_900_000,
    scoreNote: "Lead score - referred by Kandy Textiles, budget approved for Q1.",
  },
  {
    id: "ld-207",
    company: "Matara Motors",
    contact: "P. Gunawardena",
    contactTitle: "Owner",
    email: "p.guna@mataramotors.lk",
    industry: "Automotive",
    city: "Matara",
    source: "Cold call",
    owner: people.kasun.name,
    score: 32,
    lastActivity: "1 week ago",
    status: "Unqualified",
    interest: "Dealer management system",
    estValue: 1_400_000,
    scoreNote: "Lead score - no budget this year, revisit in 2027.",
  },
];

export const leadSources = [
  { name: "Website", value: 38, color: "#040515" },
  { name: "Referral", value: 26, color: "#f68e3f" },
  { name: "LinkedIn", value: 18, color: "#00479a" },
  { name: "Events", value: 12, color: "#7b8494" },
  { name: "Other", value: 6, color: "#c9d0db" },
];

/* ------------------------------------------------------------------ */
/* C3 / C4 - Deals & pipeline                                          */
/* ------------------------------------------------------------------ */

export const stages = ["Lead", "Qualified", "Proposal", "Negotiation", "Won"] as const;
export type Stage = (typeof stages)[number];

export type Deal = {
  id: string;
  code: string;
  client: string;
  title: string;
  value: number;
  probability: number;
  owner: string;
  close: string;
  stage: Stage;
  source: string;
  project?: { code: string; href: string };
  invoice?: { code: string; href: string };
};

/** Deals shown on the Kanban board (C3). */
export const pipelineDeals: Deal[] = [
  { id: "dl-131", code: "DL-131", client: "Nuwara Agro", title: "Farm management ERP module", value: 4_200_000, probability: 20, owner: people.nimali.name, close: "30 Dec", stage: "Lead", source: "Website" },
  { id: "dl-132", code: "DL-132", client: "Galle Port Services", title: "Port analytics platform", value: 6_800_000, probability: 15, owner: people.kasun.name, close: "15 Jan", stage: "Lead", source: "Event" },
  { id: "dl-133", code: "DL-133", client: "Jaffna Edu Trust", title: "Learning management system", value: 3_100_000, probability: 20, owner: people.nimali.name, close: "20 Jan", stage: "Lead", source: "Referral" },
  { id: "dl-127", code: "DL-127", client: "MAS Apparel", title: "Analytics dashboard suite", value: 8_500_000, probability: 40, owner: people.ishara.name, close: "12 Dec", stage: "Qualified", source: "Referral" },
  { id: "dl-128", code: "DL-128", client: "Hatton Plantations", title: "Supply chain mobile app", value: 5_600_000, probability: 35, owner: people.nimali.name, close: "18 Dec", stage: "Qualified", source: "Website" },
  { id: "dl-129", code: "DL-129", client: "Colombo Dockyard", title: "Asset tracking with IoT", value: 10_000_000, probability: 45, owner: people.kasun.name, close: "22 Dec", stage: "Qualified", source: "LinkedIn" },
  { id: "dl-121", code: "DL-121", client: "Serendib Bank", title: "Core banking API layer", value: 14_200_000, probability: 60, owner: people.kasun.name, close: "28 Nov", stage: "Proposal", source: "Referral" },
  { id: "dl-122", code: "DL-122", client: "Ceylon Telecom", title: "Customer portal v2", value: 9_800_000, probability: 55, owner: people.nimali.name, close: "05 Dec", stage: "Proposal", source: "Website" },
  { id: "dl-125", code: "DL-125", client: "Lanka Hospitals", title: "Patient engagement app", value: 4_600_000, probability: 50, owner: people.ishara.name, close: "10 Dec", stage: "Proposal", source: "LinkedIn" },
  { id: "dl-119", code: "DL-119", client: "Kandy Textiles", title: "Cloud operations retainer", value: 7_400_000, probability: 75, owner: people.kasun.name, close: "31 Oct", stage: "Negotiation", source: "Referral" },
  { id: "dl-120", code: "DL-120", client: "Colombo Retail Co.", title: "Loyalty platform", value: 6_800_000, probability: 80, owner: people.nimali.name, close: "07 Nov", stage: "Negotiation", source: "Event" },
  {
    id: "dl-118",
    code: "DL-118",
    client: "Lanka Logistics",
    title: "ERP rollout - Phase 2",
    value: 7_200_000,
    probability: 100,
    owner: people.kasun.name,
    close: "Signed 01 Oct",
    stage: "Won",
    source: "Referral",
    project: { code: "PRJ-031", href: "/projects/prj-031" },
    invoice: { code: "INV-0418", href: "/finance/invoices/inv-2026-0418" },
  },
];

/** Deals referenced elsewhere (proposal builder, client profile) but not on the board. */
export const otherDeals: Deal[] = [
  { id: "dl-124", code: "DL-124", client: "Serendib Bank", title: "Mobile Banking App", value: 3_670_000, probability: 60, owner: people.kasun.name, close: "30 Nov", stage: "Proposal", source: "Existing client" },
  { id: "dl-134", code: "DL-134", client: "Lanka Logistics", title: "Warehouse IoT sensors", value: 6_800_000, probability: 55, owner: people.kasun.name, close: "Dec", stage: "Proposal", source: "Existing client" },
  { id: "dl-135", code: "DL-135", client: "Lanka Logistics", title: "Fleet analytics add-on", value: 4_600_000, probability: 35, owner: people.nimali.name, close: "Jan", stage: "Qualified", source: "Existing client" },
];

export const allDeals = [...pipelineDeals, ...otherDeals];

export function getDeal(id: string): Deal {
  return allDeals.find((d) => d.id === id.toLowerCase()) ?? pipelineDeals.find((d) => d.id === "dl-118")!;
}

/** Weighted pipeline value = sum(value x probability) of open (not won) deals. */
export function weightedValue(deals: Deal[]) {
  return deals.filter((d) => d.stage !== "Won").reduce((sum, d) => sum + (d.value * d.probability) / 100, 0);
}

export const pipelineKpis = {
  openPipeline: "LKR 92.5M",
  weightedForecast: "LKR 41.3M",
  winRate: "32%",
  avgCycle: "38 days",
};

export type DealDetail = {
  dealId: string;
  heading: string;
  closedOn: string;
  contract: string;
  billing: string;
  clientLegalName: string;
  clientMeta: string;
  clientContact: string;
  clientEmail: string;
  clientLifetime: string;
  automation: { title: string; detail: string; href: string; from: string; to?: string }[];
  timeline: { title: string; date: string }[];
};

export const dealDetails: Record<string, DealDetail> = {
  "dl-118": {
    dealId: "dl-118",
    heading: "ERP Rollout - Phase 2",
    closedOn: "01 Oct 2026",
    contract: "CT-2026-031",
    billing: "3 milestones, Net 30",
    clientLegalName: "Lanka Logistics (Pvt) Ltd",
    clientMeta: "Logistics | Colombo 01",
    clientContact: "Dilani Perera - Head of IT",
    clientEmail: "dilani.p@lankalogistics.lk",
    clientLifetime: "Lifetime value LKR 38.6M",
    automation: [
      { title: "Project PRJ-031 created", detail: "Budget LKR 14.4M, 3 milestones and team copied from the deal", href: "/projects/prj-031", from: "CRM", to: "Projects" },
      { title: "Milestone billing schedule created", detail: "3 invoices scheduled in Finance from contract terms", href: "/finance/invoices/inv-2026-0418", from: "CRM", to: "Finance" },
      { title: "Client marked as active customer", detail: "Lanka Logistics profile updated", href: "/crm/clients/lanka-logistics", from: "CRM" },
      { title: "Kick-off notification sent", detail: "PM Kasun Perera and Finance team notified", href: "/notifications", from: "CRM", to: "Admin" },
    ],
    timeline: [
      { title: "Contract signed", date: "01 Oct 2026" },
      { title: "Proposal v3 accepted", date: "26 Sep 2026" },
      { title: "Negotiation call", date: "20 Sep 2026" },
      { title: "Proposal sent", date: "08 Sep 2026" },
      { title: "Lead qualified", date: "22 Aug 2026" },
    ],
  },
};

/* ------------------------------------------------------------------ */
/* C5 / C6 - Clients                                                   */
/* ------------------------------------------------------------------ */

export type ClientHealth = "Healthy" | "Needs attention" | "At risk";

export type Client = {
  slug: string;
  name: string;
  industry: string;
  city: string;
  contact: string;
  projects: number;
  lifetime: string;
  outstanding: string;
  health: ClientHealth;
  owner: string;
};

const clientRows: Omit<Client, "slug">[] = [
  { name: "Lanka Logistics", industry: "Logistics", city: "Colombo", contact: "Dilani Perera", projects: 1, lifetime: "LKR 38.6M", outstanding: "LKR 3.54M", health: "Healthy", owner: people.kasun.name },
  { name: "Serendib Bank", industry: "Banking", city: "Colombo", contact: "Ruwan Silva", projects: 1, lifetime: "LKR 52.1M", outstanding: "LKR 2.18M", health: "Needs attention", owner: people.kasun.name },
  { name: "Kandy Textiles", industry: "Manufacturing", city: "Kandy", contact: "Asanka Fernando", projects: 2, lifetime: "LKR 24.9M", outstanding: "-", health: "Healthy", owner: people.kasun.name },
  { name: "Ceylon Telecom", industry: "Telecom", city: "Colombo", contact: "Priya Nadarajah", projects: 1, lifetime: "LKR 61.4M", outstanding: "LKR 0.43M", health: "At risk", owner: people.nimali.name },
  { name: "Colombo Retail Co.", industry: "Retail", city: "Colombo", contact: "Malith Jayasuriya", projects: 1, lifetime: "LKR 18.2M", outstanding: "-", health: "Healthy", owner: people.nimali.name },
  { name: "Galle Port Services", industry: "Logistics", city: "Galle", contact: "Anura de Silva", projects: 1, lifetime: "LKR 12.7M", outstanding: "LKR 2.75M", health: "Needs attention", owner: people.kasun.name },
  { name: "MAS Apparel", industry: "Apparel", city: "Biyagama", contact: "Shehani Wickrama", projects: 0, lifetime: "LKR 9.8M", outstanding: "LKR 1.56M", health: "Healthy", owner: people.ishara.name },
];

export const clients: Client[] = clientRows.map((c) => ({ ...c, slug: slugify(c.name) }));

export const clientKpis = [
  { label: "Total Clients", value: "86", delta: "+4", note: "this quarter" },
  { label: "Active Customers", value: "41", delta: "48%", note: "with live projects" },
  { label: "Lifetime Revenue", value: "LKR 612M", delta: "+18%", note: "year on year" },
  { label: "Outstanding", value: "LKR 6.8M", delta: "11 overdue", note: "from Finance" },
];

export type ClientProfile = {
  client: Client;
  legalName: string;
  address: string;
  since: string;
  badge: string;
  kpis: { lifetime: string; lifetimeDelta: string; openDeals: string; openValue: string; activeProjects: string; projectNote: string; projectCode: string; outstanding: string; outstandingDue: string; outstandingNote: string };
  deals: { id: string; title: string; meta: string; stage: Stage | "Won" }[];
  projects: { code: string; title: string; meta: string; status: string; progress: number; href: string }[];
  invoices: { code: string; issued: string; amount: string; status: string; href: string }[];
  contacts: { name: string; role: string; email: string }[];
};

const lankaLogisticsProfile: Omit<ClientProfile, "client"> = {
  legalName: "Lanka Logistics (Pvt) Ltd",
  address: "Port City Rd, Colombo 01",
  since: "2023",
  badge: "Active customer",
  kpis: {
    lifetime: "LKR 38.6M",
    lifetimeDelta: "+7.2M",
    openDeals: "2",
    openValue: "LKR 11.4M",
    activeProjects: "1",
    projectNote: "On track",
    projectCode: "PRJ-031",
    outstanding: "LKR 3.54M",
    outstandingDue: "Due 01 Nov",
    outstandingNote: "1 invoice",
  },
  deals: [
    { id: "dl-118", title: "ERP Rollout - Phase 2", meta: "LKR 7.2M | Closed 01 Oct", stage: "Won" },
    { id: "dl-134", title: "Warehouse IoT sensors", meta: "LKR 6.8M | Close Dec", stage: "Proposal" },
    { id: "dl-135", title: "Fleet analytics add-on", meta: "LKR 4.6M | Close Jan", stage: "Qualified" },
  ],
  projects: [
    { code: "PRJ-031", title: "ERP Rollout - Phase 2", meta: "PM Kasun Perera | Due 15 Dec 2026", status: "On track", progress: 72, href: "/projects/prj-031" },
    { code: "PRJ-018", title: "ERP Rollout - Phase 1", meta: "Completed March 2026", status: "Completed", progress: 100, href: "/projects/prj-018" },
  ],
  invoices: [
    { code: "INV-2026-0418", issued: "02 Oct", amount: "LKR 3,540,000", status: "Sent", href: "/finance/invoices/inv-2026-0418" },
    { code: "INV-2026-0402", issued: "05 Jul", amount: "LKR 2,160,000", status: "Paid", href: "/finance/invoices/inv-2026-0402" },
    { code: "INV-2026-0311", issued: "12 Mar", amount: "LKR 4,800,000", status: "Paid", href: "/finance/invoices/inv-2026-0311" },
  ],
  contacts: [
    { name: "Dilani Perera", role: "Head of IT | Decision maker", email: "dilani.p@lankalogistics.lk" },
    { name: "Rohan Karunaratne", role: "CFO | Billing contact", email: "rohan.k@lankalogistics.lk" },
    { name: "Sajith Mendis", role: "Operations Manager", email: "sajith.m@lankalogistics.lk" },
  ],
};

/** Full profile for Lanka Logistics; other clients get a profile derived from their list row and deals. */
export function getClientProfile(slug: string): ClientProfile {
  const client = clients.find((c) => c.slug === slug) ?? clients[0]!;
  if (client.slug === "lanka-logistics") return { client, ...lankaLogisticsProfile };

  const deals = allDeals.filter((d) => d.client === client.name);
  const open = deals.filter((d) => d.stage !== "Won");
  const openValue = open.reduce((s, d) => s + d.value, 0);
  const domain = `${client.slug.replace(/-/g, "")}.lk`;
  const first = client.contact.split(" ")[0]!.toLowerCase();
  return {
    client,
    legalName: client.name.endsWith(".") ? client.name : `${client.name} (Pvt) Ltd`,
    address: client.city,
    since: "2024",
    badge: client.projects > 0 ? "Active customer" : "Customer",
    kpis: {
      lifetime: client.lifetime,
      lifetimeDelta: "+1.2M",
      openDeals: String(open.length),
      openValue: lkrM(openValue),
      activeProjects: String(client.projects),
      projectNote: client.health === "Healthy" ? "On track" : client.health === "At risk" ? "Delayed" : "At risk",
      projectCode: client.projects > 0 ? `${client.projects} live` : "None",
      outstanding: client.outstanding === "-" ? "LKR 0" : client.outstanding,
      outstandingDue: client.outstanding === "-" ? "Settled" : "Due 30 Nov",
      outstandingNote: client.outstanding === "-" ? "0 invoices" : "1 invoice",
    },
    deals: deals.map((d) => ({ id: d.id, title: d.title, meta: `${lkrM(d.value)} | Close ${d.close}`, stage: d.stage })),
    projects: [],
    invoices: [],
    contacts: [{ name: client.contact, role: "Primary contact", email: `${first}@${domain}` }],
  };
}

/* ------------------------------------------------------------------ */
/* C7 - Proposals & contracts                                          */
/* ------------------------------------------------------------------ */

export type ContractStatus = "Signed" | "Awaiting signature" | "Draft" | "Expired";

export type Contract = {
  code: string;
  title: string;
  client: string;
  value: number;
  start: string;
  end: string;
  status: ContractStatus;
  dealId: string;
  linked: { type: "project" | "invoice"; label: string; href: string } | { type: "text"; label: string; tone?: "danger" };
};

export const contracts: Contract[] = [
  { code: "CT-2026-031", title: "ERP Rollout - Phase 2", client: "Lanka Logistics", value: 7_200_000, start: "01 Jul 2026", end: "30 Jun 2027", status: "Signed", dealId: "dl-118", linked: { type: "project", label: "PRJ-031", href: "/projects/prj-031" } },
  { code: "CT-2026-029", title: "Cloud Ops Retainer", client: "Kandy Textiles", value: 4_800_000, start: "15 Aug 2026", end: "14 Feb 2027", status: "Signed", dealId: "dl-119", linked: { type: "project", label: "PRJ-029", href: "/projects/prj-029" } },
  { code: "CT-2026-033", title: "Core Banking API", client: "Serendib Bank", value: 14_200_000, start: "01 Sep 2026", end: "31 Aug 2027", status: "Awaiting signature", dealId: "dl-121", linked: { type: "text", label: "On signature" } },
  { code: "CT-2026-034", title: "Customer Portal v2", client: "Ceylon Telecom", value: 9_800_000, start: "01 Oct 2026", end: "31 Mar 2027", status: "Draft", dealId: "dl-122", linked: { type: "text", label: "-" } },
  { code: "CT-2026-027", title: "POS Integration", client: "Colombo Retail Co.", value: 3_600_000, start: "20 Oct 2026", end: "19 Oct 2027", status: "Signed", dealId: "dl-120", linked: { type: "invoice", label: "INV-0414", href: "/finance/invoices/inv-2026-0414" } },
  { code: "CT-2025-019", title: "Support Retainer 2025", client: "MAS Apparel", value: 1_200_000, start: "01 Nov 2025", end: "31 Oct 2026", status: "Expired", dealId: "dl-127", linked: { type: "text", label: "Renewal due", tone: "danger" } },
];

export type ProposalStatus = "Draft" | "Sent" | "Accepted" | "Rejected" | "Expired";

export type Proposal = {
  code: string;
  version: string;
  title: string;
  client: string;
  value: number;
  validUntil: string;
  owner: string;
  status: ProposalStatus;
  dealId: string;
};

export const proposals: Proposal[] = [
  { code: "PR-2026-044", version: "v2", title: "Mobile Banking App", client: "Serendib Bank", value: 4_114_070, validUntil: "30 Nov 2026", owner: people.kasun.name, status: "Draft", dealId: "dl-124" },
  { code: "PR-2026-043", version: "v1", title: "Core banking API layer", client: "Serendib Bank", value: 16_756_000, validUntil: "28 Nov 2026", owner: people.kasun.name, status: "Sent", dealId: "dl-121" },
  { code: "PR-2026-042", version: "v3", title: "Customer portal v2", client: "Ceylon Telecom", value: 11_564_000, validUntil: "05 Dec 2026", owner: people.nimali.name, status: "Sent", dealId: "dl-122" },
  { code: "PR-2026-041", version: "v1", title: "Patient engagement app", client: "Lanka Hospitals", value: 5_428_000, validUntil: "10 Dec 2026", owner: people.ishara.name, status: "Draft", dealId: "dl-125" },
  { code: "PR-2026-039", version: "v2", title: "Loyalty platform", client: "Colombo Retail Co.", value: 8_024_000, validUntil: "07 Nov 2026", owner: people.nimali.name, status: "Sent", dealId: "dl-120" },
  { code: "PR-2026-036", version: "v3", title: "ERP rollout - Phase 2", client: "Lanka Logistics", value: 8_496_000, validUntil: "30 Sep 2026", owner: people.kasun.name, status: "Accepted", dealId: "dl-118" },
  { code: "PR-2026-031", version: "v1", title: "Dealer management system", client: "Matara Motors", value: 1_652_000, validUntil: "15 Sep 2026", owner: people.kasun.name, status: "Rejected", dealId: "dl-131" },
];

export const proposalTemplates = [
  { name: "ERP implementation", desc: "Discovery, rollout milestones and training", uses: 14 },
  { name: "Mobile app build", desc: "iOS & Android build with milestone billing", uses: 9 },
  { name: "Cloud operations retainer", desc: "Monthly managed services and SLA", uses: 7 },
  { name: "Software licence resale", desc: "Annual licence seats with renewal terms", uses: 11 },
  { name: "Support retainer", desc: "Hours bank with priority support", uses: 6 },
  { name: "Analytics & BI", desc: "Dashboards, data pipelines and handover", uses: 5 },
  { name: "API integration", desc: "Integration layer with fixed-price phases", uses: 4 },
  { name: "Hardware & IoT", desc: "Devices, installation and monitoring", uses: 3 },
];

export const documentTabCounts = { contracts: 31, proposals: 12, templates: 8 };

export const eSignature = [
  { label: "Signed", value: 24 },
  { label: "Awaiting", value: 4 },
  { label: "Draft", value: 3 },
];

export const contractAutomation = [
  { from: "CRM", to: "Projects", text: "Project created with budget & team" },
  { from: "CRM", to: "Finance", text: "Milestone billing schedule in Finance" },
  { from: "CRM", to: "Admin", text: "Audit entry and notifications" },
];

export const renewals = [
  { name: "MAS Apparel - Support", status: "Expired 31 Oct", tone: "danger" as const, href: "/crm/clients/mas-apparel" },
  { name: "Kandy Textiles - Retainer", status: "Renews 31 Dec", tone: "warning" as const, href: "/crm/clients/kandy-textiles" },
];

/* ------------------------------------------------------------------ */
/* C8 - Proposal builder                                               */
/* ------------------------------------------------------------------ */

export type LineType = "Service" | "Licence" | "Milestone";

export type LineItem = { id: string; description: string; type: LineType; qty: number; rate: number };

export const proposalDraft = {
  client: "Serendib Bank PLC",
  deal: "DL-124 Mobile Banking App",
  number: "PR-2026-044",
  version: "v2",
  validUntil: "30 Nov 2026",
  billing: "Milestone billing (30 / 40 / 30)",
  preparedBy: people.kasun.name,
  discountPct: 5,
  vatPct: 18,
  paymentTerms: "Payment terms: 30% on signing, 40% on UAT sign-off, 30% on go-live. Prices exclude third-party app store fees.",
  lines: [
    { id: "li-1", description: "Discovery & solution design", type: "Service", qty: 1, rate: 450_000 },
    { id: "li-2", description: "Mobile app build - iOS & Android", type: "Service", qty: 1, rate: 2_800_000 },
    { id: "li-3", description: "Cloud hosting & monitoring (12 mo)", type: "Licence", qty: 12, rate: 35_000 },
  ] satisfies LineItem[],
};

export const proposalClients = ["Serendib Bank PLC", "Lanka Logistics (Pvt) Ltd", "Ceylon Telecom PLC", "Lanka Hospitals PLC", "Colombo Retail Co."];
export const proposalDeals = ["DL-124 Mobile Banking App", "DL-121 Core banking API layer", "DL-122 Customer portal v2", "DL-125 Patient engagement app"];
export const billingTypes = ["Milestone billing (30 / 40 / 30)", "Fixed price - 50 / 50", "Monthly retainer", "Time & materials"];

export const rateCard: Omit<LineItem, "id">[] = [
  { description: "Senior engineer - hours", type: "Service", qty: 40, rate: 9_500 },
  { description: "QA & test automation - hours", type: "Service", qty: 24, rate: 6_500 },
];

export const milestonePresets: Omit<LineItem, "id">[] = [
  { description: "Milestone - UAT sign-off", type: "Milestone", qty: 1, rate: 600_000 },
];

export const templateLines: Omit<LineItem, "id">[] = [
  { description: "Training & handover workshop", type: "Service", qty: 2, rate: 85_000 },
  { description: "Annual support licence", type: "Licence", qty: 1, rate: 240_000 },
];
