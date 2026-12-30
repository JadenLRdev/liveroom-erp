import type { LucideIcon } from "lucide-react";
import { ChartColumn, Package, Sparkles, SquareKanban, Target, Wallet } from "lucide-react";
import type { Tone } from "@/components/ui/badge";

export type ModuleName = "Finance" | "CRM" | "Projects" | "Inventory" | "Admin";

/* ------------------------------------------------------------------ */
/* R1 Reports & Analytics                                              */
/* ------------------------------------------------------------------ */

export type ReportTemplate = {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  modules: ModuleName[];
  meta: string;
  href: string;
};

export const reportTemplates: ReportTemplate[] = [
  {
    id: "executive-summary",
    title: "Executive Summary",
    description: "Headline KPIs from every module on one page - revenue, pipeline, delivery and assets.",
    icon: ChartColumn,
    modules: ["Finance", "CRM", "Projects", "Inventory"],
    meta: "Daily at 07:00",
    href: "/dashboard",
  },
  {
    id: "profit-loss",
    title: "Profit & Loss",
    description: "Income, expenses and margin by month, with drill-down to invoices and expenses.",
    icon: Wallet,
    modules: ["Finance"],
    meta: "Last run 2 h ago",
    href: "/admin/reports/builder",
  },
  {
    id: "sales-performance",
    title: "Sales Performance",
    description: "Pipeline, win rate and rep performance with forecast accuracy.",
    icon: Target,
    modules: ["CRM"],
    meta: "Last run today",
    href: "/admin/reports/builder",
  },
  {
    id: "project-profitability",
    title: "Project Profitability",
    description: "Budget vs actual cost, billable hours and margin per project.",
    icon: SquareKanban,
    modules: ["Projects", "Finance"],
    meta: "Last run yesterday",
    href: "/admin/reports/builder",
  },
  {
    id: "asset-utilization",
    title: "Asset Utilization",
    description: "Utilization by category and monthly depreciation posted to Finance.",
    icon: Package,
    modules: ["Inventory", "Finance"],
    meta: "Last run 01 Oct",
    href: "/admin/reports/builder",
  },
  {
    id: "ai-monthly-report",
    title: "AI Monthly Report",
    description: "LLM-written executive summary, trend analysis and risk callouts.",
    icon: Sparkles,
    modules: ["Admin"],
    meta: "Next run 01 Nov",
    href: "/admin/ai-report",
  },
];

export const recipients = {
  ce: "Chathura Ekanayake",
  cf: "Chandani Fonseka",
  im: "Imalka Methmina",
  kp: "Kasun Perera",
  nf: "Nimali Fernando",
  ts: "Tharindu Silva",
  id: "Ishara Dissanayake",
};

export type ScheduledReport = {
  report: string;
  frequency: string;
  recipients: string[];
  nextRun: string;
  format: "PDF" | "Excel";
  href: string;
};

export const scheduledReports: ScheduledReport[] = [
  {
    report: "AI Monthly Report",
    frequency: "Monthly, 1st 06:00",
    recipients: [recipients.ce, recipients.cf, recipients.im, recipients.kp],
    nextRun: "01 Nov 2026",
    format: "PDF",
    href: "/admin/ai-report",
  },
  {
    report: "Executive Summary",
    frequency: "Daily, 07:00",
    recipients: [recipients.ce, recipients.im],
    nextRun: "19 Oct 2026",
    format: "PDF",
    href: "/dashboard",
  },
  {
    report: "Profit & Loss",
    frequency: "Weekly, Monday",
    recipients: [recipients.cf, recipients.im],
    nextRun: "20 Oct 2026",
    format: "Excel",
    href: "/finance",
  },
  {
    report: "Asset Utilization",
    frequency: "Monthly, 1st",
    recipients: [recipients.ts, recipients.id],
    nextRun: "01 Nov 2026",
    format: "Excel",
    href: "/inventory",
  },
];

/* ------------------------------------------------------------------ */
/* R7 Report Builder                                                   */
/* ------------------------------------------------------------------ */

export type BuilderRow = { label: string; invoices: number; paid: number; outstanding: number; total: number };

export const builderDataSources: ModuleName[] = ["Finance", "CRM", "Projects", "Inventory"];

export const builderDateRanges = [
  { label: "01 Jul - 30 Sep 2026", invoices: 66 },
  { label: "01 Apr - 30 Jun 2026", invoices: 58 },
  { label: "01 Jan - 30 Sep 2026", invoices: 171 },
];

