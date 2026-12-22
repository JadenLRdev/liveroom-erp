export type Health = "On track" | "At risk" | "Delayed";
export type ProjectStatus = "Active" | "Completed";
export type TaskStatus = "To Do" | "In Progress" | "In Review" | "Done";
export type Priority = "High" | "Medium" | "Low";
export type TaskCategory = "Data" | "Backend" | "Frontend" | "Finance" | "Security" | "Design";
export type TimesheetStatus = "Approved" | "Submitted" | "Draft";

export const taskStatuses: TaskStatus[] = ["To Do", "In Progress", "In Review", "Done"];
export const priorities: Priority[] = ["High", "Medium", "Low"];
export const taskCategories: TaskCategory[] = ["Backend", "Frontend", "Data", "Finance", "Security", "Design"];

/**
 * Project health algorithm (report 6.9.2). The report's top tier "Critical" is labelled
 * "Delayed" across the UI to match the dashboard and Figma.
 */
export function computeHealth({
  plannedProgress,
  actualProgress,
  costRatio,
  milestoneOverdue = false,
}: {
  plannedProgress: number;
  actualProgress: number;
  costRatio: number;
  milestoneOverdue?: boolean;
}): Health {
  const behind = plannedProgress - actualProgress;
  if (behind > 20 || costRatio > 1) return "Delayed";
  if (behind > 10 || costRatio > 0.85 || milestoneOverdue) return "At risk";
  return "On track";
}

type ProjectSeed = {
  code: string;
  name: string;
  client: string;
  pm: string;
  status: ProjectStatus;
  progress: number;
  plannedProgress: number;
  budget: number;
  budgetUsedPct: number;
  start: string;
  end: string;
  due: string;
  deal: string;
  contract: string;
  hoursLogged: number;
  hoursThisWeek: number;
  openTasks: number;
  overdueTasks: number;
  dueThisWeek: number;
  milestoneOverdue?: boolean;
};

export type Project = ProjectSeed & { id: string; health: Health };

