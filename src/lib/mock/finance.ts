/* ------------------------------------------------------------------ */
/* Shared                                                              */
/* ------------------------------------------------------------------ */

/**
 * Same values as `chartColors` in components/charts. Duplicated because that module is
 * "use client", so its plain exports cannot be read from server components.
 */
export const colors = {
  dark: "#040515",
  blue: "#00479a",
  orange: "#f68e3f",
  grey: "#7b8494",
  greyLight: "#c9d0db",
};

/** Mock "today" used for due-date maths across the Finance module. */
export const TODAY = new Date(2026, 9, 18);

export type ModuleName = "CRM" | "Projects" | "Inventory" | "Finance";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export function formatDate(d: Date, withYear = true) {
  const day = String(d.getDate()).padStart(2, "0");
  return `${day} ${MONTHS[d.getMonth()]}${withYear ? ` ${d.getFullYear()}` : ""}`;
}

export function daysBetween(from: Date, to: Date) {
  return Math.round((to.getTime() - from.getTime()) / 86_400_000);
}

/* ------------------------------------------------------------------ */
/* Invoices                                                            */
/* ------------------------------------------------------------------ */

export type InvoiceStatus = "Draft" | "Sent" | "Part paid" | "Paid" | "Overdue" | "Cancelled";

export type InvoiceLine = {
  description: string;
  note?: string;
  source: ModuleName | "Manual";
  qty: number;
  unit?: string;
  rate: number;
};

export type LinkedRecord = {
  kind: "deal" | "contract" | "milestone" | "timesheet" | "client" | "project";
  title: string;
  sub: string;
  module: ModuleName;
  href: string;
};

export type InvoiceActivity = { text: string; meta: string };

export type Invoice = {
  id: string;
  number: string;
  client: string;
  clientLegal: string;
  clientAddress: string;
  clientEmail: string;
  project: string;
  projectId?: string;
  billingNote: string;
  issued: Date | null;
  due: Date | null;
  terms: string;
  source: { module: ModuleName; label: string } | null;
  total: number;
  paid: number;
  sent: boolean;
  cancelled?: boolean;
  lines: InvoiceLine[];
  linked: LinkedRecord[];
  activity: InvoiceActivity[];
};

export const VAT_RATE = 0.18;

/**
 * Algorithm 1 - Deriving the Invoice Status (project report, 6.7.2).
 */
export function deriveInvoiceStatus(inv: Pick<Invoice, "total" | "paid" | "sent" | "due" | "cancelled">, today: Date = TODAY): InvoiceStatus {
  if (inv.cancelled) return "Cancelled";
  const balance = inv.total - inv.paid;
  if (balance <= 0) return "Paid";
  const pastDue = inv.due !== null && inv.due.getTime() < today.getTime();
  if (inv.paid > 0) return pastDue ? "Overdue" : "Part paid";
  if (!inv.sent) return "Draft";
  return pastDue ? "Overdue" : "Sent";
}

function splitVat(total: number) {
  const subtotal = Math.round(total / (1 + VAT_RATE));
  return { subtotal, vat: total - subtotal };
}

type InvoiceSeed = {
  number: string;
  client: string;
  clientLegal: string;
  clientAddress: string;
  clientEmail: string;
  project: string;
  projectId?: string;
  issued: Date | null;
  due: Date | null;
  source: Invoice["source"];
  total: number;
  paid: number;
  sent: boolean;
  dealId?: string;
};