export const builderGroupBy = ["Client", "Project", "Month"] as const;
export type BuilderGroupBy = (typeof builderGroupBy)[number];

export const builderMeasures = [
  { label: "Invoice total", key: "total" },
  { label: "Paid amount", key: "paid" },
  { label: "Outstanding", key: "outstanding" },
  { label: "Invoice count", key: "invoices" },
] as const;
export type BuilderMeasureKey = (typeof builderMeasures)[number]["key"];

export const builderDatasets: Record<BuilderGroupBy, BuilderRow[]> = {
  Client: [
    { label: "Lanka Logistics", invoices: 6, paid: 7_200_000, outstanding: 0, total: 7_200_000 },
    { label: "Serendib Bank", invoices: 4, paid: 4_100_000, outstanding: 1_300_000, total: 5_400_000 },
    { label: "Kandy Textiles", invoices: 5, paid: 4_800_000, outstanding: 0, total: 4_800_000 },
    { label: "Ceylon Telecom", invoices: 3, paid: 2_100_000, outstanding: 1_000_000, total: 3_100_000 },
    { label: "Colombo Retail Co.", invoices: 4, paid: 1_900_000, outstanding: 700_000, total: 2_600_000 },
  ],
  Project: [
    { label: "ERP Rollout - Phase 2", invoices: 6, paid: 7_200_000, outstanding: 0, total: 7_200_000 },
    { label: "Mobile Banking App", invoices: 4, paid: 4_100_000, outstanding: 1_300_000, total: 5_400_000 },
    { label: "Cloud Ops Retainer", invoices: 5, paid: 4_800_000, outstanding: 0, total: 4_800_000 },
    { label: "HR Portal Revamp", invoices: 3, paid: 2_100_000, outstanding: 1_000_000, total: 3_100_000 },
    { label: "POS Integration", invoices: 4, paid: 1_900_000, outstanding: 700_000, total: 2_600_000 },
  ],
  Month: [
    { label: "Jul 2026", invoices: 6, paid: 6_900_000, outstanding: 0, total: 6_900_000 },
    { label: "Aug 2026", invoices: 7, paid: 7_000_000, outstanding: 600_000, total: 7_600_000 },
    { label: "Sep 2026", invoices: 9, paid: 6_200_000, outstanding: 2_400_000, total: 8_600_000 },
  ],
};

/** `exclude` is the share of the date range's invoices the filter removes (defaults leave 22 of 66). */
export type BuilderFilter = { id: string; field: string; op: string; value: string; exclude: number };

export const defaultBuilderFilters: BuilderFilter[] = [
  { id: "status", field: "Invoice status", op: "is", value: "Paid, Part paid", exclude: 9 / 66 },
  { id: "client", field: "Client", op: "is any of", value: "Lanka Logistics +4", exclude: 31 / 66 },
  { id: "amount", field: "Amount", op: "at least", value: "LKR 100,000", exclude: 4 / 66 },
];

export const extraBuilderFilters: BuilderFilter[] = [
  { id: "currency", field: "Currency", op: "is", value: "LKR", exclude: 0 },
  { id: "project", field: "Project status", op: "is not", value: "Cancelled", exclude: 0 },
  { id: "source", field: "Source", op: "is any of", value: "Milestone, Contract", exclude: 2 / 66 },
];

/* ------------------------------------------------------------------ */
/* R2 AI Monthly Report                                                */
/* ------------------------------------------------------------------ */

export const aiExecutiveSummary =
  "September revenue reached LKR 43.0M (+9.8% MoM) as three CRM contracts closed and were converted into active projects with automated milestone billing. Operating expenses grew more slowly (+4.1%), lifting gross margin to 28%. Delivery is broadly healthy with 23 of 27 projects on track, but the Serendib Bank mobile app is trending 18% over budget. Receivables older than 60 days rose to LKR 2.1M, and 14 software licenses need renewal before mid-November.";

export type TrendMetric = { label: string; value: string; delta: string; tone: Tone; values: number[]; href: string };

export const aiTrends: TrendMetric[] = [
  { label: "Revenue (Finance)", value: "LKR 43.0M", delta: "+9.8%", tone: "success", values: [34.8, 36.1, 37.4, 38.9, 39.2, 43.0], href: "/finance" },
  { label: "Deals won (CRM)", value: "14", delta: "+16.7%", tone: "success", values: [9, 11, 10, 13, 12, 14], href: "/crm/pipeline" },
  { label: "Billable hours", value: "4,920 h", delta: "+6.1%", tone: "success", values: [4310, 4420, 4550, 4480, 4637, 4920], href: "/projects/timesheets" },
  { label: "Asset spend", value: "LKR 7.5M", delta: "+22%", tone: "warning", values: [5.1, 4.8, 6.0, 5.6, 6.15, 7.5], href: "/inventory/procurement" },
];

