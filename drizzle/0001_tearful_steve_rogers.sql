CREATE TABLE "admin_notification_reads" (
	"notification_id" uuid NOT NULL,
	"user_id" text NOT NULL,
	"read_at" timestamp with time zone NOT NULL,
	CONSTRAINT "admin_notification_reads_notification_id_user_id_pk" PRIMARY KEY("notification_id","user_id")
);
--> statement-breakpoint
CREATE TABLE "finance_budget_periods" (
	"budget_id" text NOT NULL,
	"period_start" date NOT NULL,
	"planned_amount" numeric(14, 2) NOT NULL,
	CONSTRAINT "finance_budget_periods_budget_id_period_start_pk" PRIMARY KEY("budget_id","period_start")
);
--> statement-breakpoint
CREATE TABLE "finance_invoice_line_sources" (
	"id" serial PRIMARY KEY NOT NULL,
	"invoice_id" text NOT NULL,
	"line_no" integer NOT NULL,
	"source_type" text NOT NULL,
	"source_id" text NOT NULL,
	"source_amount" numeric(14, 2) NOT NULL
);
--> statement-breakpoint
ALTER TABLE "crm_proposals" DROP CONSTRAINT "crm_proposals_deal_version";--> statement-breakpoint
ALTER TABLE "projects_timesheets" DROP CONSTRAINT "projects_timesheets_employee_week";--> statement-breakpoint
ALTER TABLE "admin_audit_logs" DROP CONSTRAINT "admin_audit_logs_user_id_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "admin_automations" DROP CONSTRAINT "admin_automations_created_by_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "admin_kpi_snapshots" DROP CONSTRAINT "admin_kpi_snapshots_report_id_admin_monthly_reports_id_fk";
--> statement-breakpoint
ALTER TABLE "admin_monthly_reports" DROP CONSTRAINT "admin_monthly_reports_created_by_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "admin_notifications" DROP CONSTRAINT "admin_notifications_user_id_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "admin_notifications" DROP CONSTRAINT "admin_notifications_role_id_admin_roles_id_fk";
--> statement-breakpoint
ALTER TABLE "admin_password_resets" DROP CONSTRAINT "admin_password_resets_user_id_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "admin_report_schedules" DROP CONSTRAINT "admin_report_schedules_created_by_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "admin_role_permissions" DROP CONSTRAINT "admin_role_permissions_role_id_admin_roles_id_fk";
--> statement-breakpoint
ALTER TABLE "admin_role_permissions" DROP CONSTRAINT "admin_role_permissions_permission_id_admin_permissions_id_fk";
--> statement-breakpoint
ALTER TABLE "admin_saved_reports" DROP CONSTRAINT "admin_saved_reports_created_by_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "admin_system_settings" DROP CONSTRAINT "admin_system_settings_updated_by_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "crm_client_contacts" DROP CONSTRAINT "crm_client_contacts_client_id_crm_clients_id_fk";
--> statement-breakpoint
ALTER TABLE "crm_client_phones" DROP CONSTRAINT "crm_client_phones_client_id_crm_clients_id_fk";
--> statement-breakpoint
ALTER TABLE "crm_clients" DROP CONSTRAINT "crm_clients_owner_id_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "crm_contracts" DROP CONSTRAINT "crm_contracts_deal_id_crm_deals_id_fk";
--> statement-breakpoint
ALTER TABLE "crm_deals" DROP CONSTRAINT "crm_deals_owner_id_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "crm_interactions" DROP CONSTRAINT "crm_interactions_client_id_crm_clients_id_fk";
--> statement-breakpoint
ALTER TABLE "crm_interactions" DROP CONSTRAINT "crm_interactions_deal_id_crm_deals_id_fk";
--> statement-breakpoint
ALTER TABLE "crm_interactions" DROP CONSTRAINT "crm_interactions_user_id_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "crm_leads" DROP CONSTRAINT "crm_leads_owner_id_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "crm_leads" DROP CONSTRAINT "crm_leads_client_id_crm_clients_id_fk";
--> statement-breakpoint
ALTER TABLE "crm_proposal_items" DROP CONSTRAINT "crm_proposal_items_proposal_id_crm_proposals_id_fk";
--> statement-breakpoint
ALTER TABLE "crm_proposals" DROP CONSTRAINT "crm_proposals_deal_id_crm_deals_id_fk";
--> statement-breakpoint
ALTER TABLE "crm_proposals" DROP CONSTRAINT "crm_proposals_prepared_by_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "finance_budgets" DROP CONSTRAINT "finance_budgets_project_id_projects_projects_id_fk";
--> statement-breakpoint
ALTER TABLE "finance_client_payments" DROP CONSTRAINT "finance_client_payments_payment_id_finance_payments_id_fk";
--> statement-breakpoint
ALTER TABLE "finance_client_payments" DROP CONSTRAINT "finance_client_payments_invoice_id_finance_invoices_id_fk";
--> statement-breakpoint
ALTER TABLE "finance_expenses" DROP CONSTRAINT "finance_expenses_submitted_by_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "finance_expenses" DROP CONSTRAINT "finance_expenses_project_id_projects_projects_id_fk";
--> statement-breakpoint
ALTER TABLE "finance_expenses" DROP CONSTRAINT "finance_expenses_budget_id_finance_budgets_id_fk";
--> statement-breakpoint
ALTER TABLE "finance_expenses" DROP CONSTRAINT "finance_expenses_decided_by_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "finance_invoice_items" DROP CONSTRAINT "finance_invoice_items_invoice_id_finance_invoices_id_fk";
--> statement-breakpoint
ALTER TABLE "finance_invoices" DROP CONSTRAINT "finance_invoices_contract_id_crm_contracts_id_fk";
--> statement-breakpoint
ALTER TABLE "finance_invoices" DROP CONSTRAINT "finance_invoices_project_id_projects_projects_id_fk";
--> statement-breakpoint
ALTER TABLE "finance_invoices" DROP CONSTRAINT "finance_invoices_milestone_id_projects_milestones_id_fk";
--> statement-breakpoint
ALTER TABLE "finance_invoices" DROP CONSTRAINT "finance_invoices_created_by_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "finance_journal_entries" DROP CONSTRAINT "finance_journal_entries_created_by_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "finance_payments" DROP CONSTRAINT "finance_payments_bank_account_id_finance_bank_accounts_id_fk";
--> statement-breakpoint
ALTER TABLE "finance_payments" DROP CONSTRAINT "finance_payments_created_by_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "finance_vendor_payments" DROP CONSTRAINT "finance_vendor_payments_payment_id_finance_payments_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_asset_assignments" DROP CONSTRAINT "inventory_asset_assignments_asset_id_inventory_assets_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_asset_assignments" DROP CONSTRAINT "inventory_asset_assignments_employee_id_projects_employees_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_assets" DROP CONSTRAINT "inventory_assets_vendor_id_inventory_vendors_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_assets" DROP CONSTRAINT "inventory_assets_assigned_to_projects_employees_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_assets" DROP CONSTRAINT "inventory_assets_project_id_projects_projects_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_equipment" DROP CONSTRAINT "inventory_equipment_asset_id_inventory_assets_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_maintenance_records" DROP CONSTRAINT "inventory_maintenance_records_asset_id_inventory_assets_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_procurement_approvals" DROP CONSTRAINT "inventory_procurement_approvals_request_id_inventory_procurement_requests_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_procurement_approvals" DROP CONSTRAINT "inventory_procurement_approvals_actor_id_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_procurement_request_items" DROP CONSTRAINT "inventory_procurement_request_items_request_id_inventory_procurement_requests_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_procurement_request_items" DROP CONSTRAINT "inventory_procurement_request_items_asset_id_inventory_assets_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_procurement_request_items" DROP CONSTRAINT "inventory_procurement_request_items_inventory_item_id_inventory_items_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" DROP CONSTRAINT "inventory_procurement_requests_requested_by_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" DROP CONSTRAINT "inventory_procurement_requests_budget_id_finance_budgets_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" DROP CONSTRAINT "inventory_procurement_requests_project_id_projects_projects_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" DROP CONSTRAINT "inventory_procurement_requests_vendor_id_inventory_vendors_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" DROP CONSTRAINT "inventory_procurement_requests_decided_by_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_purchase_order_items" DROP CONSTRAINT "inventory_purchase_order_items_po_id_inventory_purchase_orders_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_purchase_order_items" DROP CONSTRAINT "inventory_purchase_order_items_inventory_item_id_inventory_items_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_purchase_order_items" DROP CONSTRAINT "inventory_purchase_order_items_asset_id_inventory_assets_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_purchase_orders" DROP CONSTRAINT "inventory_purchase_orders_request_id_inventory_procurement_requests_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_purchase_orders" DROP CONSTRAINT "inventory_purchase_orders_vendor_id_inventory_vendors_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_purchase_orders" DROP CONSTRAINT "inventory_purchase_orders_created_by_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_purchase_orders" DROP CONSTRAINT "inventory_purchase_orders_received_by_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "inventory_software_licences" DROP CONSTRAINT "inventory_software_licences_asset_id_inventory_assets_id_fk";
--> statement-breakpoint
ALTER TABLE "projects_employee_skills" DROP CONSTRAINT "projects_employee_skills_employee_id_projects_employees_id_fk";
--> statement-breakpoint
ALTER TABLE "projects_employees" DROP CONSTRAINT "projects_employees_user_id_admin_users_id_fk";
--> statement-breakpoint
ALTER TABLE "projects_milestones" DROP CONSTRAINT "projects_milestones_project_id_projects_projects_id_fk";
--> statement-breakpoint
ALTER TABLE "projects_projects" DROP CONSTRAINT "projects_projects_contract_id_crm_contracts_id_fk";
--> statement-breakpoint
ALTER TABLE "projects_projects" DROP CONSTRAINT "projects_projects_manager_id_projects_employees_id_fk";
--> statement-breakpoint
ALTER TABLE "projects_resource_allocations" DROP CONSTRAINT "projects_resource_allocations_project_id_projects_projects_id_fk";
--> statement-breakpoint
ALTER TABLE "projects_resource_allocations" DROP CONSTRAINT "projects_resource_allocations_employee_id_projects_employees_id_fk";
--> statement-breakpoint
ALTER TABLE "projects_resource_requests" DROP CONSTRAINT "projects_resource_requests_project_id_projects_projects_id_fk";
--> statement-breakpoint
ALTER TABLE "projects_tasks" DROP CONSTRAINT "projects_tasks_project_id_projects_projects_id_fk";
--> statement-breakpoint
ALTER TABLE "projects_tasks" DROP CONSTRAINT "projects_tasks_milestone_id_projects_milestones_id_fk";
--> statement-breakpoint
ALTER TABLE "projects_tasks" DROP CONSTRAINT "projects_tasks_assignee_id_projects_employees_id_fk";
--> statement-breakpoint
ALTER TABLE "projects_timesheet_entries" DROP CONSTRAINT "projects_timesheet_entries_timesheet_id_projects_timesheets_id_fk";
--> statement-breakpoint
ALTER TABLE "projects_timesheet_entries" DROP CONSTRAINT "projects_timesheet_entries_project_id_projects_projects_id_fk";
--> statement-breakpoint
ALTER TABLE "projects_timesheet_entries" DROP CONSTRAINT "projects_timesheet_entries_task_id_projects_tasks_id_fk";
--> statement-breakpoint
ALTER TABLE "projects_timesheets" DROP CONSTRAINT "projects_timesheets_employee_id_projects_employees_id_fk";
--> statement-breakpoint
ALTER TABLE "projects_timesheets" DROP CONSTRAINT "projects_timesheets_approved_by_admin_users_id_fk";
--> statement-breakpoint
DROP INDEX "admin_audit_logs_created_idx";--> statement-breakpoint
DROP INDEX "admin_audit_logs_module_idx";--> statement-breakpoint
DROP INDEX "admin_audit_logs_record_idx";--> statement-breakpoint
DROP INDEX "admin_audit_logs_user_idx";--> statement-breakpoint
DROP INDEX "admin_notifications_user_idx";--> statement-breakpoint
DROP INDEX "admin_notifications_role_idx";--> statement-breakpoint
DROP INDEX "crm_deals_client_idx";--> statement-breakpoint
DROP INDEX "crm_deals_stage_idx";--> statement-breakpoint
DROP INDEX "crm_deals_owner_idx";--> statement-breakpoint
DROP INDEX "crm_interactions_client_idx";--> statement-breakpoint
DROP INDEX "crm_leads_status_idx";--> statement-breakpoint
DROP INDEX "crm_leads_email_idx";--> statement-breakpoint
DROP INDEX "finance_expenses_status_idx";--> statement-breakpoint
DROP INDEX "finance_expenses_submitter_idx";--> statement-breakpoint
DROP INDEX "finance_expenses_project_idx";--> statement-breakpoint
DROP INDEX "finance_invoices_client_idx";--> statement-breakpoint
DROP INDEX "finance_invoices_project_idx";--> statement-breakpoint
DROP INDEX "finance_invoices_issue_idx";--> statement-breakpoint
DROP INDEX "finance_invoices_due_idx";--> statement-breakpoint
DROP INDEX "finance_journal_entries_date_idx";--> statement-breakpoint
DROP INDEX "inventory_assets_status_idx";--> statement-breakpoint
DROP INDEX "inventory_assets_assigned_idx";--> statement-breakpoint
DROP INDEX "inventory_procurement_status_idx";--> statement-breakpoint
DROP INDEX "inventory_procurement_requester_idx";--> statement-breakpoint
DROP INDEX "projects_milestones_project_idx";--> statement-breakpoint
DROP INDEX "projects_tasks_project_idx";--> statement-breakpoint
DROP INDEX "projects_tasks_assignee_idx";--> statement-breakpoint
ALTER TABLE "projects_timesheet_entries" DROP CONSTRAINT "projects_timesheet_entries_timesheet_id_work_date_project_id_pk";--> statement-breakpoint
ALTER TABLE "admin_audit_logs" ALTER COLUMN "user_name" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_audit_logs" ALTER COLUMN "summary" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_audit_logs" ALTER COLUMN "ip" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_automations" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_automations" ALTER COLUMN "built_in" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_outbox" ALTER COLUMN "body" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_outbox" ALTER COLUMN "kind" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_monthly_reports" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_monthly_reports" ALTER COLUMN "source" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_notifications" ALTER COLUMN "kind" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_notifications" ALTER COLUMN "body" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_permissions" ALTER COLUMN "description" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_report_schedules" ALTER COLUMN "recipients" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_report_schedules" ALTER COLUMN "format" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_report_schedules" ALTER COLUMN "active" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_roles" ALTER COLUMN "description" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_users" ALTER COLUMN "job_title" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_users" ALTER COLUMN "department" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_users" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_users" ALTER COLUMN "failed_attempts" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_users" ALTER COLUMN "two_factor_enabled" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_client_contacts" ALTER COLUMN "role" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_client_contacts" ALTER COLUMN "email" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_client_contacts" ALTER COLUMN "phone" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_client_contacts" ALTER COLUMN "is_primary" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_clients" ALTER COLUMN "legal_name" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_clients" ALTER COLUMN "industry" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_clients" ALTER COLUMN "city" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_clients" ALTER COLUMN "address" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_clients" ALTER COLUMN "contact_name" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_clients" ALTER COLUMN "contact_email" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_clients" ALTER COLUMN "health" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_contracts" ALTER COLUMN "billing_type" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_contracts" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_deals" ALTER COLUMN "probability" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_deals" ALTER COLUMN "stage" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_deals" ALTER COLUMN "source" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_interactions" ALTER COLUMN "occurred_at" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_leads" ALTER COLUMN "contact_title" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_leads" ALTER COLUMN "industry" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_leads" ALTER COLUMN "city" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_leads" ALTER COLUMN "source" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_leads" ALTER COLUMN "score" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_leads" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_leads" ALTER COLUMN "interest" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_leads" ALTER COLUMN "est_value" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_leads" ALTER COLUMN "score_note" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_proposal_items" ALTER COLUMN "type" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_proposal_items" ALTER COLUMN "qty" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_proposal_items" ALTER COLUMN "rate" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_proposals" ALTER COLUMN "version" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_proposals" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_proposals" ALTER COLUMN "billing_type" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_proposals" ALTER COLUMN "discount_pct" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_proposals" ALTER COLUMN "vat_pct" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_proposals" ALTER COLUMN "payment_terms" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "crm_proposals" ALTER COLUMN "total" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_bank_accounts" ALTER COLUMN "balance" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_budgets" ALTER COLUMN "category" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_budgets" ALTER COLUMN "spent" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_expenses" ALTER COLUMN "submitter_name" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_expenses" ALTER COLUMN "merchant" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_expenses" ALTER COLUMN "payment_method" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_expenses" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_expenses" ALTER COLUMN "source_module" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_expenses" ALTER COLUMN "source_ref" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_invoice_items" ALTER COLUMN "note" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_invoice_items" ALTER COLUMN "source" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_invoice_items" ALTER COLUMN "qty" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_invoice_items" ALTER COLUMN "unit" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_invoice_items" ALTER COLUMN "rate" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_invoices" ALTER COLUMN "currency" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_invoices" ALTER COLUMN "subtotal" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_invoices" ALTER COLUMN "discount" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_invoices" ALTER COLUMN "tax_rate" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_invoices" ALTER COLUMN "tax" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_invoices" ALTER COLUMN "total" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_invoices" ALTER COLUMN "paid_amount" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_invoices" ALTER COLUMN "billing_note" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_invoices" ALTER COLUMN "po_reference" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_invoices" ALTER COLUMN "subject" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_invoices" ALTER COLUMN "source_label" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_journal_entries" ALTER COLUMN "source_module" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_journal_entries" ALTER COLUMN "source_ref" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_payments" ALTER COLUMN "method" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_payments" ALTER COLUMN "reference" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_payments" ALTER COLUMN "counterparty" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_payments" ALTER COLUMN "description" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "finance_payments" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_asset_assignments" ALTER COLUMN "condition_out" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_asset_assignments" ALTER COLUMN "notes" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_asset_assignments" ALTER COLUMN "assigned_by" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_assets" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_assets" ALTER COLUMN "purchase_cost" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_assets" ALTER COLUMN "location" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_assets" ALTER COLUMN "location_detail" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_assets" ALTER COLUMN "useful_life_years" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_assets" ALTER COLUMN "registered_by" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_equipment" ALTER COLUMN "serial_no" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_equipment" ALTER COLUMN "brand" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_equipment" ALTER COLUMN "model" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_equipment" ALTER COLUMN "condition" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_equipment" ALTER COLUMN "warranty_note" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_items" ALTER COLUMN "sku" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_items" ALTER COLUMN "quantity" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_items" ALTER COLUMN "reorder_level" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_items" ALTER COLUMN "unit" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_items" ALTER COLUMN "location" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_items" ALTER COLUMN "unit_cost" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_maintenance_records" ALTER COLUMN "type" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_maintenance_records" ALTER COLUMN "description" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_maintenance_records" ALTER COLUMN "cost" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_maintenance_records" ALTER COLUMN "performed_by" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_maintenance_records" ALTER COLUMN "logged_by" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_procurement_approvals" ALTER COLUMN "state" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_procurement_approvals" ALTER COLUMN "at" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_procurement_request_items" ALTER COLUMN "spec" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_procurement_request_items" ALTER COLUMN "kind" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_procurement_request_items" ALTER COLUMN "category" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_procurement_request_items" ALTER COLUMN "qty" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_procurement_request_items" ALTER COLUMN "unit_price" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ALTER COLUMN "requester_name" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ALTER COLUMN "department" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ALTER COLUMN "justification" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ALTER COLUMN "budget_line" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ALTER COLUMN "cost_centre" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ALTER COLUMN "payment_terms" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_purchase_order_items" ALTER COLUMN "kind" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_purchase_order_items" ALTER COLUMN "category" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_purchase_order_items" ALTER COLUMN "qty" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_purchase_order_items" ALTER COLUMN "unit_price" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_purchase_order_items" ALTER COLUMN "spec" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_purchase_orders" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_purchase_orders" ALTER COLUMN "total" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_purchase_orders" ALTER COLUMN "issued_at" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_purchase_orders" ALTER COLUMN "payment_terms" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_software_licences" ALTER COLUMN "licence_key" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_software_licences" ALTER COLUMN "licence_type" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_software_licences" ALTER COLUMN "seats_total" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_software_licences" ALTER COLUMN "seats_used" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_software_licences" ALTER COLUMN "renewal_cost" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_vendors" ALTER COLUMN "contact_name" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_vendors" ALTER COLUMN "email" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_vendors" ALTER COLUMN "phone" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "inventory_vendors" ALTER COLUMN "rating" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_employees" ALTER COLUMN "title" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_employees" ALTER COLUMN "department" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_employees" ALTER COLUMN "cost_rate" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_employees" ALTER COLUMN "weekly_capacity" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_milestones" ALTER COLUMN "amount" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_milestones" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_milestones" ALTER COLUMN "position" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_milestones" ALTER COLUMN "auto_bill" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_projects" ALTER COLUMN "budget" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_projects" ALTER COLUMN "actual_cost" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_projects" ALTER COLUMN "billing_type" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_projects" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_projects" ALTER COLUMN "health" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_projects" ALTER COLUMN "billing_rate" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_resource_allocations" ALTER COLUMN "role" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_resource_requests" ALTER COLUMN "priority" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_resource_requests" ALTER COLUMN "note" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_resource_requests" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_tasks" ALTER COLUMN "description" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_tasks" ALTER COLUMN "category" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_tasks" ALTER COLUMN "priority" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_tasks" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_tasks" ALTER COLUMN "estimate_hours" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_tasks" ALTER COLUMN "logged_hours" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_tasks" ALTER COLUMN "checklist" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_tasks" ALTER COLUMN "position" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_timesheet_entries" ALTER COLUMN "hours" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_timesheets" ALTER COLUMN "status" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_timesheets" ALTER COLUMN "labour_cost" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "projects_timesheets" ALTER COLUMN "sent_to_finance" DROP DEFAULT;--> statement-breakpoint
ALTER TABLE "admin_audit_logs" ADD COLUMN "context" jsonb;--> statement-breakpoint
ALTER TABLE "finance_expenses" ADD COLUMN "cost_centre" text;--> statement-breakpoint
ALTER TABLE "finance_invoices" ADD COLUMN "payment_terms" text;--> statement-breakpoint
ALTER TABLE "finance_invoices" ADD COLUMN "billing_snapshot" jsonb;--> statement-breakpoint
ALTER TABLE "inventory_assets" ADD COLUMN "book_value_override" numeric(14, 2);--> statement-breakpoint
ALTER TABLE "inventory_assets" ADD COLUMN "book_value_as_of" date;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ADD COLUMN "archived_at" timestamp with time zone;--> statement-breakpoint
ALTER TABLE "inventory_purchase_orders" ADD COLUMN "receipt_note" text;--> statement-breakpoint
ALTER TABLE "projects_timesheet_entries" ADD COLUMN "id" serial PRIMARY KEY NOT NULL;--> statement-breakpoint
ALTER TABLE "admin_notification_reads" ADD CONSTRAINT "admin_notification_reads_notification_id_admin_notifications_id_fk" FOREIGN KEY ("notification_id") REFERENCES "public"."admin_notifications"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_notification_reads" ADD CONSTRAINT "admin_notification_reads_user_id_admin_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_budget_periods" ADD CONSTRAINT "finance_budget_periods_budget_id_finance_budgets_id_fk" FOREIGN KEY ("budget_id") REFERENCES "public"."finance_budgets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_invoice_line_sources" ADD CONSTRAINT "finance_invoice_line_sources_item_fk" FOREIGN KEY ("invoice_id","line_no") REFERENCES "public"."finance_invoice_items"("invoice_id","line_no") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_audit_logs" ADD CONSTRAINT "admin_audit_logs_user_id_admin_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_automations" ADD CONSTRAINT "admin_automations_created_by_admin_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_kpi_snapshots" ADD CONSTRAINT "admin_kpi_snapshots_report_id_admin_monthly_reports_id_fk" FOREIGN KEY ("report_id") REFERENCES "public"."admin_monthly_reports"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_monthly_reports" ADD CONSTRAINT "admin_monthly_reports_created_by_admin_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_notifications" ADD CONSTRAINT "admin_notifications_user_id_admin_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_notifications" ADD CONSTRAINT "admin_notifications_role_id_admin_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."admin_roles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_password_resets" ADD CONSTRAINT "admin_password_resets_user_id_admin_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_report_schedules" ADD CONSTRAINT "admin_report_schedules_created_by_admin_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_role_permissions" ADD CONSTRAINT "admin_role_permissions_role_id_admin_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."admin_roles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_role_permissions" ADD CONSTRAINT "admin_role_permissions_permission_id_admin_permissions_id_fk" FOREIGN KEY ("permission_id") REFERENCES "public"."admin_permissions"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_saved_reports" ADD CONSTRAINT "admin_saved_reports_created_by_admin_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_system_settings" ADD CONSTRAINT "admin_system_settings_updated_by_admin_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_client_contacts" ADD CONSTRAINT "crm_client_contacts_client_id_crm_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."crm_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_client_phones" ADD CONSTRAINT "crm_client_phones_client_id_crm_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."crm_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_clients" ADD CONSTRAINT "crm_clients_owner_id_admin_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_contracts" ADD CONSTRAINT "crm_contracts_deal_id_crm_deals_id_fk" FOREIGN KEY ("deal_id") REFERENCES "public"."crm_deals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_deals" ADD CONSTRAINT "crm_deals_owner_id_admin_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_interactions" ADD CONSTRAINT "crm_interactions_client_id_crm_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."crm_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_interactions" ADD CONSTRAINT "crm_interactions_deal_id_crm_deals_id_fk" FOREIGN KEY ("deal_id") REFERENCES "public"."crm_deals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_interactions" ADD CONSTRAINT "crm_interactions_user_id_admin_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_leads" ADD CONSTRAINT "crm_leads_deal_id_crm_deals_id_fk" FOREIGN KEY ("deal_id") REFERENCES "public"."crm_deals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_leads" ADD CONSTRAINT "crm_leads_owner_id_admin_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_leads" ADD CONSTRAINT "crm_leads_client_id_crm_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."crm_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_proposal_items" ADD CONSTRAINT "crm_proposal_items_proposal_id_crm_proposals_id_fk" FOREIGN KEY ("proposal_id") REFERENCES "public"."crm_proposals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_proposals" ADD CONSTRAINT "crm_proposals_deal_id_crm_deals_id_fk" FOREIGN KEY ("deal_id") REFERENCES "public"."crm_deals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_proposals" ADD CONSTRAINT "crm_proposals_prepared_by_admin_users_id_fk" FOREIGN KEY ("prepared_by") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_budgets" ADD CONSTRAINT "finance_budgets_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_client_payments" ADD CONSTRAINT "finance_client_payments_payment_id_finance_payments_id_fk" FOREIGN KEY ("payment_id") REFERENCES "public"."finance_payments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_client_payments" ADD CONSTRAINT "finance_client_payments_invoice_id_finance_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."finance_invoices"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_expenses" ADD CONSTRAINT "finance_expenses_submitted_by_admin_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_expenses" ADD CONSTRAINT "finance_expenses_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_expenses" ADD CONSTRAINT "finance_expenses_budget_id_finance_budgets_id_fk" FOREIGN KEY ("budget_id") REFERENCES "public"."finance_budgets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_expenses" ADD CONSTRAINT "finance_expenses_decided_by_admin_users_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_invoice_items" ADD CONSTRAINT "finance_invoice_items_invoice_id_finance_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."finance_invoices"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_invoices" ADD CONSTRAINT "finance_invoices_contract_id_crm_contracts_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."crm_contracts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_invoices" ADD CONSTRAINT "finance_invoices_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_invoices" ADD CONSTRAINT "finance_invoices_milestone_id_projects_milestones_id_fk" FOREIGN KEY ("milestone_id") REFERENCES "public"."projects_milestones"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_invoices" ADD CONSTRAINT "finance_invoices_created_by_admin_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_journal_entries" ADD CONSTRAINT "finance_journal_entries_created_by_admin_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_payments" ADD CONSTRAINT "finance_payments_bank_account_id_finance_bank_accounts_id_fk" FOREIGN KEY ("bank_account_id") REFERENCES "public"."finance_bank_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_payments" ADD CONSTRAINT "finance_payments_created_by_admin_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_vendor_payments" ADD CONSTRAINT "finance_vendor_payments_purchase_order_id_inventory_purchase_orders_id_fk" FOREIGN KEY ("purchase_order_id") REFERENCES "public"."inventory_purchase_orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_vendor_payments" ADD CONSTRAINT "finance_vendor_payments_payment_id_finance_payments_id_fk" FOREIGN KEY ("payment_id") REFERENCES "public"."finance_payments"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_asset_assignments" ADD CONSTRAINT "inventory_asset_assignments_asset_id_inventory_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."inventory_assets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_asset_assignments" ADD CONSTRAINT "inventory_asset_assignments_employee_id_projects_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."projects_employees"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_assets" ADD CONSTRAINT "inventory_assets_purchase_order_id_inventory_purchase_orders_id_fk" FOREIGN KEY ("purchase_order_id") REFERENCES "public"."inventory_purchase_orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_assets" ADD CONSTRAINT "inventory_assets_vendor_id_inventory_vendors_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."inventory_vendors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_assets" ADD CONSTRAINT "inventory_assets_assigned_to_projects_employees_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."projects_employees"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_assets" ADD CONSTRAINT "inventory_assets_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_equipment" ADD CONSTRAINT "inventory_equipment_asset_id_inventory_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."inventory_assets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_maintenance_records" ADD CONSTRAINT "inventory_maintenance_records_asset_id_inventory_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."inventory_assets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_approvals" ADD CONSTRAINT "inventory_procurement_approvals_request_id_inventory_procurement_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."inventory_procurement_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_approvals" ADD CONSTRAINT "inventory_procurement_approvals_actor_id_admin_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_request_items" ADD CONSTRAINT "inventory_procurement_request_items_request_id_inventory_procurement_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."inventory_procurement_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_request_items" ADD CONSTRAINT "inventory_procurement_request_items_asset_id_inventory_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."inventory_assets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_request_items" ADD CONSTRAINT "inventory_procurement_request_items_inventory_item_id_inventory_items_id_fk" FOREIGN KEY ("inventory_item_id") REFERENCES "public"."inventory_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ADD CONSTRAINT "inventory_procurement_requests_requested_by_admin_users_id_fk" FOREIGN KEY ("requested_by") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ADD CONSTRAINT "inventory_procurement_requests_budget_id_finance_budgets_id_fk" FOREIGN KEY ("budget_id") REFERENCES "public"."finance_budgets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ADD CONSTRAINT "inventory_procurement_requests_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ADD CONSTRAINT "inventory_procurement_requests_vendor_id_inventory_vendors_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."inventory_vendors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ADD CONSTRAINT "inventory_procurement_requests_decided_by_admin_users_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_purchase_order_items" ADD CONSTRAINT "inventory_purchase_order_items_po_id_inventory_purchase_orders_id_fk" FOREIGN KEY ("po_id") REFERENCES "public"."inventory_purchase_orders"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_purchase_order_items" ADD CONSTRAINT "inventory_purchase_order_items_inventory_item_id_inventory_items_id_fk" FOREIGN KEY ("inventory_item_id") REFERENCES "public"."inventory_items"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_purchase_order_items" ADD CONSTRAINT "inventory_purchase_order_items_asset_id_inventory_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."inventory_assets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_purchase_orders" ADD CONSTRAINT "inventory_purchase_orders_request_id_inventory_procurement_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."inventory_procurement_requests"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_purchase_orders" ADD CONSTRAINT "inventory_purchase_orders_vendor_id_inventory_vendors_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."inventory_vendors"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_purchase_orders" ADD CONSTRAINT "inventory_purchase_orders_created_by_admin_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_purchase_orders" ADD CONSTRAINT "inventory_purchase_orders_received_by_admin_users_id_fk" FOREIGN KEY ("received_by") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_software_licences" ADD CONSTRAINT "inventory_software_licences_asset_id_inventory_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."inventory_assets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_employee_skills" ADD CONSTRAINT "projects_employee_skills_employee_id_projects_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."projects_employees"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_employees" ADD CONSTRAINT "projects_employees_user_id_admin_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_milestones" ADD CONSTRAINT "projects_milestones_invoice_id_finance_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."finance_invoices"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_milestones" ADD CONSTRAINT "projects_milestones_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_projects" ADD CONSTRAINT "projects_projects_deal_id_crm_deals_id_fk" FOREIGN KEY ("deal_id") REFERENCES "public"."crm_deals"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_projects" ADD CONSTRAINT "projects_projects_contract_id_crm_contracts_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."crm_contracts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_projects" ADD CONSTRAINT "projects_projects_manager_id_projects_employees_id_fk" FOREIGN KEY ("manager_id") REFERENCES "public"."projects_employees"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_resource_allocations" ADD CONSTRAINT "projects_resource_allocations_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_resource_allocations" ADD CONSTRAINT "projects_resource_allocations_employee_id_projects_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."projects_employees"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_resource_requests" ADD CONSTRAINT "projects_resource_requests_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_tasks" ADD CONSTRAINT "projects_tasks_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_tasks" ADD CONSTRAINT "projects_tasks_milestone_id_projects_milestones_id_fk" FOREIGN KEY ("milestone_id") REFERENCES "public"."projects_milestones"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_tasks" ADD CONSTRAINT "projects_tasks_assignee_id_projects_employees_id_fk" FOREIGN KEY ("assignee_id") REFERENCES "public"."projects_employees"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_timesheet_entries" ADD CONSTRAINT "projects_timesheet_entries_timesheet_id_projects_timesheets_id_fk" FOREIGN KEY ("timesheet_id") REFERENCES "public"."projects_timesheets"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_timesheet_entries" ADD CONSTRAINT "projects_timesheet_entries_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_timesheet_entries" ADD CONSTRAINT "projects_timesheet_entries_task_id_projects_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."projects_tasks"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_timesheets" ADD CONSTRAINT "projects_timesheets_employee_id_projects_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."projects_employees"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_timesheets" ADD CONSTRAINT "projects_timesheets_approved_by_admin_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."admin_users"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "projects_timesheet_entries_sheet_date_project_idx" ON "projects_timesheet_entries" USING btree ("timesheet_id","work_date","project_id");--> statement-breakpoint
ALTER TABLE "crm_proposals" ADD CONSTRAINT "crm_proposals_deal_id_version_unique" UNIQUE("deal_id","version");--> statement-breakpoint
ALTER TABLE "projects_timesheets" ADD CONSTRAINT "projects_timesheets_employee_id_week_start_unique" UNIQUE("employee_id","week_start");