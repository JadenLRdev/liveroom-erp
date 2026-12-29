import { date, index, integer, pgEnum, pgTable, primaryKey, serial, text, unique, type AnyPgColumn } from "drizzle-orm/pg-core";
import { createdAt, money, ts, updatedAt } from "./_shared";
import { users } from "./admin";

export const leadStatus = pgEnum("crm_lead_status", ["New", "Contacted", "Qualified", "Unqualified", "Converted"]);
export const dealStage = pgEnum("crm_deal_stage", ["Lead", "Qualified", "Proposal", "Negotiation", "Won", "Lost"]);
export const interactionType = pgEnum("crm_interaction_type", ["Call", "Email", "Meeting", "Note"]);
export const proposalStatus = pgEnum("crm_proposal_status", ["Draft", "Sent", "Accepted", "Rejected", "Expired"]);
export const contractStatus = pgEnum("crm_contract_status", ["Draft", "Awaiting signature", "Signed", "Expired"]);
export const billingType = pgEnum("crm_billing_type", ["Fixed", "Milestone", "Retainer", "Time & materials"]);
export const clientHealth = pgEnum("crm_client_health", ["Healthy", "Needs attention", "At risk"]);

export const clients = pgTable("crm_clients", {
  id: text("id").primaryKey(), // slug, e.g. "lanka-logistics"
  name: text("name").notNull(),
  legalName: text("legal_name").notNull().default(""),
  industry: text("industry").notNull().default(""),
  city: text("city").notNull().default(""),
  address: text("address").notNull().default(""),
  contactName: text("contact_name").notNull().default(""),
  contactEmail: text("contact_email").notNull().default(""),
  ownerId: text("owner_id").references(() => users.id, { onDelete: "set null" }),
  customerSince: integer("customer_since"),
  health: clientHealth("health").notNull().default("Healthy"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
});

/** Multivalued attribute from the EER diagram. */
export const clientPhones = pgTable(
  "crm_client_phones",
  {
    clientId: text("client_id")
      .notNull()
      .references(() => clients.id, { onDelete: "cascade" }),
    phoneNo: text("phone_no").notNull(),
  },
  (t) => [primaryKey({ columns: [t.clientId, t.phoneNo] })],
);

export const leads = pgTable("crm_leads", {
  id: text("id").primaryKey(), // e.g. "ld-201"
  company: text("company").notNull(),
  contact: text("contact").notNull(),
  contactTitle: text("contact_title").notNull().default(""),
  email: text("email").notNull(),
  industry: text("industry").notNull().default(""),
  city: text("city").notNull().default(""),
  source: text("source").notNull().default("Website"),
  ownerId: text("owner_id").references(() => users.id, { onDelete: "set null" }),
  score: integer("score").notNull().default(50),
  status: leadStatus("status").notNull().default("New"),
  interest: text("interest").notNull().default(""),
  estValue: money("est_value").notNull().default(0),
  scoreNote: text("score_note").notNull().default(""),
  disqualifyReason: text("disqualify_reason"),
  clientId: text("client_id").references(() => clients.id, { onDelete: "set null" }),
  dealId: text("deal_id"),
  lastActivityAt: ts("last_activity_at"),
  createdAt: createdAt(),
}, (t) => [
  index("crm_leads_status_idx").on(t.status),
  index("crm_leads_email_idx").on(t.email),
]);

/** People at a client (decision maker, billing contact...). */
export const clientContacts = pgTable("crm_client_contacts", {
  id: serial("id").primaryKey(),
  clientId: text("client_id")
    .notNull()
    .references(() => clients.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  role: text("role").notNull().default(""),
  email: text("email").notNull().default(""),
  phone: text("phone").notNull().default(""),
  isPrimary: integer("is_primary").notNull().default(0),
  createdAt: createdAt(),
});

export const interactions = pgTable("crm_interactions", {
  id: serial("id").primaryKey(),
  clientId: text("client_id")
    .notNull()
    .references(() => clients.id, { onDelete: "cascade" }),
  dealId: text("deal_id").references((): AnyPgColumn => deals.id, { onDelete: "set null" }),
  userId: text("user_id").references(() => users.id, { onDelete: "set null" }),
  type: interactionType("type").notNull(),
  summary: text("summary").notNull(),
  occurredAt: ts("occurred_at").notNull().defaultNow(),
}, (t) => [index("crm_interactions_client_idx").on(t.clientId, t.occurredAt)]);

export const deals = pgTable("crm_deals", {
  id: text("id").primaryKey(), // e.g. "dl-118"
  code: text("code").notNull().unique(), // "DL-118"
  clientId: text("client_id")
    .notNull()
    .references(() => clients.id),
  title: text("title").notNull(),
  value: money("value").notNull(),
  probability: integer("probability").notNull().default(10),
  stage: dealStage("stage").notNull().default("Lead"),
  ownerId: text("owner_id").references(() => users.id, { onDelete: "set null" }),
  expectedClose: date("expected_close", { mode: "string" }),
  source: text("source").notNull().default(""),
  wonAt: ts("won_at"),
  lostAt: ts("lost_at"),
  lostReason: text("lost_reason"),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  index("crm_deals_client_idx").on(t.clientId),
  index("crm_deals_stage_idx").on(t.stage),
  index("crm_deals_owner_idx").on(t.ownerId),
]);

export const proposals = pgTable(
  "crm_proposals",
  {
    id: text("id").primaryKey(), // e.g. "pr-2026-044"
    code: text("code").notNull(), // "PR-2026-044"
    dealId: text("deal_id")
      .notNull()
      .references(() => deals.id, { onDelete: "cascade" }),
    version: integer("version").notNull().default(1),
    title: text("title").notNull(),
    status: proposalStatus("status").notNull().default("Draft"),
    validUntil: date("valid_until", { mode: "string" }),
    billingType: text("billing_type").notNull().default(""),
    discountPct: money("discount_pct").notNull().default(0),
    vatPct: money("vat_pct").notNull().default(18),
    paymentTerms: text("payment_terms").notNull().default(""),
    total: money("total").notNull().default(0),
    preparedBy: text("prepared_by").references(() => users.id, { onDelete: "set null" }),
    sentAt: ts("sent_at"),
    decidedAt: ts("decided_at"), // when the client accepted or rejected it
    createdAt: createdAt(),
    updatedAt: updatedAt(),
  },
  (t) => [unique("crm_proposals_deal_version").on(t.dealId, t.version)],
);

export const proposalItems = pgTable(
  "crm_proposal_items",
  {
    proposalId: text("proposal_id")
      .notNull()
      .references(() => proposals.id, { onDelete: "cascade" }),
    lineNo: integer("line_no").notNull(),
    description: text("description").notNull(),
    type: text("type").notNull().default("Service"),
    qty: money("qty").notNull().default(1),
    rate: money("rate").notNull().default(0),
  },
  (t) => [primaryKey({ columns: [t.proposalId, t.lineNo] })],
);

export const contracts = pgTable("crm_contracts", {
  id: text("id").primaryKey(), // e.g. "ct-2026-031"
  code: text("code").notNull().unique(), // "CT-2026-031"
  dealId: text("deal_id").references(() => deals.id, { onDelete: "set null" }),
  clientId: text("client_id")
    .notNull()
    .references(() => clients.id),
  title: text("title").notNull(),
  value: money("value").notNull(),
  billingType: billingType("billing_type").notNull().default("Milestone"),
  startDate: date("start_date", { mode: "string" }).notNull(),
  endDate: date("end_date", { mode: "string" }).notNull(),
  status: contractStatus("status").notNull().default("Draft"),
  signedAt: ts("signed_at"),
  createdAt: createdAt(),
});