export type RiskAlert = { severity: "High" | "Medium" | "Low"; text: string; module: ModuleName; href: string };

export const aiRisks: RiskAlert[] = [
  { severity: "High", text: "Serendib Bank app has spent 81% of budget at 45% completion.", module: "Projects", href: "/projects" },
  { severity: "Medium", text: "Galle Port Services owes LKR 2.75M, now 8 days overdue.", module: "Finance", href: "/finance/invoices" },
  { severity: "Medium", text: "14 licenses (LKR 1.2M) expire within 30 days.", module: "Inventory", href: "/inventory/licenses" },
  { severity: "Low", text: "2 engineers are allocated above 110% across projects.", module: "Projects", href: "/projects/resources" },
];

export const severityTone: Record<RiskAlert["severity"], Tone> = { High: "danger", Medium: "warning", Low: "neutral" };

export const aiReportHistory = [
  { month: "September 2026", pages: 14 },
  { month: "August 2026", pages: 13 },
  { month: "July 2026", pages: 12 },
  { month: "June 2026", pages: 12 },
];

export const aiRecipients = [recipients.ce, recipients.cf, recipients.im, recipients.kp, recipients.nf];

export const aiSections = [
  { key: "summary", label: "Executive summary", on: true },
  { key: "trends", label: "Trend analysis", on: true },
  { key: "risks", label: "Risk and alert callouts", on: true },
  { key: "charts", label: "Charts and KPI tables", on: true },
  { key: "appendix", label: "Raw data appendix", on: false },
];

/* ------------------------------------------------------------------ */
/* R3 Integration Hub                                                  */
/* ------------------------------------------------------------------ */

export type Automation = { when: string; from: string; to: string; then: string; runs: number; status: string };

export const automations: Automation[] = [
  { when: "Deal marked as Won", from: "CRM", to: "Projects", then: "Create project with budget, team and milestones", runs: 3, status: "Active" },
  { when: "Contract signed", from: "CRM", to: "Finance", then: "Create milestone billing schedule", runs: 3, status: "Active" },
  { when: "Timesheets approved", from: "Projects", to: "Finance", then: "Add billable hours to invoice draft", runs: 4, status: "Active" },
  { when: "Milestone completed", from: "Projects", to: "Finance", then: "Generate milestone invoice", runs: 2, status: "Active" },
  { when: "Procurement approved", from: "Inventory", to: "Finance", then: "Post expense and schedule vendor payment", runs: 9, status: "Active" },
  { when: "1st of month, 06:00", from: "Modules 1-4", to: "Admin", then: "Build and email the AI monthly report", runs: 1, status: "Active" },
];

/* ------------------------------------------------------------------ */
/* R4 Users & Roles                                                    */
/* ------------------------------------------------------------------ */

export const roles = [
  "Super Admin",
  "Executive Management",
  "Finance Manager",
  "Sales Executive",
  "Project Manager",
  "Inventory Officer",
  "Employee",
] as const;
export type Role = (typeof roles)[number];

export const roleTone: Record<Role, Tone> = {
  "Super Admin": "orange",
  "Executive Management": "primary",
  "Finance Manager": "info",
  "Sales Executive": "success",
  "Project Manager": "warning",
  "Inventory Officer": "neutral",
  Employee: "neutral",
};

export const roleAccess: Record<Role, string> = {
  "Super Admin": "All modules",
  "Executive Management": "All (read-only)",
  "Finance Manager": "Finance, Reports",
  "Sales Executive": "CRM, Projects",
  "Project Manager": "Projects, CRM",
  "Inventory Officer": "Inventory, Projects",
  Employee: "Projects",
};

export type UserStatus = "Active" | "Invited" | "Locked" | "Inactive";

export type AdminUser = {
  id: string;
  name: string;
  email: string;
  role: Role;
  lastLogin: string;
  status: UserStatus;
};