const seeds: InvoiceSeed[] = [
  {
    number: "INV-2026-0419",
    client: "MAS Apparel",
    clientLegal: "MAS Apparel (Pvt) Ltd",
    clientAddress: "No. 7, Union Place, Colombo 02",
    clientEmail: "finance@masapparel.lk",
    project: "Analytics Dashboard",
    issued: null,
    due: null,
    source: null,
    total: 1_560_000,
    paid: 0,
    sent: false,
  },
  {
    number: "INV-2026-0418",
    client: "Lanka Logistics",
    clientLegal: "Lanka Logistics (Pvt) Ltd",
    clientAddress: "No. 18, Port City Rd, Colombo 01",
    clientEmail: "accounts@lankalogistics.lk",
    project: "ERP Rollout - Phase 2",
    projectId: "prj-031",
    issued: new Date(2026, 9, 2),
    due: new Date(2026, 10, 1),
    source: { module: "Projects", label: "Milestone 2" },
    total: 3_540_000,
    paid: 0,
    sent: true,
    dealId: "dl-118",
  },
  {
    number: "INV-2026-0417",
    client: "Serendib Bank",
    clientLegal: "Serendib Bank PLC",
    clientAddress: "No. 99, Dharmapala Mawatha, Colombo 07",
    clientEmail: "payables@serendibbank.lk",
    project: "Mobile Banking App",
    projectId: "prj-030",
    issued: new Date(2026, 8, 15),
    due: new Date(2026, 9, 15),
    source: { module: "Projects", label: "Timesheets" },
    total: 2_180_000,
    paid: 0,
    sent: true,
  },
  {
    number: "INV-2026-0416",
    client: "Kandy Textiles",
    clientLegal: "Kandy Textiles (Pvt) Ltd",
    clientAddress: "No. 21, Peradeniya Rd, Kandy",
    clientEmail: "accounts@kandytextiles.lk",
    project: "Cloud Ops Retainer",
    issued: new Date(2026, 8, 28),
    due: new Date(2026, 9, 28),
    source: { module: "CRM", label: "Contract" },
    total: 1_920_500,
    paid: 1_920_500,
    sent: true,
  },
  {
    number: "INV-2026-0415",
    client: "Ceylon Telecom",
    clientLegal: "Ceylon Telecom PLC",
    clientAddress: "Lotus Road, Colombo 01",
    clientEmail: "ap@ceylontelecom.lk",
    project: "HR Portal Revamp",
    projectId: "prj-027",
    issued: new Date(2026, 8, 25),
    due: new Date(2026, 9, 25),
    source: null,
    total: 860_000,
    paid: 430_000,
    sent: true,
  },
  {
    number: "INV-2026-0414",
    client: "Colombo Retail Co.",
    clientLegal: "Colombo Retail Company (Pvt) Ltd",
    clientAddress: "No. 55, Duplication Rd, Colombo 04",
    clientEmail: "finance@colomboretail.lk",
    project: "POS Integration",
    issued: new Date(2026, 8, 20),
    due: new Date(2026, 9, 20),
    source: { module: "CRM", label: "Contract" },
    total: 1_240_000,
    paid: 1_240_000,
    sent: true,
  },
  {
    number: "INV-2026-0413",
    client: "Galle Port Services",
    clientLegal: "Galle Port Services (Pvt) Ltd",
    clientAddress: "Harbour Rd, Galle",
    clientEmail: "accounts@galleport.lk",
    project: "IoT Fleet Tracking",
    issued: new Date(2026, 8, 10),
    due: new Date(2026, 9, 10),
    source: { module: "Projects", label: "Milestone 1" },
    total: 2_750_000,
    paid: 0,
    sent: true,
  },
];

const invoice0418Lines: InvoiceLine[] = [
  { description: "Milestone 2 - Finance & CRM modules", note: "Signed off 30 Sep 2026", source: "Projects", qty: 1, rate: 2_100_000 },
  { description: "Additional development hours", note: "September 2026 timesheets", source: "Projects", qty: 60, unit: "h", rate: 15_000 },
];

