import { type AnyPgColumn, integer, jsonb, numeric, pgEnum, pgTable, primaryKey, serial, text, timestamp, uuid } from 'drizzle-orm/pg-core';

export const adminNotificationKindEnum = pgEnum('admin_notification_kind', ['approval', 'alert', 'mention', 'info']);

export const adminReportStatusEnum = pgEnum('admin_report_status', ['Generating', 'Ready', 'Failed']);

export const adminUserStatusEnum = pgEnum('admin_user_status', ['Active', 'Invited', 'Locked', 'Inactive']);

export const adminRoles = pgTable('admin_roles', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  description: text('description').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const adminPermissions = pgTable('admin_permissions', {
  id: text('id').primaryKey(),
  module: text('module').notNull(),
  action: text('action').notNull(),
  description: text('description').notNull(),
});

export const adminRolePermissions = pgTable('admin_role_permissions', {
  roleId: text('role_id').notNull().references((): AnyPgColumn => adminRoles.id),
  permissionId: text('permission_id').notNull().references((): AnyPgColumn => adminPermissions.id),
}, (t) => [
    primaryKey({ columns: [t.roleId, t.permissionId] }),
]);

export const adminUsers = pgTable('admin_users', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  email: text('email').notNull().unique(),
  passwordHash: text('password_hash').notNull(),
  roleId: text('role_id').notNull().references((): AnyPgColumn => adminRoles.id),
  jobTitle: text('job_title').notNull(),
  department: text('department').notNull(),
  status: adminUserStatusEnum('status').notNull(),
  failedAttempts: integer('failed_attempts').notNull(),
  lockedAt: timestamp('locked_at', { withTimezone: true }),
  lastLoginAt: timestamp('last_login_at', { withTimezone: true }),
  twoFactorEnabled: integer('two_factor_enabled').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const adminPasswordResets = pgTable('admin_password_resets', {
  token: text('token').primaryKey(),
  userId: text('user_id').notNull().references((): AnyPgColumn => adminUsers.id),
  expiresAt: timestamp('expires_at', { withTimezone: true }).notNull(),
  usedAt: timestamp('used_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const adminAuditLogs = pgTable('admin_audit_logs', {
  id: serial('id').primaryKey(),
  userId: text('user_id').references((): AnyPgColumn => adminUsers.id),
  userName: text('user_name').notNull(),
  action: text('action').notNull(),
  module: text('module').notNull(),
  recordType: text('record_type').notNull(),
  recordId: text('record_id').notNull(),
  summary: text('summary').notNull(),
  oldValues: jsonb('old_values'),
  newValues: jsonb('new_values'),
  ip: text('ip').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  context: jsonb('context'), // proposed
});

export const adminNotifications = pgTable('admin_notifications', {
  id: uuid('id').primaryKey().defaultRandom(),
  userId: text('user_id').references((): AnyPgColumn => adminUsers.id),
  roleId: text('role_id').references((): AnyPgColumn => adminRoles.id),
  module: text('module').notNull(),
  kind: adminNotificationKindEnum('kind').notNull(),
  title: text('title').notNull(),
  body: text('body').notNull(),
  href: text('href'),
  actionLabel: text('action_label'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  readAt: timestamp('read_at', { withTimezone: true }), // remove after migrating to admin_notification_reads
});

export const adminNotificationReads = pgTable('admin_notification_reads', {
  notificationId: uuid('notification_id').notNull().references((): AnyPgColumn => adminNotifications.id),
  userId: text('user_id').notNull().references((): AnyPgColumn => adminUsers.id),
  readAt: timestamp('read_at', { withTimezone: true }).notNull(),
}, (t) => [
    primaryKey({ columns: [t.notificationId, t.userId] }),
]);

export const adminSystemSettings = pgTable('admin_system_settings', {
  key: text('key').primaryKey(),
  value: jsonb('value').notNull(),
  updatedBy: text('updated_by').references((): AnyPgColumn => adminUsers.id),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const adminMonthlyReports = pgTable('admin_monthly_reports', {
  id: text('id').primaryKey(),
  month: text('month').notNull(),
  status: adminReportStatusEnum('status').notNull(),
  source: text('source').notNull(),
  content: jsonb('content'),
  generatedAt: timestamp('generated_at', { withTimezone: true }),
  createdBy: text('created_by').references((): AnyPgColumn => adminUsers.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const adminKpiSnapshots = pgTable('admin_kpi_snapshots', {
  reportId: text('report_id').notNull().references((): AnyPgColumn => adminMonthlyReports.id),
  metricName: text('metric_name').notNull(),
  value: numeric('value', { precision: 14, scale: 2 }).notNull(),
}, (t) => [
    primaryKey({ columns: [t.reportId, t.metricName] }),
]);

export const adminSavedReports = pgTable('admin_saved_reports', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  config: jsonb('config').notNull(),
  createdBy: text('created_by').references((): AnyPgColumn => adminUsers.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const adminReportSchedules = pgTable('admin_report_schedules', {
  id: serial('id').primaryKey(),
  report: text('report').notNull(),
  templateId: text('template_id').notNull(),
  frequency: text('frequency').notNull(),
  recipients: jsonb('recipients').notNull(),
  format: text('format').notNull(),
  nextRunAt: timestamp('next_run_at', { withTimezone: true }).notNull(),
  lastRunAt: timestamp('last_run_at', { withTimezone: true }),
  active: integer('active').notNull(),
  createdBy: text('created_by').references((): AnyPgColumn => adminUsers.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const adminAutomations = pgTable('admin_automations', {
  id: text('id').primaryKey(),
  trigger: text('trigger').notNull(),
  fromModule: text('from_module').notNull(),
  toModule: text('to_module').notNull(),
  action: text('action').notNull(),
  status: text('status').notNull(),
  matchRecordType: text('match_record_type'),
  matchAction: text('match_action'),
  matchSummary: text('match_summary'),
  builtIn: integer('built_in').notNull(),
  createdBy: text('created_by').references((): AnyPgColumn => adminUsers.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const adminOutbox = pgTable('admin_outbox', {
  id: serial('id').primaryKey(),
  toAddress: text('to_address').notNull(),
  subject: text('subject').notNull(),
  body: text('body').notNull(),
  link: text('link'),
  kind: text('kind').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});