import { date, index, integer, jsonb, pgEnum, pgTable, primaryKey, serial, text, unique } from "drizzle-orm/pg-core";
import { createdAt, money, ts, updatedAt } from "./_shared";
import { users } from "./admin";
import { clients, contracts } from "./crm";

export const projectStatus = pgEnum("projects_project_status", ["Active", "On hold", "Completed"]);
export const projectHealth = pgEnum("projects_health", ["On track", "At risk", "Critical"]);
export const milestoneStatus = pgEnum("projects_milestone_status", ["Upcoming", "In progress", "Completed", "Billed"]);
export const taskStatus = pgEnum("projects_task_status", ["To Do", "In Progress", "In Review", "Done"]);
export const taskPriority = pgEnum("projects_task_priority", ["High", "Medium", "Low"]);
export const timesheetStatus = pgEnum("projects_timesheet_status", ["Draft", "Submitted", "Approved", "Rejected"]);

export const employees = pgTable("projects_employees", {
  id: text("id").primaryKey(), // e.g. "emp-kasun-perera"
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  name: text("name").notNull(),
  title: text("title").notNull().default(""),
  department: text("department").notNull().default(""),
  costRate: money("cost_rate").notNull().default(0), // LKR per hour, used for labour costing
  weeklyCapacity: integer("weekly_capacity").notNull().default(40),
  createdAt: createdAt(),
});

export const employeeSkills = pgTable(
  "projects_employee_skills",
  {
    employeeId: text("employee_id")
      .notNull()
      .references(() => employees.id, { onDelete: "cascade" }),
    skill: text("skill").notNull(),
  },
  (t) => [primaryKey({ columns: [t.employeeId, t.skill] })],
);

export const projects = pgTable("projects_projects", {
  id: text("id").primaryKey(), // e.g. "prj-031"
  code: text("code").notNull().unique(), // "PRJ-031"
  name: text("name").notNull(),
  clientId: text("client_id")
    .notNull()
    .references(() => clients.id),
  contractId: text("contract_id").references(() => contracts.id, { onDelete: "set null" }),
  managerId: text("manager_id").references(() => employees.id, { onDelete: "set null" }),
  startDate: date("start_date", { mode: "string" }).notNull(),
  endDate: date("end_date", { mode: "string" }).notNull(),
  budget: money("budget").notNull().default(0),
  actualCost: money("actual_cost").notNull().default(0), // labour + expenses posted by Finance
  billingType: text("billing_type").notNull().default("Milestone"),
  status: projectStatus("status").notNull().default("Active"),
  health: projectHealth("health").notNull().default("On track"),
  dealId: text("deal_id"), // CRM deal the project came from, e.g. "dl-118" (no FK, set from the contract)
  billingRate: money("billing_rate").notNull().default(0), // LKR per billable hour, used for the billing hand-off
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const milestones = pgTable("projects_milestones", {
  id: text("id").primaryKey(), // e.g. "ms-031-2"
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  dueDate: date("due_date", { mode: "string" }).notNull(),
  amount: money("amount").notNull().default(0), // billing amount
  status: milestoneStatus("status").notNull().default("Upcoming"),
  completedAt: ts("completed_at"),
  invoiceId: text("invoice_id"), // set by Finance when billed (no FK to avoid a module cycle)
  position: integer("position").notNull().default(0),
  autoBill: integer("auto_bill").notNull().default(1), // 1 = invoice automatically when completed (FR-PRJ-10)
}, (t) => [index("projects_milestones_project_idx").on(t.projectId, t.dueDate)]);

export const tasks = pgTable("projects_tasks", {
  id: text("id").primaryKey(), // e.g. "tsk-214"
  code: text("code").notNull().unique(), // "TSK-214"
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  milestoneId: text("milestone_id").references(() => milestones.id, { onDelete: "set null" }),
  title: text("title").notNull(),
  description: text("description").notNull().default(""),
  category: text("category").notNull().default("Backend"),
  priority: taskPriority("priority").notNull().default("Medium"),
  status: taskStatus("status").notNull().default("To Do"),
  assigneeId: text("assignee_id").references(() => employees.id, { onDelete: "set null" }),
  dueDate: date("due_date", { mode: "string" }),
  estimateHours: money("estimate_hours").notNull().default(0),
  loggedHours: money("logged_hours").notNull().default(0),
  checklist: jsonb("checklist").$type<{ text: string; done: boolean }[]>().notNull().default([]),
  position: integer("position").notNull().default(0),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  index("projects_tasks_project_idx").on(t.projectId, t.status),
  index("projects_tasks_assignee_idx").on(t.assigneeId),
]);

export const resourceAllocations = pgTable("projects_resource_allocations", {
  id: serial("id").primaryKey(),
  projectId: text("project_id")
    .notNull()
    .references(() => projects.id, { onDelete: "cascade" }),
  employeeId: text("employee_id")
    .notNull()
    .references(() => employees.id, { onDelete: "cascade" }),
  role: text("role").notNull().default(""),
  allocationPct: integer("allocation_pct").notNull(),
  startDate: date("start_date", { mode: "string" }).notNull(),
  endDate: date("end_date", { mode: "string" }).notNull(),
});

export const timesheets = pgTable(
  "projects_timesheets",
  {
    id: text("id").primaryKey(), // e.g. "ts-emp-kasun-perera-2026-w42"
    employeeId: text("employee_id")
      .notNull()
      .references(() => employees.id, { onDelete: "cascade" }),
    weekStart: date("week_start", { mode: "string" }).notNull(),
    status: timesheetStatus("status").notNull().default("Draft"),
    submittedAt: ts("submitted_at"),
    approvedBy: text("approved_by").references(() => users.id, { onDelete: "set null" }),
    approvedAt: ts("approved_at"),
    comment: text("comment"),
    labourCost: money("labour_cost").notNull().default(0), // filled on approval
    sentToFinance: integer("sent_to_finance").notNull().default(0),
  },
  (t) => [unique("projects_timesheets_employee_week").on(t.employeeId, t.weekStart)],
);

/** Open staffing requests shown next to the allocation heatmap. */
export const resourceRequests = pgTable("projects_resource_requests", {
  id: serial("id").primaryKey(),
  projectId: text("project_id").references(() => projects.id, { onDelete: "cascade" }),
  title: text("title").notNull(),
  priority: text("priority").notNull().default("Planned"), // Urgent | Planned
  note: text("note").notNull().default(""),
  status: text("status").notNull().default("Open"), // Open | Filled | Cancelled
  createdAt: createdAt(),
});

/** Weak entity: one row per timesheet, day and project. */
export const timesheetEntries = pgTable(
  "projects_timesheet_entries",
  {
    timesheetId: text("timesheet_id")
      .notNull()
      .references(() => timesheets.id, { onDelete: "cascade" }),
    workDate: date("work_date", { mode: "string" }).notNull(),
    projectId: text("project_id")
      .notNull()
      .references(() => projects.id, { onDelete: "cascade" }),
    taskId: text("task_id").references(() => tasks.id, { onDelete: "set null" }),
    hours: money("hours").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.timesheetId, t.workDate, t.projectId] })],
);