function buildInvoice(s: InvoiceSeed): Invoice {
  const id = s.number.toLowerCase();
  const projectHref = s.projectId ? `/projects/${s.projectId}` : "/projects";
  const { subtotal } = splitVat(s.total);

  if (s.number === "INV-2026-0418") {
    return {
      ...s,
      id,
      billingNote: "Milestone 2 billing",
      terms: "Net 30",
      lines: invoice0418Lines,
      linked: [
        { kind: "deal", title: "Deal DL-118", sub: "Won 01 Oct - LKR 7.2M", module: "CRM", href: "/crm/deals/dl-118" },
        { kind: "contract", title: "Contract CT-2026-031", sub: "3 milestones, Net 30", module: "CRM", href: "/crm/proposals" },
        { kind: "milestone", title: "PRJ-031 Milestone 2", sub: "Completed 30 Sep", module: "Projects", href: "/projects/milestones" },
        { kind: "timesheet", title: "Timesheets - 60 h", sub: "Approved 01 Oct", module: "Projects", href: "/projects/timesheets" },
        { kind: "client", title: "Lanka Logistics", sub: "Client profile", module: "CRM", href: "/crm/clients" },
      ],
      activity: [
        { text: "Created from milestone completion", meta: "02 Oct, 09:16 - System" },
        { text: "Sent to accounts@lankalogistics.lk", meta: "02 Oct, 09:30 - Imalka M." },
        { text: "Viewed by client", meta: "03 Oct, 11:02" },
      ],
    };
  }

  const sourceLabel = s.source?.label ?? "Professional services";
  const lines: InvoiceLine[] = [
    {
      description: `${s.project} - ${sourceLabel === "Timesheets" ? "billable hours" : sourceLabel}`,
      note: s.source ? `Imported from ${s.source.module}` : "Manual entry",
      source: s.source?.module ?? "Manual",
      qty: 1,
      rate: subtotal,
    },
  ];

  const linked: LinkedRecord[] = [
    { kind: "project", title: s.project, sub: s.projectId ? s.projectId.toUpperCase() : "Client project", module: "Projects", href: projectHref },
    { kind: "client", title: s.client, sub: "Client profile", module: "CRM", href: "/crm/clients" },
  ];
  if (s.source?.module === "CRM") {
    linked.unshift({ kind: "contract", title: `Contract for ${s.project}`, sub: "Billing schedule, Net 30", module: "CRM", href: "/crm/proposals" });
  }

  const activity: InvoiceActivity[] = [];
  if (s.issued) {
    activity.push({ text: s.source ? `Created from ${s.source.module} ${s.source.label.toLowerCase()}` : "Created manually", meta: `${formatDate(s.issued, false)}, 09:10 - ${s.source ? "System" : "Imalka M."}` });
    activity.push({ text: `Sent to ${s.clientEmail}`, meta: `${formatDate(s.issued, false)}, 09:30 - Imalka M.` });
  } else {
    activity.push({ text: "Draft created", meta: "17 Oct, 15:42 - Imalka M." });
  }
  if (s.paid > 0 && s.paid < s.total) activity.push({ text: `Part payment of LKR ${s.paid.toLocaleString("en-US")} received`, meta: "13 Oct, 10:05 - Imalka M." });
  if (s.paid >= s.total && s.due) activity.push({ text: "Payment received in full", meta: `${formatDate(new Date(s.due.getTime() - 9 * 86_400_000), false)}, 14:20 - Imalka M.` });

  return {
    ...s,
    id,
    billingNote: s.source ? `${s.source.label} billing` : "Manual invoice",
    terms: "Net 30",
    lines,
    linked,
    activity,
  };
}

export const invoices: Invoice[] = seeds.map(buildInvoice);

export function getInvoice(id: string): Invoice {
  return invoices.find((i) => i.id === id.toLowerCase()) ?? invoices.find((i) => i.id === "inv-2026-0418") ?? invoices[0]!;
}

export function invoiceSubtotal(inv: Invoice) {
  return inv.lines.reduce((sum, l) => sum + l.qty * l.rate, 0);
}

/** Serializable shape passed from server pages to client components. */
export type InvoiceSummary = {
  id: string;
  number: string;
  client: string;
  clientLegal: string;
  clientEmail: string;
  project: string;
  issued: string;
  due: string;
  dueISO: string | null;
  source: Invoice["source"];
  total: number;
  paid: number;
  sent: boolean;
  status: InvoiceStatus;
};

export function toSummary(inv: Invoice): InvoiceSummary {
  return {
    id: inv.id,
    number: inv.number,
    client: inv.client,
    clientLegal: inv.clientLegal,
    clientEmail: inv.clientEmail,
    project: inv.project,
    issued: inv.issued ? formatDate(inv.issued, false) : "-",
    due: inv.due ? formatDate(inv.due, false) : "-",
    dueISO: inv.due ? inv.due.toISOString() : null,
    source: inv.source,
    total: inv.total,
    paid: inv.paid,
    sent: inv.sent,
    status: deriveInvoiceStatus(inv),
  };
}

export const invoiceSummaries: InvoiceSummary[] = invoices.map(toSummary);

