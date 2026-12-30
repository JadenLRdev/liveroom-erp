import { type AnyPgColumn, date, foreignKey, integer, jsonb, numeric, pgEnum, pgTable, primaryKey, serial, text, timestamp } from 'drizzle-orm/pg-core';
import { adminUsers } from './admin';
import { crmClients, crmContracts } from './crm';
import { inventoryPurchaseOrders } from './inventory';
import { projectsMilestones, projectsProjects } from './projects';

export const financeAccountTypeEnum = pgEnum('finance_account_type', ['Asset', 'Liability', 'Equity', 'Revenue', 'Expense']);

export const financeBudgetCategoryEnum = pgEnum('finance_budget_category', ['Department', 'Project']);

export const financeExpenseStatusEnum = pgEnum('finance_expense_status', ['Pending', 'Approved', 'Rejected', 'Reimbursed', 'Draft']);

export const financePaymentKindEnum = pgEnum('finance_payment_kind', ['Client', 'Vendor']);

export const financePaymentStatusEnum = pgEnum('finance_payment_status', ['Reconciled', 'Unmatched', 'Pending']);

export const financeAccounts = pgTable('finance_accounts', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  type: financeAccountTypeEnum('type').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const financeBankAccounts = pgTable('finance_bank_accounts', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  bank: text('bank').notNull(),
  numberMasked: text('number_masked').notNull(),
  balance: numeric('balance', { precision: 14, scale: 2 }).notNull(),
  accountId: text('account_id').notNull().references((): AnyPgColumn => financeAccounts.id),
});

