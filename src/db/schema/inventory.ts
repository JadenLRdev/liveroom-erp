import { date, index, integer, pgEnum, pgTable, primaryKey, serial, text } from "drizzle-orm/pg-core";
import { createdAt, money, ts, updatedAt } from "./_shared";
import { users } from "./admin";
import { budgets } from "./finance";
import { employees, projects } from "./projects";

export const assetKind = pgEnum("inventory_asset_kind", ["Equipment", "Licence"]);
export const assetStatus = pgEnum("inventory_asset_status", ["Available", "In use", "Maintenance", "Retired"]);
export const procurementStatus = pgEnum("inventory_procurement_status", ["Requested", "Finance approval", "PO issued", "Received", "Rejected"]);
export const poStatus = pgEnum("inventory_po_status", ["Issued", "Delivered", "Cancelled"]);

export const vendors = pgTable("inventory_vendors", {
  id: text("id").primaryKey(), // slug
  name: text("name").notNull(),
  contactName: text("contact_name").notNull().default(""),
  email: text("email").notNull().default(""),
  phone: text("phone").notNull().default(""),
  rating: money("rating").notNull().default(0), // 0.0 - 5.0
  createdAt: createdAt(),
});

/** Asset supertype; equipment and software licences are disjoint, total specialisations. */
export const assets = pgTable("inventory_assets", {
  id: text("id").primaryKey(), // e.g. "ast-0192"
  tag: text("tag").notNull().unique(), // "AV-LAP-0198"
  name: text("name").notNull(),
  kind: assetKind("kind").notNull(),
  category: text("category").notNull(), // Laptop | Monitor | Phone | Server | Network | Software ...
  status: assetStatus("status").notNull().default("Available"),
  vendorId: text("vendor_id").references(() => vendors.id, { onDelete: "set null" }),
  purchaseDate: date("purchase_date", { mode: "string" }),
  purchaseCost: money("purchase_cost").notNull().default(0),
  location: text("location").notNull().default("Head office"),
  assignedTo: text("assigned_to").references(() => employees.id, { onDelete: "set null" }),
  purchaseOrderId: text("purchase_order_id"),
  locationDetail: text("location_detail").notNull().default(""), // "Colombo HQ, Floor 4"
  usefulLifeYears: integer("useful_life_years").notNull().default(3), // straight-line depreciation
  projectId: text("project_id").references(() => projects.id, { onDelete: "set null" }),
  custodian: text("custodian"), // team holding an unassigned in-use asset, e.g. "IT Operations"
  registeredBy: text("registered_by").notNull().default(""),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  index("inventory_assets_status_idx").on(t.status, t.category),
  index("inventory_assets_assigned_idx").on(t.assignedTo),
]);

export const equipment = pgTable("inventory_equipment", {
  assetId: text("asset_id")
    .primaryKey()
    .references(() => assets.id, { onDelete: "cascade" }),
  serialNo: text("serial_no").notNull().default(""),
  brand: text("brand").notNull().default(""),
  model: text("model").notNull().default(""),
  condition: text("condition").notNull().default("Good"),
  warrantyUntil: date("warranty_until", { mode: "string" }),
  warrantyNote: text("warranty_note").notNull().default(""), // "AppleCare until Feb 2029"
});

export const softwareLicences = pgTable("inventory_software_licences", {
  assetId: text("asset_id")
    .primaryKey()
    .references(() => assets.id, { onDelete: "cascade" }),
  product: text("product").notNull(),
  licenceKey: text("licence_key").notNull().default(""),
  licenceType: text("licence_type").notNull().default("Subscription"),
  seatsTotal: integer("seats_total").notNull().default(1),
  seatsUsed: integer("seats_used").notNull().default(0),
  expiryDate: date("expiry_date", { mode: "string" }),
  renewalCost: money("renewal_cost").notNull().default(0),
  lastAlertAt: ts("last_alert_at"),
});

export const assetAssignments = pgTable("inventory_asset_assignments", {
  id: serial("id").primaryKey(),
  assetId: text("asset_id")
    .notNull()
    .references(() => assets.id, { onDelete: "cascade" }),
  employeeId: text("employee_id")
    .notNull()
    .references(() => employees.id, { onDelete: "cascade" }),
  assignedAt: date("assigned_at", { mode: "string" }).notNull(),
  returnedAt: date("returned_at", { mode: "string" }),
  conditionOut: text("condition_out").notNull().default("Good"),
  conditionIn: text("condition_in"),
  notes: text("notes").notNull().default(""),
  assignedBy: text("assigned_by").notNull().default(""),
});

/** Weak entity identified by asset + maintenance number. */
export const maintenanceRecords = pgTable(
  "inventory_maintenance_records",
  {
    assetId: text("asset_id")
      .notNull()
      .references(() => assets.id, { onDelete: "cascade" }),
    maintenanceNo: integer("maintenance_no").notNull(),
    performedOn: date("performed_on", { mode: "string" }).notNull(),
    type: text("type").notNull().default("Service"),
    description: text("description").notNull().default(""),
    cost: money("cost").notNull().default(0),
    performedBy: text("performed_by").notNull().default(""),
    nextDue: date("next_due", { mode: "string" }),
    loggedBy: text("logged_by").notNull().default(""),
  },
  (t) => [primaryKey({ columns: [t.assetId, t.maintenanceNo] })],
);