export const invoiceTabs = [
  { label: "All invoices", value: "all", count: 128 },
  { label: "Draft", value: "Draft", count: 6 },
  { label: "Sent", value: "Sent", count: 22 },
  { label: "Partially paid", value: "Part paid", count: 4 },
  { label: "Paid", value: "Paid", count: 85 },
  { label: "Overdue", value: "Overdue", count: 11 },
];

export const company = {
  legalName: "LiveroomOne (Pvt) Ltd",
  address: "No. 42, Galle Road, Colombo 03",
  vat: "VAT 114-567-890",
  bank: "Commercial Bank of Ceylon",
  account: "A/C 1000 4821 77",
};

/* ------------------------------------------------------------------ */
/* Overview (F1)                                                       */
/* ------------------------------------------------------------------ */

export const cashFlow = [
  { month: "May", inflow: 37.9, outflow: 29.9 },
  { month: "Jun", inflow: 42.0, outflow: 30.8 },
  { month: "Jul", inflow: 40.7, outflow: 29.9 },
  { month: "Aug", inflow: 44.8, outflow: 32.0 },
  { month: "Sep", inflow: 42.9, outflow: 30.8 },
  { month: "Oct", inflow: 48.2, outflow: 33.1 },
];

export const receivablesAging = [
  { label: "Current", value: "LKR 3.2M", pct: 47, tone: "primary" as const },
  { label: "1 - 30 days", value: "LKR 1.5M", pct: 22, tone: "neutral" as const },
  { label: "31 - 60 days", value: "LKR 1.1M", pct: 16, tone: "warning" as const },
  { label: "Over 60 days", value: "LKR 2.1M", pct: 31, tone: "danger" as const },
];

export const recentInvoiceIds = ["inv-2026-0418", "inv-2026-0417", "inv-2026-0416", "inv-2026-0419"];

export const autoPosted = [
  { from: "CRM", to: "Finance", text: "Contract invoices (3)", amount: "LKR 12.4M", href: "/crm/proposals" },
  { from: "Projects", to: "Finance", text: "Billable timesheets (1,284 h)", amount: "LKR 8.9M", href: "/projects/timesheets" },
  { from: "Inventory", to: "Finance", text: "Procurement expenses (9)", amount: "LKR 11.2M", href: "/inventory/procurement" },
];

export const dateRangePresets = [
  { label: "This month", value: "01 - 31 Oct 2026" },
  { label: "Last 30 days", value: "18 Sep - 18 Oct 2026" },
  { label: "This quarter", value: "01 Jul - 30 Sep 2026" },
  { label: "Year to date", value: "01 Jan - 18 Oct 2026" },
];

/* ------------------------------------------------------------------ */
/* Create invoice (F4)                                                 */
/* ------------------------------------------------------------------ */

export const invoiceClients = [
  "Lanka Logistics (Pvt) Ltd",
  "Serendib Bank PLC",
  "Kandy Textiles (Pvt) Ltd",
  "Ceylon Telecom PLC",
  "Colombo Retail Company (Pvt) Ltd",
  "Galle Port Services (Pvt) Ltd",
  "MAS Apparel (Pvt) Ltd",
];

export const invoiceProjects = ["PRJ-031 ERP Rollout - Phase 2", "PRJ-030 Mobile Banking App", "PRJ-027 HR Portal Revamp"];

export const currencies = ["LKR - Sri Lankan Rupee", "USD - US Dollar", "EUR - Euro"];

export type BillableItem = {
  key: "timesheets" | "milestone" | "contract";
  from: ModuleName;
  title: string;
  sub: string;
  amountLabel: string;
  line?: InvoiceLine;
};

export const billableItems: BillableItem[] = [
  {
    key: "timesheets",
    from: "Projects",
    title: "Timesheets - 60 h",
    sub: "Approved 01 Oct",
    amountLabel: "LKR 900,000",
    line: { description: "Additional development hours (Sep)", source: "Projects", qty: 60, unit: "h", rate: 15_000 },
  },
  {
    key: "milestone",
    from: "Projects",
    title: "Milestone 2 completed",
    sub: "Signed off 30 Sep",
    amountLabel: "LKR 2,100,000",
    line: { description: "Milestone 2 - Finance & CRM modules", source: "Projects", qty: 1, rate: 2_100_000 },
  },
  { key: "contract", from: "CRM", title: "Contract CT-2026-031", sub: "Terms Net 14, 3 milestones", amountLabel: "Linked" },
];