const seeds: ProjectSeed[] = [
  {
    code: "PRJ-031",
    name: "ERP Rollout - Phase 2",
    client: "Lanka Logistics",
    pm: "Kasun Perera",
    status: "Active",
    progress: 72,
    plannedProgress: 70,
    budget: 14_400_000,
    budgetUsedPct: 68,
    start: "01 Jul",
    end: "15 Dec 2026",
    due: "15 Dec",
    deal: "DL-118",
    contract: "CT-2026-031",
    hoursLogged: 1284,
    hoursThisWeek: 96,
    openTasks: 18,
    overdueTasks: 3,
    dueThisWeek: 6,
  },
  {
    code: "PRJ-030",
    name: "Mobile Banking App",
    client: "Serendib Bank",
    pm: "Ishara Dissanayake",
    status: "Active",
    progress: 45,
    plannedProgress: 58,
    budget: 18_500_000,
    budgetUsedPct: 81,
    start: "01 Jun 2026",
    end: "30 Jan 2027",
    due: "30 Jan",
    deal: "DL-104",
    contract: "CT-2026-024",
    hoursLogged: 1612,
    hoursThisWeek: 88,
    openTasks: 26,
    overdueTasks: 5,
    dueThisWeek: 7,
  },
  {
    code: "PRJ-029",
    name: "Cloud Ops Retainer",
    client: "Kandy Textiles",
    pm: "Tharindu Silva",
    status: "Active",
    progress: 88,
    plannedProgress: 85,
    budget: 6_000_000,
    budgetUsedPct: 74,
    start: "01 Jan",
    end: "31 Dec 2026",
    due: "31 Dec",
    deal: "DL-109",
    contract: "CT-2026-019",
    hoursLogged: 940,
    hoursThisWeek: 32,
    openTasks: 6,
    overdueTasks: 0,
    dueThisWeek: 2,
  },
  {
    code: "PRJ-027",
    name: "HR Portal Revamp",
    client: "Ceylon Telecom",
    pm: "Chamod Rajapaksha",
    status: "Active",
    progress: 30,
    plannedProgress: 55,
    budget: 8_200_000,
    budgetUsedPct: 52,
    start: "15 May",
    end: "20 Nov 2026",
    due: "20 Nov",
    deal: "DL-097",
    contract: "CT-2026-015",
    hoursLogged: 702,
    hoursThisWeek: 49,
    openTasks: 21,
    overdueTasks: 6,
    dueThisWeek: 4,
  },
  {
    code: "PRJ-026",
    name: "POS Integration",
    client: "Colombo Retail Co.",
    pm: "Kasun Perera",
    status: "Active",
    progress: 64,
    plannedProgress: 62,
    budget: 5_400_000,
    budgetUsedPct: 58,
    start: "01 Jun",
    end: "10 Dec 2026",
    due: "10 Dec",
    deal: "DL-095",
    contract: "CT-2026-012",
    hoursLogged: 588,
    hoursThisWeek: 40,
    openTasks: 9,
    overdueTasks: 1,
    dueThisWeek: 3,
  },
  {
    code: "PRJ-024",
    name: "IoT Fleet Tracking",
    client: "Galle Port Services",
    pm: "Nimali Fernando",
    status: "Active",
    progress: 55,
    plannedProgress: 67,
    budget: 11_800_000,
    budgetUsedPct: 61,
    start: "01 Jul 2026",
    end: "05 Jan 2027",
    due: "05 Jan",
    deal: "DL-090",
    contract: "CT-2026-009",
    hoursLogged: 1020,
    hoursThisWeek: 64,
    openTasks: 15,
    overdueTasks: 2,
    dueThisWeek: 5,
  },
  {
    code: "PRJ-028",
    name: "Data Warehouse Setup",
    client: "Serendib Bank",
    pm: "Kasun Perera",
    status: "Completed",
    progress: 100,
    plannedProgress: 100,
    budget: 7_600_000,
    budgetUsedPct: 96,
    start: "01 Mar",
    end: "30 Sep 2026",
    due: "30 Sep",
    deal: "DL-101",
    contract: "CT-2026-006",
    hoursLogged: 1150,
    hoursThisWeek: 0,
    openTasks: 0,
    overdueTasks: 0,
    dueThisWeek: 0,
  },
  {
    code: "PRJ-025",
    name: "Asset Tracking Portal",
    client: "Kandy Textiles",
    pm: "Ishara Dissanayake",
    status: "Completed",
    progress: 100,
    plannedProgress: 100,
    budget: 3_900_000,
    budgetUsedPct: 88,
    start: "01 Feb",
    end: "31 Jul 2026",
    due: "31 Jul",
    deal: "DL-092",
    contract: "CT-2026-004",
    hoursLogged: 610,
    hoursThisWeek: 0,
    openTasks: 0,
    overdueTasks: 0,
    dueThisWeek: 0,
  },
  {
    code: "PRJ-023",
    name: "Payroll Integration",
    client: "Lanka Logistics",
    pm: "Tharindu Silva",
    status: "Completed",
    progress: 100,
    plannedProgress: 100,
    budget: 4_200_000,
    budgetUsedPct: 92,
    start: "15 Jan",
    end: "15 Aug 2026",
    due: "15 Aug",
    deal: "DL-088",
    contract: "CT-2026-002",
    hoursLogged: 734,
    hoursThisWeek: 0,
    openTasks: 0,
    overdueTasks: 0,
    dueThisWeek: 0,
  },
];

export const projects: Project[] = seeds.map((p) => ({
  ...p,
  id: p.code.toLowerCase(),
  health: computeHealth({
    plannedProgress: p.plannedProgress,
    actualProgress: p.progress,
    costRatio: p.budgetUsedPct / 100,
    milestoneOverdue: p.milestoneOverdue,
  }),
}));

export function getProject(id: string): Project {
  return projects.find((p) => p.id === id.toLowerCase()) ?? projects[0]!;
}

// ---------------------------------------------------------------------------
// Projects overview (P1)
// ---------------------------------------------------------------------------