export const financeBudgets = pgTable('finance_budgets', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  category: financeBudgetCategoryEnum('category').notNull(),
  department: text('department'),
  projectId: text('project_id').references((): AnyPgColumn => projectsProjects.id),
  fiscalYear: integer('fiscal_year').notNull(),
  allocated: numeric('allocated', { precision: 14, scale: 2 }).notNull(),
  spent: numeric('spent', { precision: 14, scale: 2 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const financeInvoices = pgTable('finance_invoices', {
  id: text('id').primaryKey(),
  number: text('number').notNull().unique(),
  clientId: text('client_id').notNull().references((): AnyPgColumn => crmClients.id),
  contractId: text('contract_id').references((): AnyPgColumn => crmContracts.id),
  projectId: text('project_id').references((): AnyPgColumn => projectsProjects.id),
  milestoneId: text('milestone_id').references((): AnyPgColumn => projectsMilestones.id),
  issueDate: date('issue_date').notNull(),
  dueDate: date('due_date'),
  currency: text('currency').notNull(),
  subtotal: numeric('subtotal', { precision: 14, scale: 2 }).notNull(),
  discount: numeric('discount', { precision: 14, scale: 2 }).notNull(),
  taxRate: numeric('tax_rate', { precision: 14, scale: 2 }).notNull(),
  tax: numeric('tax', { precision: 14, scale: 2 }).notNull(),
  total: numeric('total', { precision: 14, scale: 2 }).notNull(),
  paidAmount: numeric('paid_amount', { precision: 14, scale: 2 }).notNull(),
  billingNote: text('billing_note').notNull(),
  poReference: text('po_reference').notNull(),
  subject: text('subject').notNull(),
  sourceLabel: text('source_label').notNull(),
  sentAt: timestamp('sent_at', { withTimezone: true }),
  remindedAt: timestamp('reminded_at', { withTimezone: true }),
  cancelledAt: timestamp('cancelled_at', { withTimezone: true }),
  createdBy: text('created_by').references((): AnyPgColumn => adminUsers.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  paymentTerms: text('payment_terms'), // proposed
  billingSnapshot: jsonb('billing_snapshot'), // proposed
});

export const financeInvoiceItems = pgTable('finance_invoice_items', {
  invoiceId: text('invoice_id').notNull().references((): AnyPgColumn => financeInvoices.id),
  lineNo: integer('line_no').notNull(),
  description: text('description').notNull(),
  note: text('note').notNull(),
  source: text('source').notNull(),
  qty: numeric('qty', { precision: 14, scale: 2 }).notNull(),
  unit: text('unit').notNull(),
  rate: numeric('rate', { precision: 14, scale: 2 }).notNull(),
}, (t) => [
    primaryKey({ columns: [t.invoiceId, t.lineNo] }),
]);

export const financePayments = pgTable('finance_payments', {
  id: text('id').primaryKey(),
  kind: financePaymentKindEnum('kind').notNull(),
  paymentDate: date('payment_date').notNull(),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull(),
  method: text('method').notNull(),
  reference: text('reference').notNull(),
  bankAccountId: text('bank_account_id').references((): AnyPgColumn => financeBankAccounts.id),
  counterparty: text('counterparty').notNull(),
  description: text('description').notNull(),
  status: financePaymentStatusEnum('status').notNull(),
  createdBy: text('created_by').references((): AnyPgColumn => adminUsers.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const financeClientPayments = pgTable('finance_client_payments', {
  paymentId: text('payment_id').primaryKey().references((): AnyPgColumn => financePayments.id),
  invoiceId: text('invoice_id').notNull().references((): AnyPgColumn => financeInvoices.id),
});

export const financeVendorPayments = pgTable('finance_vendor_payments', {
  paymentId: text('payment_id').primaryKey().references((): AnyPgColumn => financePayments.id),
  purchaseOrderId: text('purchase_order_id').notNull().references((): AnyPgColumn => inventoryPurchaseOrders.id), // proposed FK
});

export const financeExpenses = pgTable('finance_expenses', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  submittedBy: text('submitted_by').references((): AnyPgColumn => adminUsers.id),
  submitterName: text('submitter_name').notNull(),
  category: text('category').notNull(),
  description: text('description').notNull(),
  merchant: text('merchant').notNull(),
  expenseDate: date('expense_date').notNull(),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull(),
  paymentMethod: text('payment_method').notNull(),
  projectId: text('project_id').references((): AnyPgColumn => projectsProjects.id),
  budgetId: text('budget_id').references((): AnyPgColumn => financeBudgets.id),
  receiptName: text('receipt_name'),
  receiptSize: integer('receipt_size'),
  receiptFile: text('receipt_file'),
  reimbursedAt: timestamp('reimbursed_at', { withTimezone: true }),
  status: financeExpenseStatusEnum('status').notNull(),
  sourceModule: text('source_module').notNull(),
  sourceRef: text('source_ref').notNull(),
  decidedBy: text('decided_by').references((): AnyPgColumn => adminUsers.id),
  decidedAt: timestamp('decided_at', { withTimezone: true }),
  decisionNote: text('decision_note'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  costCentre: text('cost_centre'), // proposed
});

export const financeJournalEntries = pgTable('finance_journal_entries', {
  id: serial('id').primaryKey(),
  entryDate: date('entry_date').notNull(),
  description: text('description').notNull(),
  debitAccountId: text('debit_account_id').notNull().references((): AnyPgColumn => financeAccounts.id),
  creditAccountId: text('credit_account_id').notNull().references((): AnyPgColumn => financeAccounts.id),
  amount: numeric('amount', { precision: 14, scale: 2 }).notNull(),
  sourceModule: text('source_module').notNull(),
  sourceRef: text('source_ref').notNull(),
  createdBy: text('created_by').references((): AnyPgColumn => adminUsers.id),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const financeBudgetPeriods = pgTable('finance_budget_periods', {
  budgetId: text('budget_id').notNull().references((): AnyPgColumn => financeBudgets.id),
  periodStart: date('period_start').notNull(),
  plannedAmount: numeric('planned_amount', { precision: 14, scale: 2 }).notNull(),
}, (t) => [
    primaryKey({ columns: [t.budgetId, t.periodStart] }),
]);

export const financeInvoiceLineSources = pgTable('finance_invoice_line_sources', {
  id: serial('id').primaryKey(),
  invoiceId: text('invoice_id').notNull(),
  lineNo: integer('line_no').notNull(),
  sourceType: text('source_type').notNull(),
  sourceId: text('source_id').notNull(),
  sourceAmount: numeric('source_amount', { precision: 14, scale: 2 }).notNull(),
}, (t) => [
    foreignKey({
      name: 'finance_invoice_line_sources_item_fk',
      columns: [t.invoiceId, t.lineNo],
      foreignColumns: [financeInvoiceItems.invoiceId, financeInvoiceItems.lineNo],
    }),
]);