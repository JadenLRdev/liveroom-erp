import { type AnyPgColumn, date, integer, numeric, pgEnum, pgTable, primaryKey, serial, text, timestamp } from 'drizzle-orm/pg-core';
import { adminUsers } from './admin';
import { financeBudgets } from './finance';
import { projectsEmployees, projectsProjects } from './projects';

export const inventoryAssetKindEnum = pgEnum('inventory_asset_kind', ['Equipment', 'Licence']);

export const inventoryAssetStatusEnum = pgEnum('inventory_asset_status', ['Available', 'In use', 'Maintenance', 'Retired']);

export const inventoryPoStatusEnum = pgEnum('inventory_po_status', ['Issued', 'Delivered', 'Cancelled']);

export const inventoryProcurementStatusEnum = pgEnum('inventory_procurement_status', ['Requested', 'Finance approval', 'PO issued', 'Received', 'Rejected']);

export const inventoryVendors = pgTable('inventory_vendors', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  contactName: text('contact_name').notNull(),
  email: text('email').notNull(),
  phone: text('phone').notNull(),
  rating: numeric('rating', { precision: 14, scale: 2 }).notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
});

export const inventoryAssets = pgTable('inventory_assets', {
  id: text('id').primaryKey(),
  tag: text('tag').notNull().unique(),
  name: text('name').notNull(),
  kind: inventoryAssetKindEnum('kind').notNull(),
  category: text('category').notNull(),
  status: inventoryAssetStatusEnum('status').notNull(),
  vendorId: text('vendor_id').references((): AnyPgColumn => inventoryVendors.id),
  purchaseDate: date('purchase_date'),
  purchaseCost: numeric('purchase_cost', { precision: 14, scale: 2 }).notNull(),
  location: text('location').notNull(),
  assignedTo: text('assigned_to').references((): AnyPgColumn => projectsEmployees.id),
  purchaseOrderId: text('purchase_order_id').references((): AnyPgColumn => inventoryPurchaseOrders.id), // proposed FK
  locationDetail: text('location_detail').notNull(),
  usefulLifeYears: integer('useful_life_years').notNull(),
  projectId: text('project_id').references((): AnyPgColumn => projectsProjects.id),
  custodian: text('custodian'),
  registeredBy: text('registered_by').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  bookValueOverride: numeric('book_value_override', { precision: 14, scale: 2 }), // proposed
  bookValueAsOf: date('book_value_as_of'), // proposed
});

export const inventoryEquipment = pgTable('inventory_equipment', {
  assetId: text('asset_id').primaryKey().references((): AnyPgColumn => inventoryAssets.id),
  serialNo: text('serial_no').notNull(),
  brand: text('brand').notNull(),
  model: text('model').notNull(),
  condition: text('condition').notNull(),
  warrantyUntil: date('warranty_until'),
  warrantyNote: text('warranty_note').notNull(),
});

export const inventorySoftwareLicences = pgTable('inventory_software_licences', {
  assetId: text('asset_id').primaryKey().references((): AnyPgColumn => inventoryAssets.id),
  product: text('product').notNull(),
  licenceKey: text('licence_key').notNull(),
  licenceType: text('licence_type').notNull(),
  seatsTotal: integer('seats_total').notNull(),
  seatsUsed: integer('seats_used').notNull(),
  expiryDate: date('expiry_date'),
  renewalCost: numeric('renewal_cost', { precision: 14, scale: 2 }).notNull(),
  lastAlertAt: timestamp('last_alert_at', { withTimezone: true }),
});

export const inventoryAssetAssignments = pgTable('inventory_asset_assignments', {
  id: serial('id').primaryKey(),
  assetId: text('asset_id').notNull().references((): AnyPgColumn => inventoryAssets.id),
  employeeId: text('employee_id').notNull().references((): AnyPgColumn => projectsEmployees.id),
  assignedAt: date('assigned_at').notNull(),
  returnedAt: date('returned_at'),
  conditionOut: text('condition_out').notNull(),
  conditionIn: text('condition_in'),
  notes: text('notes').notNull(),
  assignedBy: text('assigned_by').notNull(),
});

export const inventoryMaintenanceRecords = pgTable('inventory_maintenance_records', {
  assetId: text('asset_id').notNull().references((): AnyPgColumn => inventoryAssets.id),
  maintenanceNo: integer('maintenance_no').notNull(),
  performedOn: date('performed_on').notNull(),
  type: text('type').notNull(),
  description: text('description').notNull(),
  cost: numeric('cost', { precision: 14, scale: 2 }).notNull(),
  performedBy: text('performed_by').notNull(),
  nextDue: date('next_due'),
  loggedBy: text('logged_by').notNull(),
}, (t) => [
    primaryKey({ columns: [t.assetId, t.maintenanceNo] }),
]);