export const portfolioHealth = [
  { name: "On track", value: 23, color: "#00479a" },
  { name: "At risk", value: 2, color: "#f68e3f" },
  { name: "Delayed", value: 2, color: "#c0392b" },
];

export const upcomingMilestones = [
  { day: "31", month: "Oct", title: "Projects & Inventory UAT", project: "PRJ-031", billing: "Bills LKR 2.4M" },
  { day: "24", month: "Oct", title: "Sprint 6 demo", project: "PRJ-030", billing: "No billing" },
  { day: "20", month: "Nov", title: "HR Portal go-live", project: "PRJ-027", billing: "Bills LKR 1.1M" },
];

export const newProjectDefaults = {
  contract: "CT-2026-027",
  contractLabel: "CT-2026-027 | Colombo Retail Co. - POS Integration",
  contracts: [
    "CT-2026-027 | Colombo Retail Co. - POS Integration",
    "CT-2026-031 | Lanka Logistics - ERP Rollout",
    "CT-2026-024 | Serendib Bank - Mobile Banking",
  ],
  name: "POS Integration - Phase 2",
  code: "PRJ-032",
  client: "Colombo Retail Co.",
  clients: ["Colombo Retail Co.", "Lanka Logistics", "Serendib Bank", "Kandy Textiles", "Ceylon Telecom", "Galle Port Services"],
  pm: "Kasun Perera",
  start: "20 Oct 2026",
  end: "19 Oct 2027",
  budget: "3,600,000.00",
  billingType: "Milestone billing",
  billingTypes: ["Milestone billing", "Time & materials", "Fixed monthly retainer"],
  team: [
    { name: "Kasun Perera", short: "Kasun Perera", allocation: 50 },
    { name: "Tharindu Silva", short: "Tharindu Silva", allocation: 100 },
    { name: "Chamod Rajapaksha", short: "Chamod R.", allocation: 60 },
  ],
};

// ---------------------------------------------------------------------------
// People
// ---------------------------------------------------------------------------

export const teamPeople = [
  "Kasun Perera",
  "Imalka Methmina",
  "Tharindu Silva",
  "Chamod Rajapaksha",
  "Ishara Dissanayake",
  "Nimali Fernando",
];

export const projectManagers = ["Kasun Perera", "Ishara Dissanayake", "Tharindu Silva", "Chamod Rajapaksha", "Nimali Fernando"];

// ---------------------------------------------------------------------------
// Project workspace (P2 / P7)
// ---------------------------------------------------------------------------

export type ChecklistItem = { text: string; done: boolean };
export type ActivityItem = { who: string; when: string; text: string };

export type Task = {
  id: string;
  title: string;
  category: TaskCategory;
  priority: Priority;
  status: TaskStatus;
  assignee: string;
  due: string;
  overdueDays?: number;
  milestone: string;
  estimate: number;
  logged: number;
  description: string;
  checklist: ChecklistItem[];
  activity: ActivityItem[];
};

export const taskMilestones = [
  "Requirements & design",
  "Finance & CRM modules",
  "Projects & Inventory UAT",
  "Integrations",
  "Data migration",
  "Go-live & handover",
];

type TaskSeed = Omit<Task, "description" | "checklist" | "activity" | "estimate" | "logged" | "milestone"> &
  Partial<Pick<Task, "description" | "checklist" | "activity" | "estimate" | "logged" | "milestone">>;