/** Consumable stock (cables, toner, ...) with a reorder level for low-stock alerts. */
export const inventoryItems = pgTable("inventory_items", {
  id: text("id").primaryKey(),
  name: text("name").notNull(),
  sku: text("sku").notNull().default(""),
  quantity: integer("quantity").notNull().default(0),
  reorderLevel: integer("reorder_level").notNull().default(0),
  unit: text("unit").notNull().default("pcs"),
  location: text("location").notNull().default("Store room"),
  unitCost: money("unit_cost").notNull().default(0),
});

export const procurementRequests = pgTable("inventory_procurement_requests", {
  id: text("id").primaryKey(), // e.g. "pr-2026-118"
  code: text("code").notNull().unique(), // "PR-2026-118"
  title: text("title").notNull(),
  requestedBy: text("requested_by").references(() => users.id, { onDelete: "set null" }),
  requesterName: text("requester_name").notNull().default(""),
  department: text("department").notNull().default(""),
  justification: text("justification").notNull().default(""),
  estimatedCost: money("estimated_cost").notNull(),
  budgetId: text("budget_id").references(() => budgets.id, { onDelete: "set null" }),
  projectId: text("project_id").references(() => projects.id, { onDelete: "set null" }),
  vendorId: text("vendor_id").references(() => vendors.id, { onDelete: "set null" }),
  neededBy: date("needed_by", { mode: "string" }),
  status: procurementStatus("status").notNull().default("Requested"),
  decidedBy: text("decided_by").references(() => users.id, { onDelete: "set null" }),
  decidedAt: ts("decided_at"),
  rejectReason: text("reject_reason"),
  budgetLine: text("budget_line").notNull().default(""),
  costCentre: text("cost_centre").notNull().default(""),
  paymentTerms: text("payment_terms").notNull().default(""),
  createdAt: createdAt(),
  updatedAt: updatedAt(),
}, (t) => [
  index("inventory_procurement_status_idx").on(t.status),
  index("inventory_procurement_requester_idx").on(t.requestedBy),
]);

/** Weak entity: requested line items, copied to the purchase order on approval. */
export const procurementRequestItems = pgTable(
  "inventory_procurement_request_items",
  {
    requestId: text("request_id")
      .notNull()
      .references(() => procurementRequests.id, { onDelete: "cascade" }),
    lineNo: integer("line_no").notNull(),
    description: text("description").notNull(),
    spec: text("spec").notNull().default(""),
    kind: text("kind").notNull().default("Equipment"), // Equipment | Licence | Stock | Service
    category: text("category").notNull().default(""),
    qty: integer("qty").notNull().default(1),
    unitPrice: money("unit_price").notNull().default(0),
    assetId: text("asset_id").references(() => assets.id, { onDelete: "set null" }), // licence being renewed
    inventoryItemId: text("inventory_item_id").references(() => inventoryItems.id, { onDelete: "set null" }),
  },
  (t) => [primaryKey({ columns: [t.requestId, t.lineNo] })],
);

/** Approval chain of a request (submitted, manager / finance decisions, PO issued, goods received). */
export const procurementApprovals = pgTable("inventory_procurement_approvals", {
  id: serial("id").primaryKey(),
  requestId: text("request_id")
    .notNull()
    .references(() => procurementRequests.id, { onDelete: "cascade" }),
  actorId: text("actor_id").references(() => users.id, { onDelete: "set null" }),
  actorName: text("actor_name").notNull(),
  action: text("action").notNull(),
  state: text("state").notNull().default("done"), // done | rejected
  at: ts("at").notNull().defaultNow(),
});

export const purchaseOrders = pgTable("inventory_purchase_orders", {
  id: text("id").primaryKey(), // e.g. "po-0442"
  code: text("code").notNull().unique(), // "PO-0442"
  requestId: text("request_id").references(() => procurementRequests.id, { onDelete: "set null" }),
  vendorId: text("vendor_id").references(() => vendors.id, { onDelete: "set null" }),
  status: poStatus("status").notNull().default("Issued"),
  total: money("total").notNull().default(0),
  issuedAt: ts("issued_at").notNull().defaultNow(),
  deliveredAt: ts("delivered_at"),
  createdBy: text("created_by").references(() => users.id, { onDelete: "set null" }),
  expectedDelivery: date("expected_delivery", { mode: "string" }),
  paymentTerms: text("payment_terms").notNull().default(""),
  receivedBy: text("received_by").references(() => users.id, { onDelete: "set null" }),
});

/** Weak entity identified by PO + line number. */
export const purchaseOrderItems = pgTable(
  "inventory_purchase_order_items",
  {
    poId: text("po_id")
      .notNull()
      .references(() => purchaseOrders.id, { onDelete: "cascade" }),
    lineNo: integer("line_no").notNull(),
    description: text("description").notNull(),
    kind: text("kind").notNull().default("Equipment"), // Equipment | Licence | Stock | Service
    category: text("category").notNull().default(""),
    qty: integer("qty").notNull().default(1),
    unitPrice: money("unit_price").notNull().default(0),
    inventoryItemId: text("inventory_item_id").references(() => inventoryItems.id, { onDelete: "set null" }),
    spec: text("spec").notNull().default(""),
    assetId: text("asset_id").references(() => assets.id, { onDelete: "set null" }), // licence being renewed
  },
  (t) => [primaryKey({ columns: [t.poId, t.lineNo] })],
);
