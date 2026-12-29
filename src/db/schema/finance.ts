import { date, index, integer, pgEnum, pgTable, primaryKey, serial, text } from "drizzle-orm/pg-core";
import { createdAt, money, ts, updatedAt } from "./_shared";
import { users } from "./admin";
import { clients, contracts } from "./crm";
import { milestones, projects } from "./projects";

export const accountType = pgEnum("finance_account_type", ["Asset", "Liability", "Equity", "Revenue", "Expense"]);
export const paymentKind = pgEnum("finance_payment_kind", ["Client", "Vendor"]);
export const expenseStatus = pgEnum("finance_expense_status", ["Pending", "Approved", "Rejected", "Reimbursed", "Draft"]);
export const budgetCategory = pgEnum("finance_budget_category", ["Department", "Project"]);
export const paymentStatus = pgEnum("finance_payment_status", ["Reconciled", "Unmatched", "Pending"]);

/** Chart of accounts. Ids are account codes, e.g. "1100". */
export const accounts = pgTable("finance_accounts", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  type: accountType("type").notNull(),
  createdAt: createdAt(),
});

export const bankAccounts = pgTable("finance_bank_accounts", {
  id: text("id").primaryKey(), // e.g. "bank-cbc"
  name: text("name").notNull(), // "Commercial Bank - 1002 3456"
  bank: text("bank").notNull(),
  numberMasked: text("number_masked").notNull(),
  balance: money("balance").notNull().default(0),
  accountId: text("account_id")
    .notNull()
    .references(() => accounts.id),
});

export const journalEntries = pgTable("finance_journal_entries", {
  id: serial("id").primaryKey(),
  entryDate: date("entry_date", { mode: "string" }).notNull(),
  description: text("description").notNull(),
  debitAccountId: text("debit_account_id")
    .notNull()
    .references(() => accounts.id),
  creditAccountId: text("credit_account_id")
    .notNull()
    .references(() => accounts.id),
  amount: money("amount").notNull(),
  sourceModule: text("source_module").notNull().default("Finance"), // Finance | CRM | Projects | Inventory
  sourceRef: text("source_ref").notNull().default(""),
  createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
}, (t) => [index("finance_journal_entries_date_idx").on(t.entryDate)]);

export const budgets = pgTable("finance_budgets", {
  id: text("id").primaryKey(), // e.g. "bud-it-infrastructure-2026"
  name: text("name").notNull(),
  category: budgetCategory("category").notNull().default("Department"),
  department: text("department"),
  projectId: text("project_id").references(() => projects.id, { onDelete: "cascade" }),
  fiscalYear: integer("fiscal_year").notNull(),
  allocated: money("allocated").notNull(),
  spent: money("spent").notNull().default(0),
  createdAt: createdAt(),
});

export const invoices = pgTable("finance_invoices", {
  id: text("id").primaryKey(), // e.g. "inv-2026-0418"
  number: text("number").notNull().unique(), // "INV-2026-0418"
  clientId: text("client_id")
    .notNull()
    .references(() => clients.id),
  contractId: text("contract_id").references(() => contracts.id, { onDelete: "set null" }),
  projectId: text("project_id").references(() => projects.id, { onDelete: "set null" }),
  milestoneId: text("milestone_id").references(() => milestones.id, { onDelete: "set null" }),
  issueDate: date("issue_date", { mode: "string" }).notNull(),
  dueDate: date("due_date", { mode: "string" }),
  currency: text("currency").notNull().default("LKR"),
  subtotal: money("subtotal").notNull().default(0),
  discount: money("discount").notNull().default(0),
  taxRate: money("tax_rate").notNull().default(18), // percent
  tax: money("tax").notNull().default(0),
  total: money("total").notNull().default(0),
  paidAmount: money("paid_amount").notNull().default(0),
  billingNote: text("billing_note").notNull().default(""),
  poReference: text("po_reference").notNull().default(""),
  subject: text("subject").notNull().default(""), // shown when the invoice has no project, e.g. "Analytics Dashboard"
  sourceLabel: text("source_label").notNull().default(""), // e.g. "Milestone 2", "Timesheets", "Contract"
  sentAt: ts("sent_at"),
  remindedAt: ts("reminded_at"),
  cancelledAt: ts("cancelled_at"),
  createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  index("finance_invoices_client_idx").on(t.clientId),
  index("finance_invoices_project_idx").on(t.projectId),
  index("finance_invoices_issue_idx").on(t.issueDate),
  index("finance_invoices_due_idx").on(t.dueDate),
]);