const taskSeeds: TaskSeed[] = [
  { id: "TSK-208", title: "Chart of accounts import", category: "Data", priority: "High", status: "To Do", assignee: "Tharindu Silva", due: "17 Oct", overdueDays: 2, milestone: "Data migration", estimate: 12 },
  { id: "TSK-211", title: "Migrate legacy GL balances", category: "Data", priority: "Medium", status: "To Do", assignee: "Tharindu Silva", due: "28 Oct", milestone: "Data migration", estimate: 10 },
  {
    id: "TSK-214",
    title: "Payment gateway webhooks",
    category: "Backend",
    priority: "High",
    status: "To Do",
    assignee: "Chamod Rajapaksha",
    due: "30 Oct",
    milestone: "Integrations",
    estimate: 16,
    logged: 6,
    description:
      "Handle success, failure and refund callbacks from the payment gateway and update the invoice status in Finance automatically. Log every callback to the audit trail.",
    checklist: [
      { text: "Verify webhook signature", done: true },
      { text: "Map gateway events to invoice status", done: true },
      { text: "Retry & idempotency handling", done: false },
      { text: "Unit and integration tests", done: false },
    ],
    activity: [
      { who: "Chamod Rajapaksha", when: "2 h ago", text: "Logged 2 h - signature verification merged in PR #142." },
      { who: "Kasun Perera", when: "Yesterday", text: "Raised priority to High - needed before UAT on 31 Oct." },
    ],
  },
  { id: "TSK-216", title: "Opening balance reconciliation", category: "Finance", priority: "Medium", status: "To Do", assignee: "Imalka Methmina", due: "05 Nov", milestone: "Data migration", estimate: 8 },
  { id: "TSK-219", title: "Role permissions seed data", category: "Data", priority: "Low", status: "To Do", assignee: "Tharindu Silva", due: "08 Nov", milestone: "Go-live & handover", estimate: 4 },

  { id: "TSK-198", title: "Invoice PDF and Excel export", category: "Finance", priority: "High", status: "In Progress", assignee: "Imalka Methmina", due: "21 Oct", milestone: "Projects & Inventory UAT", estimate: 14, logged: 9 },
  { id: "TSK-201", title: "CRM to Project sync API", category: "Backend", priority: "Medium", status: "In Progress", assignee: "Kasun Perera", due: "22 Oct", milestone: "Integrations", estimate: 12, logged: 7 },
  { id: "TSK-203", title: "Budget dashboard charts", category: "Frontend", priority: "Low", status: "In Progress", assignee: "Imalka Methmina", due: "25 Oct", milestone: "Projects & Inventory UAT", estimate: 10, logged: 4 },
  { id: "TSK-205", title: "Asset register import", category: "Data", priority: "Medium", status: "In Progress", assignee: "Tharindu Silva", due: "27 Oct", milestone: "Projects & Inventory UAT", estimate: 8, logged: 3 },
  { id: "TSK-206", title: "Timesheet approval screens", category: "Frontend", priority: "High", status: "In Progress", assignee: "Chamod Rajapaksha", due: "29 Oct", milestone: "Projects & Inventory UAT", estimate: 12, logged: 5 },
  { id: "TSK-207", title: "Audit trail logging", category: "Security", priority: "Medium", status: "In Progress", assignee: "Ishara Dissanayake", due: "31 Oct", milestone: "Projects & Inventory UAT", estimate: 10, logged: 2 },

  { id: "TSK-192", title: "Role-based access policies", category: "Security", priority: "Medium", status: "In Review", assignee: "Ishara Dissanayake", due: "19 Oct", milestone: "Projects & Inventory UAT", estimate: 10, logged: 10 },
  { id: "TSK-194", title: "Expense approval workflow", category: "Finance", priority: "High", status: "In Review", assignee: "Imalka Methmina", due: "20 Oct", milestone: "Projects & Inventory UAT", estimate: 12, logged: 11 },
  { id: "TSK-196", title: "Vendor master data mapping", category: "Data", priority: "Low", status: "In Review", assignee: "Tharindu Silva", due: "23 Oct", milestone: "Data migration", estimate: 6, logged: 6 },

  { id: "TSK-188", title: "Finance module wireframes", category: "Design", priority: "Low", status: "Done", assignee: "Imalka Methmina", due: "10 Oct", milestone: "Finance & CRM modules", estimate: 8, logged: 8 },
  { id: "TSK-186", title: "Drizzle schema - invoices", category: "Backend", priority: "Low", status: "Done", assignee: "Kasun Perera", due: "08 Oct", milestone: "Finance & CRM modules", estimate: 6, logged: 6 },
  { id: "TSK-184", title: "Deal-to-contract trigger", category: "Backend", priority: "High", status: "Done", assignee: "Tharindu Silva", due: "29 Sep", milestone: "Finance & CRM modules", estimate: 12, logged: 13 },
  { id: "TSK-181", title: "Client portal mockups", category: "Design", priority: "Low", status: "Done", assignee: "Chamod Rajapaksha", due: "24 Sep", milestone: "Finance & CRM modules", estimate: 6, logged: 5 },
  { id: "TSK-178", title: "Invoice numbering rules", category: "Finance", priority: "Low", status: "Done", assignee: "Imalka Methmina", due: "18 Sep", milestone: "Finance & CRM modules", estimate: 4, logged: 4 },
  { id: "TSK-175", title: "SSO and session hardening", category: "Security", priority: "High", status: "Done", assignee: "Ishara Dissanayake", due: "12 Sep", milestone: "Finance & CRM modules", estimate: 10, logged: 12 },
  { id: "TSK-172", title: "Pipeline board UI", category: "Frontend", priority: "Medium", status: "Done", assignee: "Chamod Rajapaksha", due: "05 Sep", milestone: "Finance & CRM modules", estimate: 14, logged: 14 },
  { id: "TSK-168", title: "Lead capture API", category: "Backend", priority: "Medium", status: "Done", assignee: "Tharindu Silva", due: "22 Aug", milestone: "Finance & CRM modules", estimate: 10, logged: 9 },
  { id: "TSK-164", title: "Chart of accounts design", category: "Finance", priority: "Medium", status: "Done", assignee: "Imalka Methmina", due: "12 Aug", milestone: "Requirements & design", estimate: 8, logged: 8 },
  { id: "TSK-160", title: "Requirements sign-off pack", category: "Design", priority: "Medium", status: "Done", assignee: "Kasun Perera", due: "25 Jul", milestone: "Requirements & design", estimate: 12, logged: 12 },
];

