import { type AnyPgColumn, date, integer, numeric, pgEnum, pgTable, primaryKey, serial, text, timestamp, unique } from 'drizzle-orm/pg-core';
import { adminUsers } from './admin';

export const crmBillingTypeEnum = pgEnum('crm_billing_type', ['Fixed', 'Milestone', 'Retainer', 'Time & materials']);

export const crmClientHealthEnum = pgEnum('crm_client_health', ['Healthy', 'Needs attention', 'At risk']);

export const crmContractStatusEnum = pgEnum('crm_contract_status', ['Draft', 'Awaiting signature', 'Signed', 'Expired']);

export const crmDealStageEnum = pgEnum('crm_deal_stage', ['Lead', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost']);

export const crmInteractionTypeEnum = pgEnum('crm_interaction_type', ['Call', 'Email', 'Meeting', 'Note']);

export const crmLeadStatusEnum = pgEnum('crm_lead_status', ['New', 'Contacted', 'Qualified', 'Unqualified', 'Converted']);

export const crmProposalStatusEnum = pgEnum('crm_proposal_status', ['Draft', 'Sent', 'Accepted', 'Rejected', 'Expired']);

export const crmClients = pgTable('crm_clients', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  legalName: text('legal_name').notNull(),
  industry: text('industry').notNull(),
  city: text('city').notNull(),
  address: text('address').notNull(),
  contactName: text('contact_name').notNull(),
  contactEmail: text('contact_email').notNull(),
  ownerId: text('owner_id').references((): AnyPgColumn => adminUsers.id),
  customerSince: integer('customer_since'),
  health: crmClientHealthEnum('health').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const crmClientPhones = pgTable('crm_client_phones', {
  clientId: text('client_id').notNull().references((): AnyPgColumn => crmClients.id),
  phoneNo: text('phone_no').notNull(),
}, (t) => [
    primaryKey({ columns: [t.clientId, t.phoneNo] }),
]);

export const crmClientContacts = pgTable('crm_client_contacts', {
  id: serial('id').primaryKey(),
  clientId: text('client_id').notNull().references((): AnyPgColumn => crmClients.id),
  name: text('name').notNull(),
  role: text('role').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  isPrimary: integer('is_primary').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const crmInteractions = pgTable('crm_interactions', {
  id: serial('id').primaryKey(),
  clientId: text('client_id').notNull().references((): AnyPgColumn => crmClients.id),
  dealId: text('deal_id').references((): AnyPgColumn => crmDeals.id),
  userId: text('user_id').references((): AnyPgColumn => adminUsers.id),
  type: crmInteractionTypeEnum('type').notNull(),
  summary: text('summary').notNull(),
  occurredAt: timestamp('occurred_at', { withTimezone: true }).notNull(),
});

export const crmLeads = pgTable('crm_leads', {
  id: text('id').primaryKey(),
  company: text('company').notNull(),
  contact: text('contact').notNull(),
  contactTitle: text('contact_title').notNull(),
  email: text('email').notNull(),
  industry: text('industry').notNull(),
  city: text('city').notNull(),
  source: text('source').notNull(),
  ownerId: text('owner_id').references((): AnyPgColumn => adminUsers.id),
  score: integer('score').notNull(),
  status: crmLeadStatusEnum('status').notNull(),
  interest: text('interest').notNull(),
  estValue: numeric('est_value', { precision: 14, scale: 2 }).notNull(),
  scoreNote: text('score_note').notNull(),
  disqualifyReason: text('disqualify_reason'),
  clientId: text('client_id').references((): AnyPgColumn => crmClients.id),
  dealId: text('deal_id').references((): AnyPgColumn => crmDeals.id), // proposed FK
  lastActivityAt: timestamp('last_activity_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const crmDeals = pgTable('crm_deals', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  clientId: text('client_id').notNull().references((): AnyPgColumn => crmClients.id),
  title: text('title').notNull(),
  value: numeric('value', { precision: 14, scale: 2 }).notNull(),
  probability: integer('probability').notNull(),
  stage: crmDealStageEnum('stage').notNull(),
  ownerId: text('owner_id').references((): AnyPgColumn => adminUsers.id),
  expectedClose: date('expected_close'),
  source: text('source').notNull(),
  wonAt: timestamp('won_at', { withTimezone: true }),
  lostAt: timestamp('lost_at', { withTimezone: true }),
  lostReason: text('lost_reason'),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
});

export const crmProposals = pgTable('crm_proposals', {
  id: text('id').primaryKey(),
  code: text('code').notNull(),
  dealId: text('deal_id').notNull().references((): AnyPgColumn => crmDeals.id),
  version: integer('version').notNull(),
  title: text('title').notNull(),
  status: crmProposalStatusEnum('status').notNull(),
  validUntil: date('valid_until'),
  billingType: text('billing_type').notNull(),
  discountPct: numeric('discount_pct', { precision: 14, scale: 2 }).notNull(),
  vatPct: numeric('vat_pct', { precision: 14, scale: 2 }).notNull(),
  paymentTerms: text('payment_terms').notNull(),
  total: numeric('total', { precision: 14, scale: 2 }).notNull(),
  preparedBy: text('prepared_by').references((): AnyPgColumn => adminUsers.id),
  sentAt: timestamp('sent_at', { withTimezone: true }),
  decidedAt: timestamp('decided_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
}, (t) => [
    unique('crm_proposals_deal_id_version_unique').on(t.dealId, t.version),
]);

export const crmProposalItems = pgTable('crm_proposal_items', {
  proposalId: text('proposal_id').notNull().references((): AnyPgColumn => crmProposals.id),
  lineNo: integer('line_no').notNull(),
  description: text('description').notNull(),
  type: text('type').notNull(),
  qty: numeric('qty', { precision: 14, scale: 2 }).notNull(),
  rate: numeric('rate', { precision: 14, scale: 2 }).notNull(),
}, (t) => [
    primaryKey({ columns: [t.proposalId, t.lineNo] }),
]);

export const crmContracts = pgTable('crm_contracts', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  dealId: text('deal_id').references((): AnyPgColumn => crmDeals.id),
  clientId: text('client_id').notNull().references((): AnyPgColumn => crmClients.id),
  title: text('title').notNull(),
  value: numeric('value', { precision: 14, scale: 2 }).notNull(),
  billingType: crmBillingTypeEnum('billing_type').notNull(),
  startDate: date('start_date').notNull(),
  endDate: date('end_date').notNull(),
  status: crmContractStatusEnum('status').notNull(),
  signedAt: timestamp('signed_at', { withTimezone: true }),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});