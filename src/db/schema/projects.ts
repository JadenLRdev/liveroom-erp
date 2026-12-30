import { type AnyPgColumn, date, index, integer, jsonb, numeric, pgEnum, pgTable, primaryKey, serial, text, timestamp, unique } from 'drizzle-orm/pg-core';
import { adminUsers } from './admin';
import { crmClients, crmContracts, crmDeals } from './crm';
import { financeInvoices } from './finance';

export const projectsMilestoneStatusEnum = pgEnum('projects_milestone_status', ['Upcoming', 'In progress', 'Completed', 'Billed']);

export const projectsHealthEnum = pgEnum('projects_health', ['On track', 'At risk', 'Critical']);

export const projectsProjectStatusEnum = pgEnum('projects_project_status', ['Active', 'On hold', 'Completed']);

export const projectsTaskPriorityEnum = pgEnum('projects_task_priority', ['High', 'Medium', 'Low']);

export const projectsTaskStatusEnum = pgEnum('projects_task_status', ['To Do', 'In Progress', 'In Review', 'Done']);

export const projectsTimesheetStatusEnum = pgEnum('projects_timesheet_status', ['Draft', 'Submitted', 'Approved', 'Rejected']);

export const projectsEmployees = pgTable('projects_employees', {
  id: text('id').primaryKey(),
  userId: text('user_id').references((): AnyPgColumn => adminUsers.id),
  name: text('name').notNull(),
  title: text('title').notNull(),
  department: text('department').notNull(),
  costRate: numeric('cost_rate', { precision: 14, scale: 2 }).notNull(),
  weeklyCapacity: integer('weekly_capacity').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const projectsEmployeeSkills = pgTable('projects_employee_skills', {
  employeeId: text('employee_id').notNull().references((): AnyPgColumn => projectsEmployees.id),
  skill: text('skill').notNull(),
}, (t) => [
    primaryKey({ columns: [t.employeeId, t.skill] }),
]);

export const projectsProjects = pgTable('projects_projects', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  name: text('name').notNull(),
  clientId: text('client_id').notNull().references((): AnyPgColumn => crmClients.id),
  contractId: text('contract_id').references((): AnyPgColumn => crmContracts.id),
  managerId: text('manager_id').references((): AnyPgColumn => projectsEmployees.id),
  startDate: date('start_date').notNull(),
  endDate: date('end_date').notNull(),
  budget: numeric('budget', { precision: 14, scale: 2 }).notNull(),
  actualCost: numeric('actual_cost', { precision: 14, scale: 2 }).notNull(),
  billingType: text('billing_type').notNull(),
  status: projectsProjectStatusEnum('status').notNull(),
  health: projectsHealthEnum('health').notNull(),
  dealId: text('deal_id').references((): AnyPgColumn => crmDeals.id), // proposed FK
  billingRate: numeric('billing_rate', { precision: 14, scale: 2 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const projectsMilestones = pgTable('projects_milestones', {
  id: text('id').primaryKey(),
  projectId: text('project_id').notNull().references((): AnyPgColumn => projectsProjects.id),
  name: text('name').notNull(),
  dueDate: date('due_date').notNull(),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull(),
  status: projectsMilestoneStatusEnum('status').notNull(),
  completedAt: timestamp('completed_at', { withTimezone: true }),
  invoiceId: text('invoice_id').references((): AnyPgColumn => financeInvoices.id), // proposed FK
  position: integer('position').notNull(),
  autoBill: integer('auto_bill').notNull(),
});

export const projectsTasks = pgTable('projects_tasks', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  projectId: text('project_id').notNull().references((): AnyPgColumn => projectsProjects.id),
  milestoneId: text('milestone_id').references((): AnyPgColumn => projectsMilestones.id),
  title: text('title').notNull(),
  description: text('description').notNull(),
  category: text('category').notNull(),
  priority: projectsTaskPriorityEnum('priority').notNull(),
  status: projectsTaskStatusEnum('status').notNull(),
  assigneeId: text('assignee_id').references((): AnyPgColumn => projectsEmployees.id),
  dueDate: date('due_date'),
  estimateHours: numeric('estimate_hours', { precision: 14, scale: 2 }).notNull(),
  loggedHours: numeric('logged_hours', { precision: 14, scale: 2 }).notNull(),
  checklist: jsonb('checklist').notNull(),
  position: integer('position').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const projectsResourceAllocations = pgTable('projects_resource_allocations', {
  id: serial('id').primaryKey(),
  projectId: text('project_id').notNull().references((): AnyPgColumn => projectsProjects.id),
  employeeId: text('employee_id').notNull().references((): AnyPgColumn => projectsEmployees.id),
  role: text('role').notNull(),
  allocationPct: integer('allocation_pct').notNull(),
  startDate: date('start_date').notNull(),
  endDate: date('end_date').notNull(),
});

export const projectsResourceRequests = pgTable('projects_resource_requests', {
  id: serial('id').primaryKey(),
  projectId: text('project_id').references((): AnyPgColumn => projectsProjects.id),
  title: text('title').notNull(),
  priority: text('priority').notNull(),
  note: text('note').notNull(),
  status: text('status').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const projectsTimesheets = pgTable('projects_timesheets', {
  id: text('id').primaryKey(),
  employeeId: text('employee_id').notNull().references((): AnyPgColumn => projectsEmployees.id),
  weekStart: date('week_start').notNull(),
  status: projectsTimesheetStatusEnum('status').notNull(),
  submittedAt: timestamp('submitted_at', { withTimezone: true }),
  approvedBy: text('approved_by').references((): AnyPgColumn => adminUsers.id),
  approvedAt: timestamp('approved_at', { withTimezone: true }),
  comment: text('comment'),
  labourCost: numeric('labour_cost', { precision: 14, scale: 2 }).notNull(),
  sentToFinance: integer('sent_to_finance').notNull(),
}, (t) => [
    unique('projects_timesheets_employee_id_week_start_unique').on(t.employeeId, t.weekStart),
]);

export const projectsTimesheetEntries = pgTable('projects_timesheet_entries', {
  timesheetId: text('timesheet_id').notNull().references((): AnyPgColumn => projectsTimesheets.id),
  workDate: date('work_date').notNull(),
  projectId: text('project_id').notNull().references((): AnyPgColumn => projectsProjects.id),
  taskId: text('task_id').references((): AnyPgColumn => projectsTasks.id),
  hours: numeric('hours', { precision: 14, scale: 2 }).notNull(),
  id: serial('id').primaryKey(), // proposed
}, (t) => [
    index('projects_timesheet_entries_sheet_date_project_idx').on(t.timesheetId, t.workDate, t.projectId),
]);