export const workspaceTasks: Task[] = taskSeeds.map((t) => ({
  description: `${t.title} for the ${t.milestone ?? "current"} milestone.`,
  checklist: [],
  activity: [],
  estimate: 8,
  logged: t.status === "Done" ? (t.estimate ?? 8) : 0,
  milestone: "Projects & Inventory UAT",
  ...t,
}));

/** Cards shown per column before "Show more", matching the Figma board. */
export const boardColumnLimits: Record<TaskStatus, number> = {
  "To Do": 3,
  "In Progress": 3,
  "In Review": 2,
  Done: 2,
};

export const workspaceMilestones = [
  { title: "Finance & CRM modules", meta: "30 Sep - Billed INV-0418", state: "done" as const },
  { title: "Projects & Inventory UAT", meta: "31 Oct - 80% complete", state: "progress" as const },
  { title: "Data migration", meta: "20 Nov - Upcoming", state: "upcoming" as const },
  { title: "Go-live & handover", meta: "15 Dec - Upcoming", state: "upcoming" as const },
];

export const workspaceTeam = [
  { name: "Kasun Perera", role: "PM", allocation: 100 },
  { name: "Imalka Methmina", role: "Finance Lead", allocation: 60 },
  { name: "Tharindu Silva", role: "Backend", allocation: 80 },
  { name: "Chamod Rajapaksha", role: "Frontend", allocation: 120 },
];

export const workspaceCounts = { tasks: 24, milestones: 4, resources: 6 };

// ---------------------------------------------------------------------------
// Timesheets (P3 / P8)
// ---------------------------------------------------------------------------

export const weekDays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"] as const;

export type WeeklyTimesheet = {
  name: string;
  project: string;
  hours: (number | null)[];
  status: TimesheetStatus;
};

export const weeklyTimesheets: WeeklyTimesheet[] = [
  { name: "Kasun Perera", project: "PRJ-031", hours: [8, 8, 7, 8, 8, null, null], status: "Approved" },
  { name: "Imalka Methmina", project: "PRJ-031", hours: [6, 7, 6, 5, 6, null, null], status: "Approved" },
  { name: "Tharindu Silva", project: "PRJ-031", hours: [8, 9, 8, 8, 7, 4, null], status: "Submitted" },
  { name: "Chamod Rajapaksha", project: "PRJ-027", hours: [9, 9, 10, 9, 9, 3, null], status: "Submitted" },
  { name: "Ishara Dissanayake", project: "PRJ-030", hours: [8, 8, 8, 8, 6, null, null], status: "Approved" },
  { name: "Nimali Fernando", project: "Pre-sales", hours: [4, 3, 5, 2, 4, null, null], status: "Draft" },
];