export const adminUsers: AdminUser[] = [
  { id: "u-imalka", name: "Imalka Methmina", email: "imalka.m@liveroom.lk", role: "Finance Manager", lastLogin: "2 min ago", status: "Active" },
  { id: "u-kasun", name: "Kasun Perera", email: "kasun.p@liveroom.lk", role: "Project Manager", lastLogin: "1 hr ago", status: "Active" },
  { id: "u-ishara", name: "Ishara Dissanayake", email: "ishara.d@liveroom.lk", role: "Super Admin", lastLogin: "08:50 AM", status: "Active" },
  { id: "u-nimali", name: "Nimali Fernando", email: "nimali.f@liveroom.lk", role: "Sales Executive", lastLogin: "09:14 AM", status: "Active" },
  { id: "u-tharindu", name: "Tharindu Silva", email: "tharindu.s@liveroom.lk", role: "Inventory Officer", lastLogin: "Yesterday", status: "Active" },
  { id: "u-chamod", name: "Chamod Rajapaksha", email: "chamod.r@liveroom.lk", role: "Employee", lastLogin: "Never", status: "Invited" },
  { id: "u-ruwan", name: "Ruwan Jayawardena", email: "ruwan.j@liveroom.lk", role: "Executive Management", lastLogin: "08:12 AM", status: "Locked" },
  { id: "u-dilshan", name: "Dilshan Wickramasinghe", email: "dilshan.w@liveroom.lk", role: "Employee", lastLogin: "12 Sep", status: "Inactive" },
];

export const roleMembers: { role: Role; count: number }[] = [
  { role: "Super Admin", count: 2 },
  { role: "Executive Management", count: 3 },
  { role: "Finance Manager", count: 3 },
  { role: "Sales Executive", count: 6 },
  { role: "Project Manager", count: 6 },
  { role: "Inventory Officer", count: 2 },
  { role: "Employee", count: 42 },
];

export const permissionModules: ModuleName[] = ["Finance", "CRM", "Projects", "Inventory", "Admin"];

/** Planned role-permission matrix (R = read, W = write, A = approve), from report Table 6.4. */
export type Permission = { code: string; note?: string } | null;

export const permissionMatrix: { role: Role; perms: Record<ModuleName, Permission> }[] = [
  {
    role: "Super Admin",
    perms: { Finance: { code: "R" }, CRM: { code: "R" }, Projects: { code: "R" }, Inventory: { code: "R" }, Admin: { code: "R/W" } },
  },
  {
    role: "Executive Management",
    perms: { Finance: { code: "R" }, CRM: { code: "R" }, Projects: { code: "R" }, Inventory: { code: "R" }, Admin: { code: "R", note: "Reports" } },
  },
  {
    role: "Finance Manager",
    perms: { Finance: { code: "R/W/A" }, CRM: { code: "R" }, Projects: { code: "R" }, Inventory: { code: "R/A", note: "procurement" }, Admin: null },
  },
  {
    role: "Sales Executive",
    perms: { Finance: null, CRM: { code: "R/W" }, Projects: { code: "R" }, Inventory: null, Admin: null },
  },
  {
    role: "Project Manager",
    perms: { Finance: { code: "R", note: "project costs" }, CRM: { code: "R" }, Projects: { code: "R/W/A" }, Inventory: { code: "R" }, Admin: null },
  },
  {
    role: "Inventory Officer",
    perms: { Finance: null, CRM: null, Projects: { code: "R" }, Inventory: { code: "R/W" }, Admin: null },
  },
  {
    role: "Employee",
    perms: {
      Finance: { code: "W", note: "own expenses" },
      CRM: null,
      Projects: { code: "R/W", note: "own tasks, timesheets" },
      Inventory: { code: "W", note: "requests" },
      Admin: null,
    },
  },
];

/* ------------------------------------------------------------------ */
/* R5 Audit Log                                                        */
/* ------------------------------------------------------------------ */

export type AuditRecordKind = "expense" | "invoice" | "project" | "deal" | "user" | "security" | "po" | "timesheet" | "report";

export type AuditEntry = {
  id: string;
  time: string;
  day: string;
  /** Days before "today" in the mock timeline, used by the date filter. */
  daysAgo: number;
  actor: string;
  system?: boolean;
  action: string;
  module: ModuleName;
  record: { label: string; kind: AuditRecordKind; href: string };
  ip: string;
  changes: { field: string; old: string; new: string }[];
  agent: string;
};