export const inventoryItems = pgTable('inventory_items', {
  id: text('id').primaryKey(),
  name: text('name').notNull(),
  sku: text('sku').notNull(),
  quantity: integer('quantity').notNull(),
  reorderLevel: integer('reorder_level').notNull(),
  unit: text('unit').notNull(),
  location: text('location').notNull(),
  unitCost: numeric('unit_cost', { precision: 14, scale: 2 }).notNull(),
});

export const inventoryProcurementRequests = pgTable('inventory_procurement_requests', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  title: text('title').notNull(),
  requestedBy: text('requested_by').references((): AnyPgColumn => adminUsers.id),
  requesterName: text('requester_name').notNull(),
  department: text('department').notNull(),
  justification: text('justification').notNull(),
  estimatedCost: numeric('estimated_cost', { precision: 14, scale: 2 }).notNull(),
  budgetId: text('budget_id').references((): AnyPgColumn => financeBudgets.id),
  projectId: text('project_id').references((): AnyPgColumn => projectsProjects.id),
  vendorId: text('vendor_id').references((): AnyPgColumn => inventoryVendors.id),
  neededBy: date('needed_by'),
  status: inventoryProcurementStatusEnum('status').notNull(),
  decidedBy: text('decided_by').references((): AnyPgColumn => adminUsers.id),
  decidedAt: timestamp('decided_at', { withTimezone: true }),
  rejectReason: text('reject_reason'),
  budgetLine: text('budget_line').notNull(),
  costCentre: text('cost_centre').notNull(),
  paymentTerms: text('payment_terms').notNull(),
  createdAt: timestamp('created_at', { withTimezone: true }).notNull().defaultNow(),
  updatedAt: timestamp('updated_at', { withTimezone: true }).notNull().defaultNow(),
  archivedAt: timestamp('archived_at', { withTimezone: true }), // proposed
});

export const inventoryProcurementRequestItems = pgTable('inventory_procurement_request_items', {
  requestId: text('request_id').notNull().references((): AnyPgColumn => inventoryProcurementRequests.id),
  lineNo: integer('line_no').notNull(),
  description: text('description').notNull(),
  spec: text('spec').notNull(),
  kind: text('kind').notNull(),
  category: text('category').notNull(),
  qty: integer('qty').notNull(),
  unitPrice: numeric('unit_price', { precision: 14, scale: 2 }).notNull(),
  assetId: text('asset_id').references((): AnyPgColumn => inventoryAssets.id),
  inventoryItemId: text('inventory_item_id').references((): AnyPgColumn => inventoryItems.id),
}, (t) => [
    primaryKey({ columns: [t.requestId, t.lineNo] }),
]);

export const inventoryProcurementApprovals = pgTable('inventory_procurement_approvals', {
  id: serial('id').primaryKey(),
  requestId: text('request_id').notNull().references((): AnyPgColumn => inventoryProcurementRequests.id),
  actorId: text('actor_id').references((): AnyPgColumn => adminUsers.id),
  actorName: text('actor_name').notNull(),
  action: text('action').notNull(),
  state: text('state').notNull(),
  at: timestamp('at', { withTimezone: true }).notNull(),
});

export const inventoryPurchaseOrders = pgTable('inventory_purchase_orders', {
  id: text('id').primaryKey(),
  code: text('code').notNull().unique(),
  requestId: text('request_id').references((): AnyPgColumn => inventoryProcurementRequests.id),
  vendorId: text('vendor_id').references((): AnyPgColumn => inventoryVendors.id),
  status: inventoryPoStatusEnum('status').notNull(),
  total: numeric('total', { precision: 14, scale: 2 }).notNull(),
  issuedAt: timestamp('issued_at', { withTimezone: true }).notNull(),
  deliveredAt: timestamp('delivered_at', { withTimezone: true }),
  createdBy: text('created_by').references((): AnyPgColumn => adminUsers.id),
  expectedDelivery: date('expected_delivery'),
  paymentTerms: text('payment_terms').notNull(),
  receivedBy: text('received_by').references((): AnyPgColumn => adminUsers.id),
  receiptNote: text('receipt_note'), // proposed
});

export const inventoryPurchaseOrderItems = pgTable('inventory_purchase_order_items', {
  poId: text('po_id').notNull().references((): AnyPgColumn => inventoryPurchaseOrders.id),
  lineNo: integer('line_no').notNull(),
  description: text('description').notNull(),
  kind: text('kind').notNull(),
  category: text('category').notNull(),
  qty: integer('qty').notNull(),
  unitPrice: numeric('unit_price', { precision: 14, scale: 2 }).notNull(),
  inventoryItemId: text('inventory_item_id').references((): AnyPgColumn => inventoryItems.id),
  spec: text('spec').notNull(),
  assetId: text('asset_id').references((): AnyPgColumn => inventoryAssets.id),
}, (t) => [
    primaryKey({ columns: [t.poId, t.lineNo] }),
]);