export const monthWeeks = ["Wk 40", "Wk 41", "Wk 42", "Wk 43", "Wk 44"];

export type MonthlyTimesheet = {
  name: string;
  project: string;
  weeks: { hours: number; pending?: boolean }[];
  status: TimesheetStatus;
};

export const monthlyTimesheets: MonthlyTimesheet[] = [
  { name: "Kasun Perera", project: "PRJ-031", weeks: [{ hours: 40 }, { hours: 42 }, { hours: 38 }, { hours: 40 }, { hours: 16 }], status: "Approved" },
  { name: "Imalka Methmina", project: "PRJ-031", weeks: [{ hours: 38 }, { hours: 40 }, { hours: 40 }, { hours: 36 }, { hours: 16 }], status: "Approved" },
  {
    name: "Tharindu Silva",
    project: "PRJ-031",
    weeks: [{ hours: 44 }, { hours: 42, pending: true }, { hours: 40 }, { hours: 41 }, { hours: 18 }],
    status: "Submitted",
  },
  {
    name: "Chamod Rajapaksha",
    project: "PRJ-027",
    weeks: [
      { hours: 32, pending: true },
      { hours: 36, pending: true },
      { hours: 38, pending: true },
      { hours: 40, pending: true },
      { hours: 14, pending: true },
    ],
    status: "Submitted",
  },
  { name: "Ishara Dissanayake", project: "PRJ-030", weeks: [{ hours: 40 }, { hours: 38 }, { hours: 36 }, { hours: 40 }, { hours: 16 }], status: "Approved" },
  { name: "Nimali Fernando", project: "Pre-sales", weeks: [{ hours: 36 }, { hours: 40 }, { hours: 42 }, { hours: 38 }, { hours: 15 }], status: "Draft" },
];

export const timesheetKpis = {
  week: {
    hours: { value: "212 h", delta: "+8%", note: "6 people", label: "Hours This Week" },
    billable: { value: "184 h", delta: "87%", note: "of logged hours" },
    pendingNote: "due Monday",
  },
  month: {
    hours: { value: "1,032 h", delta: "+5%", note: "6 people", label: "Hours This Month" },
    billable: { value: "898 h", delta: "87%", note: "of logged hours" },
    pendingNote: "due 31 Oct",
  },
  unbilled: { value: "LKR 2.76M", delta: "184 h", note: "ready to invoice" },
};

export const billingHandoff = [
  { project: "PRJ-031 ERP Rollout", calc: "96 h x 15,000", amount: 1_440_000 },
  { project: "PRJ-030 Mobile Banking", calc: "40 h x 14,000", amount: 560_000 },
  { project: "PRJ-027 HR Portal", calc: "48 h x 15,800", amount: 758_400 },
];

export const hoursByProject = [
  { project: "PRJ-031", hours: 104 },
  { project: "PRJ-027", hours: 49 },
  { project: "PRJ-030", hours: 38 },
  { project: "Pre-sales", hours: 21 },
];

export const MAX_HOURS_PER_DAY = 24;

// ---------------------------------------------------------------------------
// Milestones (P4)
// ---------------------------------------------------------------------------

export type GanttState = "Completed" | "In progress" | "Upcoming";

/** Timeline spans 01 Jul - 31 Dec 2026; offsets are day indexes from 01 Jul. */
export const timelineRange = { startLabel: "01 Jul 2026", days: 184 };
export const timelineMonths = ["Jul 2026", "Aug 2026", "Sep 2026", "Oct 2026", "Nov 2026", "Dec 2026"];
export const timelineMonthDays = [31, 31, 30, 31, 30, 31];
export const timelineToday = 108;