export const auditEntries: AuditEntry[] = [
  {
    id: "AUD-48213",
    time: "10:42",
    day: "Today",
    daysAgo: 0,
    actor: "Imalka Methmina",
    action: "Approved expense EXP-2291 (LKR 1,840,000)",
    module: "Finance",
    record: { label: "EXP-2291", kind: "expense", href: "/finance/expenses" },
    ip: "10.0.4.21",
    changes: [
      { field: "status", old: "Submitted", new: "Approved" },
      { field: "approved_by", old: "-", new: "Imalka Methmina" },
      { field: "budget_remaining (PRJ-031)", old: "LKR 4,260,000", new: "LKR 2,420,000" },
    ],
    agent: "Chrome 130 on Windows",
  },
  {
    id: "AUD-48207",
    time: "09:16",
    day: "Today",
    daysAgo: 0,
    actor: "System workflow",
    system: true,
    action: "Drafted invoice INV-2026-0418 from milestone M2",
    module: "Finance",
    record: { label: "INV-0418", kind: "invoice", href: "/finance/invoices/inv-2026-0418" },
    ip: "internal",
    changes: [
      { field: "invoice", old: "-", new: "INV-2026-0418 (Draft)" },
      { field: "amount", old: "-", new: "LKR 3,540,000" },
      { field: "milestone M2 status", old: "Completed", new: "Billed" },
    ],
    agent: "Workflow: Milestone completed -> Generate milestone invoice",
  },
  {
    id: "AUD-48206",
    time: "09:15",
    day: "Today",
    daysAgo: 0,
    actor: "System workflow",
    system: true,
    action: "Created project PRJ-031 from won deal DL-118",
    module: "Projects",
    record: { label: "PRJ-031", kind: "project", href: "/projects/prj-031" },
    ip: "internal",
    changes: [
      { field: "project", old: "-", new: "PRJ-031 ERP Rollout - Phase 2" },
      { field: "manager", old: "-", new: "Kasun Perera" },
      { field: "budget", old: "-", new: "LKR 12,800,000" },
    ],
    agent: "Workflow: Deal marked as Won -> Create project",
  },
  {
    id: "AUD-48205",
    time: "09:14",
    day: "Today",
    daysAgo: 0,
    actor: "Nimali Fernando",
    action: "Marked deal DL-118 as Won (LKR 12.8M)",
    module: "CRM",
    record: { label: "DL-118", kind: "deal", href: "/crm/deals/dl-118" },
    ip: "10.0.4.44",
    changes: [
      { field: "stage", old: "Negotiation", new: "Won" },
      { field: "probability", old: "75%", new: "100%" },
    ],
    agent: "Safari 18 on macOS",
  },
  {
    id: "AUD-48199",
    time: "08:50",
    day: "Today",
    daysAgo: 0,
    actor: "Ishara Dissanayake",
    action: "Changed role of Chamod Rajapaksha to Employee",
    module: "Admin",
    record: { label: "User", kind: "user", href: "/admin/users" },
    ip: "10.0.4.37",
    changes: [
      { field: "role", old: "Inventory Officer", new: "Employee" },
      { field: "module_access", old: "Inventory, Projects", new: "Projects" },
    ],
    agent: "Edge 130 on Windows",
  },
  {
    id: "AUD-48194",
    time: "08:12",
    day: "Today",
    daysAgo: 0,
    actor: "ruwan.j@liveroom.lk",
    action: "5 failed sign-in attempts - account locked",
    module: "Admin",
    record: { label: "Security", kind: "security", href: "/admin/users" },
    ip: "112.134.8.90",
    changes: [
      { field: "failed_attempts", old: "4", new: "5" },
      { field: "status", old: "Active", new: "Locked" },
    ],
    agent: "Chrome 129 on Android",
  },
  {
    id: "AUD-48102",
    time: "16:30",
    day: "Yesterday",
    daysAgo: 1,
    actor: "Tharindu Silva",
    action: "Issued purchase order PO-0442 to Dell Lanka",
    module: "Inventory",
    record: { label: "PO-0442", kind: "po", href: "/inventory/procurement" },
    ip: "10.0.4.52",
    changes: [
      { field: "status", old: "Approved", new: "Ordered" },
      { field: "vendor", old: "-", new: "Dell Lanka" },
      { field: "total", old: "-", new: "LKR 2,960,000" },
    ],
    agent: "Firefox 131 on Ubuntu",
  },
  {
    id: "AUD-48088",
    time: "14:05",
    day: "Yesterday",
    daysAgo: 1,
    actor: "Kasun Perera",
    action: "Approved 96 h of timesheets for week 42",
    module: "Projects",
    record: { label: "Week 42", kind: "timesheet", href: "/projects/timesheets" },
    ip: "10.0.4.18",
    changes: [
      { field: "status", old: "Submitted", new: "Approved" },
      { field: "labour_cost_posted", old: "LKR 0", new: "LKR 528,000" },
    ],
    agent: "Chrome 130 on Windows",
  },
  {
    id: "AUD-48061",
    time: "11:20",
    day: "Yesterday",
    daysAgo: 1,
    actor: "Nimali Fernando",
    action: "Moved deal Kandy Textiles to Negotiation",
    module: "CRM",
    record: { label: "DL-109", kind: "deal", href: "/crm/pipeline" },
    ip: "10.0.4.44",
    changes: [
      { field: "stage", old: "Proposal", new: "Negotiation" },
      { field: "probability", old: "50%", new: "75%" },
    ],
    agent: "Safari 18 on macOS",
  },
  {
    id: "AUD-46710",
    time: "06:00",
    day: "01 Oct",
    daysAgo: 18,
    actor: "System workflow",
    system: true,
    action: "Generated AI monthly report for September 2026",
    module: "Admin",
    record: { label: "Report", kind: "report", href: "/admin/ai-report" },
    ip: "internal",
    changes: [
      { field: "report", old: "-", new: "September 2026 (PDF, 14 pages)" },
      { field: "recipients", old: "-", new: "6 executives" },
      { field: "rule_based_fallback", old: "-", new: "Not used" },
    ],
    agent: "Vercel Cron: monthly-report",
  },
  {
    id: "AUD-46655",
    time: "17:45",
    day: "30 Sep",
    daysAgo: 19,
    actor: "Imalka Methmina",
    action: "Exported Profit & Loss (Q3 2026) to Excel",
    module: "Finance",
    record: { label: "Report", kind: "report", href: "/admin/reports" },
    ip: "10.0.4.21",
    changes: [
      { field: "format", old: "-", new: "Excel" },
      { field: "period", old: "-", new: "01 Jul - 30 Sep 2026" },
    ],
    agent: "Chrome 129 on Windows",
  },
];