/* ------------------------------------------------------------------ */
/* Expenses (F5, F8)                                                   */
/* ------------------------------------------------------------------ */

export type ExpenseStatus = "Approved" | "Pending" | "Reimbursed" | "Rejected";

export type Expense = {
  id: string;
  date: string;
  description: string;
  category: string;
  source: "Inventory" | "Employee";
  submittedBy: string;
  amount: number;
  status: ExpenseStatus;
  href?: string;
};

export const expenses: Expense[] = [
  { id: "exp-0612", date: "18 Oct", description: "Dell laptops x16 (PO-0442)", category: "IT Infrastructure", source: "Inventory", submittedBy: "Tharindu Silva", amount: 6_620_000, status: "Approved", href: "/inventory/procurement" },
  { id: "exp-0611", date: "17 Oct", description: "AWS cloud bill - Sep", category: "Engineering - Cloud", source: "Employee", submittedBy: "Kasun Perera", amount: 1_840_000, status: "Pending" },
  { id: "exp-0610", date: "16 Oct", description: "Client visit - Kandy", category: "Sales - Travel", source: "Employee", submittedBy: "Nimali Fernando", amount: 46_500, status: "Approved" },
  { id: "exp-0609", date: "15 Oct", description: "Figma renewal (PO-0438)", category: "Design - Software", source: "Inventory", submittedBy: "Tharindu Silva", amount: 512_000, status: "Pending", href: "/inventory/procurement" },
  { id: "exp-0608", date: "14 Oct", description: "Team offsite catering", category: "HR - Welfare", source: "Employee", submittedBy: "Ishara Dissanayake", amount: 128_000, status: "Reimbursed" },
  { id: "exp-0607", date: "12 Oct", description: "Unused SaaS seats", category: "Operations - Software", source: "Employee", submittedBy: "Chamod Rajapaksha", amount: 92_300, status: "Rejected" },
];

export const approvalQueue = [
  { expenseId: "exp-0611", title: "AWS cloud bill - Sep", amount: 1_840_000, meta: "Engineering | Kasun Perera" },
  { expenseId: "exp-0609", title: "Figma renewal", amount: 512_000, meta: "Design | via Inventory PO-0438" },
];

export const expenseTabCounts: Record<"all" | ExpenseStatus, number> = {
  all: 214,
  Pending: 18,
  Approved: 171,
  Reimbursed: 19,
  Rejected: 6,
};

export const expenseCategories = [
  { name: "Salaries", value: 58, color: colors.dark },
  { name: "Cloud & software", value: 14, color: colors.blue },
  { name: "Hardware", value: 11, color: colors.grey },
  { name: "Office", value: 9, color: colors.greyLight },
  { name: "Travel", value: 8, color: colors.orange },
];

export const expenseFilterCategories = ["All categories", "IT Infrastructure", "Engineering", "Sales", "Design", "HR", "Operations"];
export const expenseMonths = ["October 2026", "September 2026", "August 2026"];

export const claimCategories = ["Travel & transport", "Meals & entertainment", "Software & subscriptions", "Office supplies", "Training & certification"];
export const claimCostCentres = ["PRJ-031 ERP Rollout - Phase 2", "PRJ-030 Mobile Banking App", "PRJ-027 HR Portal Revamp", "Internal - Operations"];
export const claimPaymentMethods = ["Personal card (reimbursable)", "Cash (reimbursable)", "Company card"];

export const claimPolicy = {
  travelDailyLimit: 25_000,
  travelQ4Budget: 120_000,
};

/* ------------------------------------------------------------------ */
/* Budgets (F6)                                                        */
/* ------------------------------------------------------------------ */

export const departmentBudgets = [
  { name: "Engineering", spent: 141.2, budget: 180 },
  { name: "Sales & Marketing", spent: 61.4, budget: 72 },
  { name: "Operations", spent: 52.3, budget: 64 },
  { name: "IT Infrastructure", spent: 34.0, budget: 58 },
  { name: "HR & Administration", spent: 13.2, budget: 46 },
];