export const timelinePhases: {
  name: string;
  range: string;
  from: number;
  to: number;
  state: GanttState;
  progress?: number;
  label?: string;
}[] = [
  { name: "Requirements & design", range: "01 Jul - 31 Jul", from: 0, to: 31, state: "Completed", label: "M1 billed" },
  { name: "Finance & CRM modules", range: "01 Aug - 30 Sep", from: 31, to: 92, state: "Completed", label: "M2 billed" },
  { name: "Projects & Inventory modules", range: "15 Sep - 31 Oct", from: 76, to: 123, state: "In progress", progress: 80, label: "M3 - 80%" },
  { name: "Data migration", range: "20 Oct - 20 Nov", from: 111, to: 143, state: "Upcoming" },
  { name: "UAT, training & go-live", range: "15 Nov - 15 Dec", from: 137, to: 168, state: "Upcoming", label: "M4" },
];

export type MilestoneBilling = {
  name: string;
  due: string;
  amount: number;
  status: "Paid" | "Invoiced" | "In progress" | "Upcoming";
  invoice?: string;
  autoBill?: boolean;
};

export const milestoneBilling: MilestoneBilling[] = [
  { name: "M1 Requirements sign-off", due: "31 Jul", amount: 2_160_000, status: "Paid", invoice: "INV-2026-0402" },
  { name: "M2 Finance & CRM modules", due: "30 Sep", amount: 2_100_000, status: "Invoiced", invoice: "INV-2026-0418" },
  { name: "M3 Projects & Inventory UAT", due: "31 Oct", amount: 2_400_000, status: "In progress" },
  { name: "M4 Go-live & handover", due: "15 Dec", amount: 540_000, status: "Upcoming", autoBill: true },
];

// ---------------------------------------------------------------------------
// Resource allocation (P5)
// ---------------------------------------------------------------------------

export const allocationWeeks = ["W43", "W44", "W45", "W46", "W47", "W48", "W49", "W50"];

export type AllocationRow = { name: string; role: string; weeks: number[] };

export const allocationRows: AllocationRow[] = [
  { name: "Kasun Perera", role: "Project Manager", weeks: [100, 100, 100, 90, 90, 100, 80, 80] },
  { name: "Imalka Methmina", role: "Finance Lead", weeks: [60, 60, 70, 70, 60, 50, 50, 40] },
  { name: "Tharindu Silva", role: "Backend Engineer", weeks: [80, 90, 100, 110, 100, 90, 80, 80] },
  { name: "Chamod Rajapaksha", role: "Frontend Engineer", weeks: [120, 120, 110, 100, 90, 80, 80, 70] },
  { name: "Ishara Dissanayake", role: "Security Engineer", weeks: [40, 50, 60, 60, 80, 90, 100, 100] },
  { name: "Nimali Fernando", role: "Sales Lead", weeks: [30, 30, 40, 40, 30, 30, 20, 20] },
];

export const MAX_ALLOCATION = 100;

export const equipmentAssigned = [
  { name: "Kasun Perera", device: "Dell Latitude 7440", tag: "AV-LAP-0198" },
  { name: "Imalka Methmina", device: "MacBook Pro 14", tag: "AV-LAP-0231" },
  { name: "Tharindu Silva", device: "ThinkPad P1", tag: "AV-LAP-0207" },
  { name: "Chamod Rajapaksha", device: "MacBook Air 15", tag: "AV-LAP-0212" },
];

export const openRequests = [
  { title: "QA engineer for PRJ-030", status: "Urgent", tone: "danger" as const, meta: "From 01 Nov | 6 weeks" },
  { title: "DevOps support for PRJ-031", status: "Planned", tone: "info" as const, meta: "Data migration window" },
];

export const allocationProjects = ["PRJ-031 ERP Rollout - Phase 2", "PRJ-030 Mobile Banking App", "PRJ-029 Cloud Ops Retainer", "PRJ-027 HR Portal Revamp", "PRJ-026 POS Integration", "PRJ-024 IoT Fleet Tracking"];