/** Weak entity identified by invoice + line number. */
export const invoiceItems = pgTable(
  "finance_invoice_items",
  {
    invoiceId: text("invoice_id")
      .notNull()
      .references(() => invoices.id, { onDelete: "cascade" }),
    lineNo: integer("line_no").notNull(),
    description: text("description").notNull(),
    note: text("note").notNull().default(""),
    source: text("source").notNull().default("Manual"), // Manual | CRM | Projects | Inventory
    qty: money("qty").notNull().default(1),
    unit: text("unit").notNull().default(""),
    rate: money("rate").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.invoiceId, t.lineNo] })],
);

/** Payment supertype; specialised into client and vendor payments. */
export const payments = pgTable("finance_payments", {
  id: text("id").primaryKey(), // e.g. "pay-0091"
  kind: paymentKind("kind").notNull(),
  paymentDate: date("payment_date", { mode: "string" }).notNull(),
  amount: money("amount").notNull(),
  method: text("method").notNull().default("Bank transfer"),
  reference: text("reference").notNull().default(""),
  bankAccountId: text("bank_account_id").references(() => bankAccounts.id, { onDelete: "set null" }),
  counterparty: text("counterparty").notNull().default(""),
  description: text("description").notNull().default(""), // e.g. "INV-2026-0415 (part)", "Payroll - October"
  status: paymentStatus("status").notNull().default("Reconciled"),
  createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
  createdAt: createdAt(),
});

export const clientPayments = pgTable("finance_client_payments", {
  paymentId: text("payment_id")
    .primaryKey()
    .references(() => payments.id, { onDelete: "cascade" }),
  invoiceId: text("invoice_id")
    .notNull()
    .references(() => invoices.id, { onDelete: "cascade" }),
});

export const vendorPayments = pgTable("finance_vendor_payments", {
  paymentId: text("payment_id")
    .primaryKey()
    .references(() => payments.id, { onDelete: "cascade" }),
  purchaseOrderId: text("purchase_order_id").notNull(), // inventory_purchase_orders.id (no FK to avoid a module cycle)
});

export const expenses = pgTable("finance_expenses", {
  id: text("id").primaryKey(), // e.g. "exp-0612"
  code: text("code").notNull().unique(), // "EXP-0612"
  submittedBy: text("submitted_by").references(() => users.id, { onDelete: "set null" }),
  submitterName: text("submitter_name").notNull().default(""),
  category: text("category").notNull(),
  description: text("description").notNull(),
  merchant: text("merchant").notNull().default(""),
  expenseDate: date("expense_date", { mode: "string" }).notNull(),
  amount: money("amount").notNull(),
  paymentMethod: text("payment_method").notNull().default("Personal card (reimbursable)"),
  projectId: text("project_id").references(() => projects.id, { onDelete: "set null" }),
  budgetId: text("budget_id").references(() => budgets.id, { onDelete: "set null" }),
  receiptName: text("receipt_name"),
  receiptSize: integer("receipt_size"),
  receiptFile: text("receipt_file"), // stored file name under .data/uploads
  reimbursedAt: ts("reimbursed_at"),
  status: expenseStatus("status").notNull().default("Pending"),
  sourceModule: text("source_module").notNull().default("Finance"), // Inventory for procurement postings
  sourceRef: text("source_ref").notNull().default(""),
  decidedBy: text("decided_by").references(() => users.id, { onDelete: "set null" }),
  decidedAt: ts("decided_at"),
  decisionNote: text("decision_note"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  index("finance_expenses_status_idx").on(t.status, t.expenseDate),
  index("finance_expenses_submitter_idx").on(t.submittedBy),
  index("finance_expenses_project_idx").on(t.projectId),
]);