export const projectBudgets = [
  { name: "ERP Rollout - Phase 2", pct: 68, href: "/projects/prj-031" },
  { name: "Mobile Banking App", pct: 81, href: "/projects/prj-030" },
  { name: "Cloud Ops Retainer", pct: 74, href: "/projects" },
  { name: "HR Portal Revamp", pct: 52, href: "/projects/prj-027" },
];

export const monthlySpend = [
  { month: "Jan", plan: 35, actual: 31.0 },
  { month: "Feb", plan: 35, actual: 33.5 },
  { month: "Mar", plan: 35, actual: 35.0 },
  { month: "Apr", plan: 35, actual: 34.0 },
  { month: "May", plan: 35, actual: 35.0 },
  { month: "Jun", plan: 35, actual: 37.0 },
  { month: "Jul", plan: 35, actual: 35.2 },
  { month: "Aug", plan: 35, actual: 37.5 },
  { month: "Sep", plan: 35, actual: 34.6 },
  { month: "Oct", plan: 35, actual: 32.6 },
  { month: "Nov", plan: 35, actual: 0.8 },
  { month: "Dec", plan: 35, actual: 0.8 },
];

export const fiscalYears = ["FY 2026", "FY 2025", "FY 2024"];

/* ------------------------------------------------------------------ */
/* Payments (F7, F9)                                                   */
/* ------------------------------------------------------------------ */

export type TransactionStatus = "Reconciled" | "Unmatched" | "Pending";

export type Transaction = {
  id: string;
  date: string;
  reference: string;
  sub: string;
  party: string;
  method: string;
  amount: number;
  status: TransactionStatus;
  href?: string;
};

export const transactions: Transaction[] = [
  { id: "pay-1182", date: "17 Oct", reference: "PAY-1182", sub: "INV-2026-0416", party: "Kandy Textiles", method: "Bank transfer", amount: 1_920_500, status: "Reconciled", href: "/finance/invoices/inv-2026-0416" },
  { id: "pay-1181", date: "16 Oct", reference: "PAY-1181", sub: "PO-0442 advance", party: "Dell Lanka", method: "Bank transfer", amount: -1_986_000, status: "Reconciled", href: "/inventory/procurement" },
  { id: "pay-1180", date: "15 Oct", reference: "PAY-1180", sub: "INV-2026-0414", party: "Colombo Retail Co.", method: "Bank transfer", amount: 1_240_000, status: "Reconciled", href: "/finance/invoices/inv-2026-0414" },
  { id: "pay-1179", date: "14 Oct", reference: "PAY-1179", sub: "Payroll advance", party: "Staff (64)", method: "Bank transfer", amount: -2_450_000, status: "Reconciled" },
  { id: "pay-1178", date: "13 Oct", reference: "PAY-1178", sub: "INV-0415 (part)", party: "Ceylon Telecom", method: "Card", amount: 430_000, status: "Unmatched", href: "/finance/invoices/inv-2026-0415" },
  { id: "pay-1177", date: "12 Oct", reference: "PAY-1177", sub: "AWS - Sep usage", party: "Amazon Web Services", method: "Card", amount: -1_812_400, status: "Pending", href: "/finance/expenses" },
];

export const bankAccounts = [
  { name: "Commercial Bank", masked: "**** 4821", balance: "LKR 41.2M" },
  { name: "Sampath - Payroll", masked: "**** 1190", balance: "LKR 15.3M" },
  { name: "HNB - USD", masked: "**** 7744", balance: "USD 26,400" },
];

export const upcomingPayments = [
  { module: "Inventory" as ModuleName, title: "Dell Lanka - PO-0442 balance", due: "Due 25 Oct", amount: "LKR 4.63M", href: "/inventory/procurement" },
  { module: "Finance" as ModuleName, title: "AWS cloud bill - Sep", due: "Due 28 Oct", amount: "LKR 1.84M", href: "/finance/expenses" },
  { module: "Finance" as ModuleName, title: "Payroll - October", due: "Due 30 Oct", amount: "LKR 18.4M" },
];

export const paymentMethods = ["Bank transfer", "Cheque", "Card", "Cash"];
export const depositAccounts = ["Commercial Bank - 1002 3456", "Sampath - Payroll - 1190", "HNB - USD - 7744"];
export const defaultPaymentDate = "24 Oct 2026";
export const defaultPaymentReference = "CBC-TRX-884120";