export const auditModules: ModuleName[] = ["Finance", "CRM", "Projects", "Inventory", "Admin"];
export const auditDateRanges = [
  { label: "Today", maxDays: 0 },
  { label: "Last 7 days", maxDays: 7 },
  { label: "Last 30 days", maxDays: 30 },
  { label: "All time", maxDays: Infinity },
];

/* ------------------------------------------------------------------ */
/* R6 Settings                                                         */
/* ------------------------------------------------------------------ */

export type SettingsState = {
  companyName: string;
  registration: string;
  vatNumber: string;
  currency: string;
  fiscalYear: string;
  timeZone: string;
  modules: Record<"finance" | "crm" | "projects" | "inventory" | "admin", boolean>;
  security: { twoFactor: boolean; sso: boolean; lockout: boolean; ipAllowList: boolean; sessionTimeout: string };
  taxes: { vat: string; sscl: string; wht: string; pricesIncludeTax: boolean };
  numbering: { invoice: string; expense: string; po: string; project: string; deal: string };
  notifications: Record<"overdue" | "licenses" | "budget" | "lowStock" | "approvals" | "aiReport" | "digest", boolean>;
  backups: { daily: boolean; backupRetention: string; auditRetention: string };
};

export const initialSettings: SettingsState = {
  companyName: "Liveroom Technologies (Pvt) Ltd",
  registration: "PV 00245781",
  vatNumber: "114-567-890-7000",
  currency: "LKR - Sri Lankan Rupee",
  fiscalYear: "January - December",
  timeZone: "(GMT+05:30) Asia/Colombo",
  modules: { finance: true, crm: true, projects: true, inventory: true, admin: true },
  security: { twoFactor: true, sso: true, lockout: true, ipAllowList: false, sessionTimeout: "30 minutes" },
  taxes: { vat: "18", sscl: "2.5", wht: "5", pricesIncludeTax: false },
  numbering: { invoice: "INV-2026-####", expense: "EXP-####", po: "PO-####", project: "PRJ-###", deal: "DL-###" },
  notifications: { overdue: true, licenses: true, budget: true, lowStock: true, approvals: true, aiReport: true, digest: false },
  backups: { daily: true, backupRetention: "30 days", auditRetention: "7 years" },
};

/** Last issued sequence number per document type, used to preview the next number. */
export const lastSequence: Record<keyof SettingsState["numbering"], number> = {
  invoice: 419,
  expense: 2291,
  po: 442,
  project: 31,
  deal: 118,
};
