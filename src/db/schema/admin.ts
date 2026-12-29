import { index, integer, jsonb, pgEnum, pgTable, primaryKey, serial, text, uuid } from "drizzle-orm/pg-core";
import { createdAt, money, ts, updatedAt } from "./_shared";

export const userStatus = pgEnum("admin_user_status", ["Active", "Invited", "Locked", "Inactive"]);
export const notificationKind = pgEnum("admin_notification_kind", ["approval", "alert", "mention", "info"]);
export const reportStatus = pgEnum("admin_report_status", ["Generating", "Ready", "Failed"]);

export const roles = pgTable("admin_roles", {
  id: text("id").primaryKey(), // e.g. "finance_manager"
  name: text("name").notNull(),
  description: text("description").notNull().default(""),
  createdAt: createdAt(),
});

export const permissions = pgTable("admin_permissions", {
  id: text("id").primaryKey(), // e.g. "finance:write"
  module: text("module").notNull(),
  action: text("action").notNull(),
  description: text("description").notNull().default(""),
});

export const rolePermissions = pgTable(
  "admin_role_permissions",
  {
    roleId: text("role_id")
      .notNull()
      .references(() => roles.id, { onDelete: "cascade" }),
    permissionId: text("permission_id")
      .notNull()
      .references(() => permissions.id, { onDelete: "cascade" }),
  },
  (t) => [primaryKey({ columns: [t.roleId, t.permissionId] })],
);

export const users = pgTable("admin_users", {
  id: text("id").primaryKey(), // e.g. "usr-imalka-methmina"
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  roleId: text("role_id")
    .notNull()
    .references(() => roles.id),
  jobTitle: text("job_title").notNull().default(""),
  department: text("department").notNull().default(""),
  status: userStatus("status").notNull().default("Active"),
  failedAttempts: integer("failed_attempts").notNull().default(0),
  lockedAt: ts("locked_at"),
  lastLoginAt: ts("last_login_at"),
  twoFactorEnabled: integer("two_factor_enabled").notNull().default(0),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

export const passwordResets = pgTable("admin_password_resets", {
  token: text("token").primaryKey(),
  userId: text("user_id")
    .notNull()
    .references(() => users.id, { onDelete: "cascade" }),
  expiresAt: ts("expires_at").notNull(),
  usedAt: ts("used_at"),
  createdAt: createdAt(),
});

export const auditLogs = pgTable("admin_audit_logs", {
  id: serial("id").primaryKey(),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  userName: text("user_name").notNull().default("System"),
  action: text("action").notNull(), // create | update | delete | approve | login | ...
  module: text("module").notNull(), // Finance | CRM | Projects | Inventory | Admin
  recordType: text("record_type").notNull(),
  recordId: text("record_id").notNull(),
  summary: text("summary").notNull().default(""),
  oldValues: jsonb("old_values"),
  newValues: jsonb("new_values"),
  ip: text("ip").notNull().default(""),
  createdAt: createdAt(),
}, (t) => [
  index("admin_audit_logs_created_idx").on(t.createdAt),
  index("admin_audit_logs_module_idx").on(t.module, t.createdAt),
  index("admin_audit_logs_record_idx").on(t.recordType, t.recordId),
  index("admin_audit_logs_user_idx").on(t.userId),
]);

export const notifications = pgTable("admin_notifications", {
  id: uuid("id").primaryKey().defaultRandom(),
  userId: text("user_id").references(() => users.id, { onDelete: "cascade" }), // null = sent to a role
  roleId: text("role_id").references(() => roles.id, { onDelete: "cascade" }),
  module: text("module").notNull(),
  kind: notificationKind("kind").notNull().default("info"),
  title: text("title").notNull(),
  body: text("body").notNull().default(""),
  href: text("href"),
  actionLabel: text("action_label"),
  readAt: ts("read_at"),
  createdAt: createdAt(),
}, (t) => [
  index("admin_notifications_user_idx").on(t.userId, t.createdAt),
  index("admin_notifications_role_idx").on(t.roleId, t.createdAt),
]);

export const systemSettings = pgTable("admin_system_settings", {
  key: text("key").primaryKey(),
  value: jsonb("value").notNull(),
  updatedBy: text("updated_by").references(() => users.id, { onDelete: "set null" }),
  updatedAt: updatedAt(),
});

export const monthlyReports = pgTable("admin_monthly_reports", {
  id: text("id").primaryKey(), // e.g. "rpt-2026-10"
  month: text("month").notNull(), // "2026-10"
  status: reportStatus("status").notNull().default("Generating"),
  source: text("source").notNull().default("llm"), // llm | fallback
  content: jsonb("content"), // { executiveSummary, trends[], risks[] }
  generatedAt: ts("generated_at"),
  createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
});

export const kpiSnapshots = pgTable(
  "admin_kpi_snapshots",
  {
    reportId: text("report_id")
      .notNull()
      .references(() => monthlyReports.id, { onDelete: "cascade" }),
    metricName: text("metric_name").notNull(),
    value: money("value").notNull(),
  },
  (t) => [primaryKey({ columns: [t.reportId, t.metricName] })],
);

/** Reports delivered automatically by e-mail (R1 "Scheduled reports"). */
export const reportSchedules = pgTable("admin_report_schedules", {
  id: serial("id").primaryKey(),
  report: text("report").notNull(), // display name, e.g. "Profit & Loss"
  templateId: text("template_id").notNull(), // report template id or "saved:<savedReportId>"
  frequency: text("frequency").notNull(), // "Daily, 07:00" | "Weekly, Monday" | "Monthly, 1st 06:00" | "Quarterly, 1st"
  recipients: jsonb("recipients").$type<string[]>().notNull().default([]), // e-mail addresses
  format: text("format").notNull().default("PDF"), // PDF | Excel
  nextRunAt: ts("next_run_at").notNull(),
  lastRunAt: ts("last_run_at"),
  active: integer("active").notNull().default(1),
  createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
});

/** Report builder configurations saved by users (R7 "Save report"). */
export const savedReports = pgTable("admin_saved_reports", {
  id: text("id").primaryKey(), // e.g. "rep-q3-revenue-by-client"
  name: text("name").notNull(),
  config: jsonb("config").notNull(), // BuilderConfig (src/server/reports/builder-meta.ts)
  createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/** Cross-module automations shown in the Integration Hub; runs are counted from matching audit entries. */
export const automations = pgTable("admin_automations", {
  id: text("id").primaryKey(),
  trigger: text("trigger").notNull(),
  fromModule: text("from_module").notNull(),
  toModule: text("to_module").notNull(),
  action: text("action").notNull(),
  status: text("status").notNull().default("Active"), // Active | Paused
  matchRecordType: text("match_record_type"),
  matchAction: text("match_action"),
  matchSummary: text("match_summary"), // ILIKE pattern on audit summary
  builtIn: integer("built_in").notNull().default(0),
  createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
});

/** Development mail transport: every e-mail is logged and stored here instead of being sent. */
export const mailOutbox = pgTable("admin_outbox", {
  id: serial("id").primaryKey(),
  to: text("to_address").notNull(),
  subject: text("subject").notNull(),
  body: text("body").notNull().default(""),
  link: text("link"),
  kind: text("kind").notNull().default("general"), // invite | password_reset | report | schedule | general
  createdAt: createdAt(),
});
