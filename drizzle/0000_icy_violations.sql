CREATE TYPE "public"."admin_notification_kind" AS ENUM('approval', 'alert', 'mention', 'info');--> statement-breakpoint
CREATE TYPE "public"."admin_report_status" AS ENUM('Generating', 'Ready', 'Failed');--> statement-breakpoint
CREATE TYPE "public"."admin_user_status" AS ENUM('Active', 'Invited', 'Locked', 'Inactive');--> statement-breakpoint
CREATE TYPE "public"."crm_billing_type" AS ENUM('Fixed', 'Milestone', 'Retainer', 'Time & materials');--> statement-breakpoint
CREATE TYPE "public"."crm_client_health" AS ENUM('Healthy', 'Needs attention', 'At risk');--> statement-breakpoint
CREATE TYPE "public"."crm_contract_status" AS ENUM('Draft', 'Awaiting signature', 'Signed', 'Expired');--> statement-breakpoint
CREATE TYPE "public"."crm_deal_stage" AS ENUM('Lead', 'Qualified', 'Proposal', 'Negotiation', 'Won', 'Lost');--> statement-breakpoint
CREATE TYPE "public"."crm_interaction_type" AS ENUM('Call', 'Email', 'Meeting', 'Note');--> statement-breakpoint
CREATE TYPE "public"."crm_lead_status" AS ENUM('New', 'Contacted', 'Qualified', 'Unqualified', 'Converted');--> statement-breakpoint
CREATE TYPE "public"."crm_proposal_status" AS ENUM('Draft', 'Sent', 'Accepted', 'Rejected', 'Expired');--> statement-breakpoint
CREATE TYPE "public"."finance_account_type" AS ENUM('Asset', 'Liability', 'Equity', 'Revenue', 'Expense');--> statement-breakpoint
CREATE TYPE "public"."finance_budget_category" AS ENUM('Department', 'Project');--> statement-breakpoint
CREATE TYPE "public"."finance_expense_status" AS ENUM('Pending', 'Approved', 'Rejected', 'Reimbursed', 'Draft');--> statement-breakpoint
CREATE TYPE "public"."finance_payment_kind" AS ENUM('Client', 'Vendor');--> statement-breakpoint
CREATE TYPE "public"."finance_payment_status" AS ENUM('Reconciled', 'Unmatched', 'Pending');--> statement-breakpoint
CREATE TYPE "public"."inventory_asset_kind" AS ENUM('Equipment', 'Licence');--> statement-breakpoint
CREATE TYPE "public"."inventory_asset_status" AS ENUM('Available', 'In use', 'Maintenance', 'Retired');--> statement-breakpoint
CREATE TYPE "public"."inventory_po_status" AS ENUM('Issued', 'Delivered', 'Cancelled');--> statement-breakpoint
CREATE TYPE "public"."inventory_procurement_status" AS ENUM('Requested', 'Finance approval', 'PO issued', 'Received', 'Rejected');--> statement-breakpoint
CREATE TYPE "public"."projects_milestone_status" AS ENUM('Upcoming', 'In progress', 'Completed', 'Billed');--> statement-breakpoint
CREATE TYPE "public"."projects_health" AS ENUM('On track', 'At risk', 'Critical');--> statement-breakpoint
CREATE TYPE "public"."projects_project_status" AS ENUM('Active', 'On hold', 'Completed');--> statement-breakpoint
CREATE TYPE "public"."projects_task_priority" AS ENUM('High', 'Medium', 'Low');--> statement-breakpoint
CREATE TYPE "public"."projects_task_status" AS ENUM('To Do', 'In Progress', 'In Review', 'Done');--> statement-breakpoint
CREATE TYPE "public"."projects_timesheet_status" AS ENUM('Draft', 'Submitted', 'Approved', 'Rejected');--> statement-breakpoint
CREATE TABLE "admin_audit_logs" (
	"id" serial PRIMARY KEY NOT NULL,
	"user_id" text,
	"user_name" text DEFAULT 'System' NOT NULL,
	"action" text NOT NULL,
	"module" text NOT NULL,
	"record_type" text NOT NULL,
	"record_id" text NOT NULL,
	"summary" text DEFAULT '' NOT NULL,
	"old_values" jsonb,
	"new_values" jsonb,
	"ip" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_automations" (
	"id" text PRIMARY KEY NOT NULL,
	"trigger" text NOT NULL,
	"from_module" text NOT NULL,
	"to_module" text NOT NULL,
	"action" text NOT NULL,
	"status" text DEFAULT 'Active' NOT NULL,
	"match_record_type" text,
	"match_action" text,
	"match_summary" text,
	"built_in" integer DEFAULT 0 NOT NULL,
	"created_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_kpi_snapshots" (
	"report_id" text NOT NULL,
	"metric_name" text NOT NULL,
	"value" numeric(14, 2) NOT NULL,
	CONSTRAINT "admin_kpi_snapshots_report_id_metric_name_pk" PRIMARY KEY("report_id","metric_name")
);
--> statement-breakpoint
CREATE TABLE "admin_outbox" (
	"id" serial PRIMARY KEY NOT NULL,
	"to_address" text NOT NULL,
	"subject" text NOT NULL,
	"body" text DEFAULT '' NOT NULL,
	"link" text,
	"kind" text DEFAULT 'general' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_monthly_reports" (
	"id" text PRIMARY KEY NOT NULL,
	"month" text NOT NULL,
	"status" "admin_report_status" DEFAULT 'Generating' NOT NULL,
	"source" text DEFAULT 'llm' NOT NULL,
	"content" jsonb,
	"generated_at" timestamp with time zone,
	"created_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_notifications" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" text,
	"role_id" text,
	"module" text NOT NULL,
	"kind" "admin_notification_kind" DEFAULT 'info' NOT NULL,
	"title" text NOT NULL,
	"body" text DEFAULT '' NOT NULL,
	"href" text,
	"action_label" text,
	"read_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_password_resets" (
	"token" text PRIMARY KEY NOT NULL,
	"user_id" text NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	"used_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_permissions" (
	"id" text PRIMARY KEY NOT NULL,
	"module" text NOT NULL,
	"action" text NOT NULL,
	"description" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_report_schedules" (
	"id" serial PRIMARY KEY NOT NULL,
	"report" text NOT NULL,
	"template_id" text NOT NULL,
	"frequency" text NOT NULL,
	"recipients" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"format" text DEFAULT 'PDF' NOT NULL,
	"next_run_at" timestamp with time zone NOT NULL,
	"last_run_at" timestamp with time zone,
	"active" integer DEFAULT 1 NOT NULL,
	"created_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_role_permissions" (
	"role_id" text NOT NULL,
	"permission_id" text NOT NULL,
	CONSTRAINT "admin_role_permissions_role_id_permission_id_pk" PRIMARY KEY("role_id","permission_id")
);
--> statement-breakpoint
CREATE TABLE "admin_roles" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_saved_reports" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"config" jsonb NOT NULL,
	"created_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_system_settings" (
	"key" text PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL,
	"updated_by" text,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "admin_users" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"email" text NOT NULL,
	"password_hash" text NOT NULL,
	"role_id" text NOT NULL,
	"job_title" text DEFAULT '' NOT NULL,
	"department" text DEFAULT '' NOT NULL,
	"status" "admin_user_status" DEFAULT 'Active' NOT NULL,
	"failed_attempts" integer DEFAULT 0 NOT NULL,
	"locked_at" timestamp with time zone,
	"last_login_at" timestamp with time zone,
	"two_factor_enabled" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "admin_users_email_unique" UNIQUE("email")
);
--> statement-breakpoint
CREATE TABLE "crm_client_contacts" (
	"id" serial PRIMARY KEY NOT NULL,
	"client_id" text NOT NULL,
	"name" text NOT NULL,
	"role" text DEFAULT '' NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"is_primary" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crm_client_phones" (
	"client_id" text NOT NULL,
	"phone_no" text NOT NULL,
	CONSTRAINT "crm_client_phones_client_id_phone_no_pk" PRIMARY KEY("client_id","phone_no")
);
--> statement-breakpoint
CREATE TABLE "crm_clients" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"legal_name" text DEFAULT '' NOT NULL,
	"industry" text DEFAULT '' NOT NULL,
	"city" text DEFAULT '' NOT NULL,
	"address" text DEFAULT '' NOT NULL,
	"contact_name" text DEFAULT '' NOT NULL,
	"contact_email" text DEFAULT '' NOT NULL,
	"owner_id" text,
	"customer_since" integer,
	"health" "crm_client_health" DEFAULT 'Healthy' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crm_contracts" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"deal_id" text,
	"client_id" text NOT NULL,
	"title" text NOT NULL,
	"value" numeric(14, 2) NOT NULL,
	"billing_type" "crm_billing_type" DEFAULT 'Milestone' NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"status" "crm_contract_status" DEFAULT 'Draft' NOT NULL,
	"signed_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "crm_contracts_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "crm_deals" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"client_id" text NOT NULL,
	"title" text NOT NULL,
	"value" numeric(14, 2) NOT NULL,
	"probability" integer DEFAULT 10 NOT NULL,
	"stage" "crm_deal_stage" DEFAULT 'Lead' NOT NULL,
	"owner_id" text,
	"expected_close" date,
	"source" text DEFAULT '' NOT NULL,
	"won_at" timestamp with time zone,
	"lost_at" timestamp with time zone,
	"lost_reason" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "crm_deals_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "crm_interactions" (
	"id" serial PRIMARY KEY NOT NULL,
	"client_id" text NOT NULL,
	"deal_id" text,
	"user_id" text,
	"type" "crm_interaction_type" NOT NULL,
	"summary" text NOT NULL,
	"occurred_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crm_leads" (
	"id" text PRIMARY KEY NOT NULL,
	"company" text NOT NULL,
	"contact" text NOT NULL,
	"contact_title" text DEFAULT '' NOT NULL,
	"email" text NOT NULL,
	"industry" text DEFAULT '' NOT NULL,
	"city" text DEFAULT '' NOT NULL,
	"source" text DEFAULT 'Website' NOT NULL,
	"owner_id" text,
	"score" integer DEFAULT 50 NOT NULL,
	"status" "crm_lead_status" DEFAULT 'New' NOT NULL,
	"interest" text DEFAULT '' NOT NULL,
	"est_value" numeric(14, 2) DEFAULT 0 NOT NULL,
	"score_note" text DEFAULT '' NOT NULL,
	"disqualify_reason" text,
	"client_id" text,
	"deal_id" text,
	"last_activity_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "crm_proposal_items" (
	"proposal_id" text NOT NULL,
	"line_no" integer NOT NULL,
	"description" text NOT NULL,
	"type" text DEFAULT 'Service' NOT NULL,
	"qty" numeric(14, 2) DEFAULT 1 NOT NULL,
	"rate" numeric(14, 2) DEFAULT 0 NOT NULL,
	CONSTRAINT "crm_proposal_items_proposal_id_line_no_pk" PRIMARY KEY("proposal_id","line_no")
);
--> statement-breakpoint
CREATE TABLE "crm_proposals" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"deal_id" text NOT NULL,
	"version" integer DEFAULT 1 NOT NULL,
	"title" text NOT NULL,
	"status" "crm_proposal_status" DEFAULT 'Draft' NOT NULL,
	"valid_until" date,
	"billing_type" text DEFAULT '' NOT NULL,
	"discount_pct" numeric(14, 2) DEFAULT 0 NOT NULL,
	"vat_pct" numeric(14, 2) DEFAULT 18 NOT NULL,
	"payment_terms" text DEFAULT '' NOT NULL,
	"total" numeric(14, 2) DEFAULT 0 NOT NULL,
	"prepared_by" text,
	"sent_at" timestamp with time zone,
	"decided_at" timestamp with time zone,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "crm_proposals_deal_version" UNIQUE("deal_id","version")
);
--> statement-breakpoint
CREATE TABLE "finance_accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"type" "finance_account_type" NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "finance_bank_accounts" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"bank" text NOT NULL,
	"number_masked" text NOT NULL,
	"balance" numeric(14, 2) DEFAULT 0 NOT NULL,
	"account_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "finance_budgets" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"category" "finance_budget_category" DEFAULT 'Department' NOT NULL,
	"department" text,
	"project_id" text,
	"fiscal_year" integer NOT NULL,
	"allocated" numeric(14, 2) NOT NULL,
	"spent" numeric(14, 2) DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "finance_client_payments" (
	"payment_id" text PRIMARY KEY NOT NULL,
	"invoice_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "finance_expenses" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"submitted_by" text,
	"submitter_name" text DEFAULT '' NOT NULL,
	"category" text NOT NULL,
	"description" text NOT NULL,
	"merchant" text DEFAULT '' NOT NULL,
	"expense_date" date NOT NULL,
	"amount" numeric(14, 2) NOT NULL,
	"payment_method" text DEFAULT 'Personal card (reimbursable)' NOT NULL,
	"project_id" text,
	"budget_id" text,
	"receipt_name" text,
	"receipt_size" integer,
	"receipt_file" text,
	"reimbursed_at" timestamp with time zone,
	"status" "finance_expense_status" DEFAULT 'Pending' NOT NULL,
	"source_module" text DEFAULT 'Finance' NOT NULL,
	"source_ref" text DEFAULT '' NOT NULL,
	"decided_by" text,
	"decided_at" timestamp with time zone,
	"decision_note" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "finance_expenses_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "finance_invoice_items" (
	"invoice_id" text NOT NULL,
	"line_no" integer NOT NULL,
	"description" text NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"source" text DEFAULT 'Manual' NOT NULL,
	"qty" numeric(14, 2) DEFAULT 1 NOT NULL,
	"unit" text DEFAULT '' NOT NULL,
	"rate" numeric(14, 2) DEFAULT 0 NOT NULL,
	CONSTRAINT "finance_invoice_items_invoice_id_line_no_pk" PRIMARY KEY("invoice_id","line_no")
);
--> statement-breakpoint
CREATE TABLE "finance_invoices" (
	"id" text PRIMARY KEY NOT NULL,
	"number" text NOT NULL,
	"client_id" text NOT NULL,
	"contract_id" text,
	"project_id" text,
	"milestone_id" text,
	"issue_date" date NOT NULL,
	"due_date" date,
	"currency" text DEFAULT 'LKR' NOT NULL,
	"subtotal" numeric(14, 2) DEFAULT 0 NOT NULL,
	"discount" numeric(14, 2) DEFAULT 0 NOT NULL,
	"tax_rate" numeric(14, 2) DEFAULT 18 NOT NULL,
	"tax" numeric(14, 2) DEFAULT 0 NOT NULL,
	"total" numeric(14, 2) DEFAULT 0 NOT NULL,
	"paid_amount" numeric(14, 2) DEFAULT 0 NOT NULL,
	"billing_note" text DEFAULT '' NOT NULL,
	"po_reference" text DEFAULT '' NOT NULL,
	"subject" text DEFAULT '' NOT NULL,
	"source_label" text DEFAULT '' NOT NULL,
	"sent_at" timestamp with time zone,
	"reminded_at" timestamp with time zone,
	"cancelled_at" timestamp with time zone,
	"created_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "finance_invoices_number_unique" UNIQUE("number")
);
--> statement-breakpoint
CREATE TABLE "finance_journal_entries" (
	"id" serial PRIMARY KEY NOT NULL,
	"entry_date" date NOT NULL,
	"description" text NOT NULL,
	"debit_account_id" text NOT NULL,
	"credit_account_id" text NOT NULL,
	"amount" numeric(14, 2) NOT NULL,
	"source_module" text DEFAULT 'Finance' NOT NULL,
	"source_ref" text DEFAULT '' NOT NULL,
	"created_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "finance_payments" (
	"id" text PRIMARY KEY NOT NULL,
	"kind" "finance_payment_kind" NOT NULL,
	"payment_date" date NOT NULL,
	"amount" numeric(14, 2) NOT NULL,
	"method" text DEFAULT 'Bank transfer' NOT NULL,
	"reference" text DEFAULT '' NOT NULL,
	"bank_account_id" text,
	"counterparty" text DEFAULT '' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"status" "finance_payment_status" DEFAULT 'Reconciled' NOT NULL,
	"created_by" text,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "finance_vendor_payments" (
	"payment_id" text PRIMARY KEY NOT NULL,
	"purchase_order_id" text NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inventory_asset_assignments" (
	"id" serial PRIMARY KEY NOT NULL,
	"asset_id" text NOT NULL,
	"employee_id" text NOT NULL,
	"assigned_at" date NOT NULL,
	"returned_at" date,
	"condition_out" text DEFAULT 'Good' NOT NULL,
	"condition_in" text,
	"notes" text DEFAULT '' NOT NULL,
	"assigned_by" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inventory_assets" (
	"id" text PRIMARY KEY NOT NULL,
	"tag" text NOT NULL,
	"name" text NOT NULL,
	"kind" "inventory_asset_kind" NOT NULL,
	"category" text NOT NULL,
	"status" "inventory_asset_status" DEFAULT 'Available' NOT NULL,
	"vendor_id" text,
	"purchase_date" date,
	"purchase_cost" numeric(14, 2) DEFAULT 0 NOT NULL,
	"location" text DEFAULT 'Head office' NOT NULL,
	"assigned_to" text,
	"purchase_order_id" text,
	"location_detail" text DEFAULT '' NOT NULL,
	"useful_life_years" integer DEFAULT 3 NOT NULL,
	"project_id" text,
	"custodian" text,
	"registered_by" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "inventory_assets_tag_unique" UNIQUE("tag")
);
--> statement-breakpoint
CREATE TABLE "inventory_equipment" (
	"asset_id" text PRIMARY KEY NOT NULL,
	"serial_no" text DEFAULT '' NOT NULL,
	"brand" text DEFAULT '' NOT NULL,
	"model" text DEFAULT '' NOT NULL,
	"condition" text DEFAULT 'Good' NOT NULL,
	"warranty_until" date,
	"warranty_note" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inventory_items" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"sku" text DEFAULT '' NOT NULL,
	"quantity" integer DEFAULT 0 NOT NULL,
	"reorder_level" integer DEFAULT 0 NOT NULL,
	"unit" text DEFAULT 'pcs' NOT NULL,
	"location" text DEFAULT 'Store room' NOT NULL,
	"unit_cost" numeric(14, 2) DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inventory_maintenance_records" (
	"asset_id" text NOT NULL,
	"maintenance_no" integer NOT NULL,
	"performed_on" date NOT NULL,
	"type" text DEFAULT 'Service' NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"cost" numeric(14, 2) DEFAULT 0 NOT NULL,
	"performed_by" text DEFAULT '' NOT NULL,
	"next_due" date,
	"logged_by" text DEFAULT '' NOT NULL,
	CONSTRAINT "inventory_maintenance_records_asset_id_maintenance_no_pk" PRIMARY KEY("asset_id","maintenance_no")
);
--> statement-breakpoint
CREATE TABLE "inventory_procurement_approvals" (
	"id" serial PRIMARY KEY NOT NULL,
	"request_id" text NOT NULL,
	"actor_id" text,
	"actor_name" text NOT NULL,
	"action" text NOT NULL,
	"state" text DEFAULT 'done' NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "inventory_procurement_request_items" (
	"request_id" text NOT NULL,
	"line_no" integer NOT NULL,
	"description" text NOT NULL,
	"spec" text DEFAULT '' NOT NULL,
	"kind" text DEFAULT 'Equipment' NOT NULL,
	"category" text DEFAULT '' NOT NULL,
	"qty" integer DEFAULT 1 NOT NULL,
	"unit_price" numeric(14, 2) DEFAULT 0 NOT NULL,
	"asset_id" text,
	"inventory_item_id" text,
	CONSTRAINT "inventory_procurement_request_items_request_id_line_no_pk" PRIMARY KEY("request_id","line_no")
);
--> statement-breakpoint
CREATE TABLE "inventory_procurement_requests" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"title" text NOT NULL,
	"requested_by" text,
	"requester_name" text DEFAULT '' NOT NULL,
	"department" text DEFAULT '' NOT NULL,
	"justification" text DEFAULT '' NOT NULL,
	"estimated_cost" numeric(14, 2) NOT NULL,
	"budget_id" text,
	"project_id" text,
	"vendor_id" text,
	"needed_by" date,
	"status" "inventory_procurement_status" DEFAULT 'Requested' NOT NULL,
	"decided_by" text,
	"decided_at" timestamp with time zone,
	"reject_reason" text,
	"budget_line" text DEFAULT '' NOT NULL,
	"cost_centre" text DEFAULT '' NOT NULL,
	"payment_terms" text DEFAULT '' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "inventory_procurement_requests_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "inventory_purchase_order_items" (
	"po_id" text NOT NULL,
	"line_no" integer NOT NULL,
	"description" text NOT NULL,
	"kind" text DEFAULT 'Equipment' NOT NULL,
	"category" text DEFAULT '' NOT NULL,
	"qty" integer DEFAULT 1 NOT NULL,
	"unit_price" numeric(14, 2) DEFAULT 0 NOT NULL,
	"inventory_item_id" text,
	"spec" text DEFAULT '' NOT NULL,
	"asset_id" text,
	CONSTRAINT "inventory_purchase_order_items_po_id_line_no_pk" PRIMARY KEY("po_id","line_no")
);
--> statement-breakpoint
CREATE TABLE "inventory_purchase_orders" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"request_id" text,
	"vendor_id" text,
	"status" "inventory_po_status" DEFAULT 'Issued' NOT NULL,
	"total" numeric(14, 2) DEFAULT 0 NOT NULL,
	"issued_at" timestamp with time zone DEFAULT now() NOT NULL,
	"delivered_at" timestamp with time zone,
	"created_by" text,
	"expected_delivery" date,
	"payment_terms" text DEFAULT '' NOT NULL,
	"received_by" text,
	CONSTRAINT "inventory_purchase_orders_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "inventory_software_licences" (
	"asset_id" text PRIMARY KEY NOT NULL,
	"product" text NOT NULL,
	"licence_key" text DEFAULT '' NOT NULL,
	"licence_type" text DEFAULT 'Subscription' NOT NULL,
	"seats_total" integer DEFAULT 1 NOT NULL,
	"seats_used" integer DEFAULT 0 NOT NULL,
	"expiry_date" date,
	"renewal_cost" numeric(14, 2) DEFAULT 0 NOT NULL,
	"last_alert_at" timestamp with time zone
);
--> statement-breakpoint
CREATE TABLE "inventory_vendors" (
	"id" text PRIMARY KEY NOT NULL,
	"name" text NOT NULL,
	"contact_name" text DEFAULT '' NOT NULL,
	"email" text DEFAULT '' NOT NULL,
	"phone" text DEFAULT '' NOT NULL,
	"rating" numeric(14, 2) DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "projects_employee_skills" (
	"employee_id" text NOT NULL,
	"skill" text NOT NULL,
	CONSTRAINT "projects_employee_skills_employee_id_skill_pk" PRIMARY KEY("employee_id","skill")
);
--> statement-breakpoint
CREATE TABLE "projects_employees" (
	"id" text PRIMARY KEY NOT NULL,
	"user_id" text,
	"name" text NOT NULL,
	"title" text DEFAULT '' NOT NULL,
	"department" text DEFAULT '' NOT NULL,
	"cost_rate" numeric(14, 2) DEFAULT 0 NOT NULL,
	"weekly_capacity" integer DEFAULT 40 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "projects_milestones" (
	"id" text PRIMARY KEY NOT NULL,
	"project_id" text NOT NULL,
	"name" text NOT NULL,
	"due_date" date NOT NULL,
	"amount" numeric(14, 2) DEFAULT 0 NOT NULL,
	"status" "projects_milestone_status" DEFAULT 'Upcoming' NOT NULL,
	"completed_at" timestamp with time zone,
	"invoice_id" text,
	"position" integer DEFAULT 0 NOT NULL,
	"auto_bill" integer DEFAULT 1 NOT NULL
);
--> statement-breakpoint
CREATE TABLE "projects_projects" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"name" text NOT NULL,
	"client_id" text NOT NULL,
	"contract_id" text,
	"manager_id" text,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL,
	"budget" numeric(14, 2) DEFAULT 0 NOT NULL,
	"actual_cost" numeric(14, 2) DEFAULT 0 NOT NULL,
	"billing_type" text DEFAULT 'Milestone' NOT NULL,
	"status" "projects_project_status" DEFAULT 'Active' NOT NULL,
	"health" "projects_health" DEFAULT 'On track' NOT NULL,
	"deal_id" text,
	"billing_rate" numeric(14, 2) DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "projects_projects_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "projects_resource_allocations" (
	"id" serial PRIMARY KEY NOT NULL,
	"project_id" text NOT NULL,
	"employee_id" text NOT NULL,
	"role" text DEFAULT '' NOT NULL,
	"allocation_pct" integer NOT NULL,
	"start_date" date NOT NULL,
	"end_date" date NOT NULL
);
--> statement-breakpoint
CREATE TABLE "projects_resource_requests" (
	"id" serial PRIMARY KEY NOT NULL,
	"project_id" text,
	"title" text NOT NULL,
	"priority" text DEFAULT 'Planned' NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	"status" text DEFAULT 'Open' NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
CREATE TABLE "projects_tasks" (
	"id" text PRIMARY KEY NOT NULL,
	"code" text NOT NULL,
	"project_id" text NOT NULL,
	"milestone_id" text,
	"title" text NOT NULL,
	"description" text DEFAULT '' NOT NULL,
	"category" text DEFAULT 'Backend' NOT NULL,
	"priority" "projects_task_priority" DEFAULT 'Medium' NOT NULL,
	"status" "projects_task_status" DEFAULT 'To Do' NOT NULL,
	"assignee_id" text,
	"due_date" date,
	"estimate_hours" numeric(14, 2) DEFAULT 0 NOT NULL,
	"logged_hours" numeric(14, 2) DEFAULT 0 NOT NULL,
	"checklist" jsonb DEFAULT '[]'::jsonb NOT NULL,
	"position" integer DEFAULT 0 NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"updated_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "projects_tasks_code_unique" UNIQUE("code")
);
--> statement-breakpoint
CREATE TABLE "projects_timesheet_entries" (
	"timesheet_id" text NOT NULL,
	"work_date" date NOT NULL,
	"project_id" text NOT NULL,
	"task_id" text,
	"hours" numeric(14, 2) DEFAULT 0 NOT NULL,
	CONSTRAINT "projects_timesheet_entries_timesheet_id_work_date_project_id_pk" PRIMARY KEY("timesheet_id","work_date","project_id")
);
--> statement-breakpoint
CREATE TABLE "projects_timesheets" (
	"id" text PRIMARY KEY NOT NULL,
	"employee_id" text NOT NULL,
	"week_start" date NOT NULL,
	"status" "projects_timesheet_status" DEFAULT 'Draft' NOT NULL,
	"submitted_at" timestamp with time zone,
	"approved_by" text,
	"approved_at" timestamp with time zone,
	"comment" text,
	"labour_cost" numeric(14, 2) DEFAULT 0 NOT NULL,
	"sent_to_finance" integer DEFAULT 0 NOT NULL,
	CONSTRAINT "projects_timesheets_employee_week" UNIQUE("employee_id","week_start")
);
--> statement-breakpoint
ALTER TABLE "admin_audit_logs" ADD CONSTRAINT "admin_audit_logs_user_id_admin_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_automations" ADD CONSTRAINT "admin_automations_created_by_admin_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_kpi_snapshots" ADD CONSTRAINT "admin_kpi_snapshots_report_id_admin_monthly_reports_id_fk" FOREIGN KEY ("report_id") REFERENCES "public"."admin_monthly_reports"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_monthly_reports" ADD CONSTRAINT "admin_monthly_reports_created_by_admin_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_notifications" ADD CONSTRAINT "admin_notifications_user_id_admin_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."admin_users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_notifications" ADD CONSTRAINT "admin_notifications_role_id_admin_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."admin_roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_password_resets" ADD CONSTRAINT "admin_password_resets_user_id_admin_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."admin_users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_report_schedules" ADD CONSTRAINT "admin_report_schedules_created_by_admin_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_role_permissions" ADD CONSTRAINT "admin_role_permissions_role_id_admin_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."admin_roles"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_role_permissions" ADD CONSTRAINT "admin_role_permissions_permission_id_admin_permissions_id_fk" FOREIGN KEY ("permission_id") REFERENCES "public"."admin_permissions"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_saved_reports" ADD CONSTRAINT "admin_saved_reports_created_by_admin_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_system_settings" ADD CONSTRAINT "admin_system_settings_updated_by_admin_users_id_fk" FOREIGN KEY ("updated_by") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "admin_users" ADD CONSTRAINT "admin_users_role_id_admin_roles_id_fk" FOREIGN KEY ("role_id") REFERENCES "public"."admin_roles"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_client_contacts" ADD CONSTRAINT "crm_client_contacts_client_id_crm_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."crm_clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_client_phones" ADD CONSTRAINT "crm_client_phones_client_id_crm_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."crm_clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_clients" ADD CONSTRAINT "crm_clients_owner_id_admin_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_contracts" ADD CONSTRAINT "crm_contracts_deal_id_crm_deals_id_fk" FOREIGN KEY ("deal_id") REFERENCES "public"."crm_deals"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_contracts" ADD CONSTRAINT "crm_contracts_client_id_crm_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."crm_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_deals" ADD CONSTRAINT "crm_deals_client_id_crm_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."crm_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_deals" ADD CONSTRAINT "crm_deals_owner_id_admin_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_interactions" ADD CONSTRAINT "crm_interactions_client_id_crm_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."crm_clients"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_interactions" ADD CONSTRAINT "crm_interactions_deal_id_crm_deals_id_fk" FOREIGN KEY ("deal_id") REFERENCES "public"."crm_deals"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_interactions" ADD CONSTRAINT "crm_interactions_user_id_admin_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_leads" ADD CONSTRAINT "crm_leads_owner_id_admin_users_id_fk" FOREIGN KEY ("owner_id") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_leads" ADD CONSTRAINT "crm_leads_client_id_crm_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."crm_clients"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_proposal_items" ADD CONSTRAINT "crm_proposal_items_proposal_id_crm_proposals_id_fk" FOREIGN KEY ("proposal_id") REFERENCES "public"."crm_proposals"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_proposals" ADD CONSTRAINT "crm_proposals_deal_id_crm_deals_id_fk" FOREIGN KEY ("deal_id") REFERENCES "public"."crm_deals"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "crm_proposals" ADD CONSTRAINT "crm_proposals_prepared_by_admin_users_id_fk" FOREIGN KEY ("prepared_by") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_bank_accounts" ADD CONSTRAINT "finance_bank_accounts_account_id_finance_accounts_id_fk" FOREIGN KEY ("account_id") REFERENCES "public"."finance_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_budgets" ADD CONSTRAINT "finance_budgets_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_client_payments" ADD CONSTRAINT "finance_client_payments_payment_id_finance_payments_id_fk" FOREIGN KEY ("payment_id") REFERENCES "public"."finance_payments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_client_payments" ADD CONSTRAINT "finance_client_payments_invoice_id_finance_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."finance_invoices"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_expenses" ADD CONSTRAINT "finance_expenses_submitted_by_admin_users_id_fk" FOREIGN KEY ("submitted_by") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_expenses" ADD CONSTRAINT "finance_expenses_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_expenses" ADD CONSTRAINT "finance_expenses_budget_id_finance_budgets_id_fk" FOREIGN KEY ("budget_id") REFERENCES "public"."finance_budgets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_expenses" ADD CONSTRAINT "finance_expenses_decided_by_admin_users_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_invoice_items" ADD CONSTRAINT "finance_invoice_items_invoice_id_finance_invoices_id_fk" FOREIGN KEY ("invoice_id") REFERENCES "public"."finance_invoices"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_invoices" ADD CONSTRAINT "finance_invoices_client_id_crm_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."crm_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_invoices" ADD CONSTRAINT "finance_invoices_contract_id_crm_contracts_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."crm_contracts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_invoices" ADD CONSTRAINT "finance_invoices_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_invoices" ADD CONSTRAINT "finance_invoices_milestone_id_projects_milestones_id_fk" FOREIGN KEY ("milestone_id") REFERENCES "public"."projects_milestones"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_invoices" ADD CONSTRAINT "finance_invoices_created_by_admin_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_journal_entries" ADD CONSTRAINT "finance_journal_entries_debit_account_id_finance_accounts_id_fk" FOREIGN KEY ("debit_account_id") REFERENCES "public"."finance_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_journal_entries" ADD CONSTRAINT "finance_journal_entries_credit_account_id_finance_accounts_id_fk" FOREIGN KEY ("credit_account_id") REFERENCES "public"."finance_accounts"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_journal_entries" ADD CONSTRAINT "finance_journal_entries_created_by_admin_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_payments" ADD CONSTRAINT "finance_payments_bank_account_id_finance_bank_accounts_id_fk" FOREIGN KEY ("bank_account_id") REFERENCES "public"."finance_bank_accounts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_payments" ADD CONSTRAINT "finance_payments_created_by_admin_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "finance_vendor_payments" ADD CONSTRAINT "finance_vendor_payments_payment_id_finance_payments_id_fk" FOREIGN KEY ("payment_id") REFERENCES "public"."finance_payments"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_asset_assignments" ADD CONSTRAINT "inventory_asset_assignments_asset_id_inventory_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."inventory_assets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_asset_assignments" ADD CONSTRAINT "inventory_asset_assignments_employee_id_projects_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."projects_employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_assets" ADD CONSTRAINT "inventory_assets_vendor_id_inventory_vendors_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."inventory_vendors"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_assets" ADD CONSTRAINT "inventory_assets_assigned_to_projects_employees_id_fk" FOREIGN KEY ("assigned_to") REFERENCES "public"."projects_employees"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_assets" ADD CONSTRAINT "inventory_assets_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_equipment" ADD CONSTRAINT "inventory_equipment_asset_id_inventory_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."inventory_assets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_maintenance_records" ADD CONSTRAINT "inventory_maintenance_records_asset_id_inventory_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."inventory_assets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_approvals" ADD CONSTRAINT "inventory_procurement_approvals_request_id_inventory_procurement_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."inventory_procurement_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_approvals" ADD CONSTRAINT "inventory_procurement_approvals_actor_id_admin_users_id_fk" FOREIGN KEY ("actor_id") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_request_items" ADD CONSTRAINT "inventory_procurement_request_items_request_id_inventory_procurement_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."inventory_procurement_requests"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_request_items" ADD CONSTRAINT "inventory_procurement_request_items_asset_id_inventory_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."inventory_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_request_items" ADD CONSTRAINT "inventory_procurement_request_items_inventory_item_id_inventory_items_id_fk" FOREIGN KEY ("inventory_item_id") REFERENCES "public"."inventory_items"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ADD CONSTRAINT "inventory_procurement_requests_requested_by_admin_users_id_fk" FOREIGN KEY ("requested_by") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ADD CONSTRAINT "inventory_procurement_requests_budget_id_finance_budgets_id_fk" FOREIGN KEY ("budget_id") REFERENCES "public"."finance_budgets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ADD CONSTRAINT "inventory_procurement_requests_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ADD CONSTRAINT "inventory_procurement_requests_vendor_id_inventory_vendors_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."inventory_vendors"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_procurement_requests" ADD CONSTRAINT "inventory_procurement_requests_decided_by_admin_users_id_fk" FOREIGN KEY ("decided_by") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_purchase_order_items" ADD CONSTRAINT "inventory_purchase_order_items_po_id_inventory_purchase_orders_id_fk" FOREIGN KEY ("po_id") REFERENCES "public"."inventory_purchase_orders"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_purchase_order_items" ADD CONSTRAINT "inventory_purchase_order_items_inventory_item_id_inventory_items_id_fk" FOREIGN KEY ("inventory_item_id") REFERENCES "public"."inventory_items"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_purchase_order_items" ADD CONSTRAINT "inventory_purchase_order_items_asset_id_inventory_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."inventory_assets"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_purchase_orders" ADD CONSTRAINT "inventory_purchase_orders_request_id_inventory_procurement_requests_id_fk" FOREIGN KEY ("request_id") REFERENCES "public"."inventory_procurement_requests"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_purchase_orders" ADD CONSTRAINT "inventory_purchase_orders_vendor_id_inventory_vendors_id_fk" FOREIGN KEY ("vendor_id") REFERENCES "public"."inventory_vendors"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_purchase_orders" ADD CONSTRAINT "inventory_purchase_orders_created_by_admin_users_id_fk" FOREIGN KEY ("created_by") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_purchase_orders" ADD CONSTRAINT "inventory_purchase_orders_received_by_admin_users_id_fk" FOREIGN KEY ("received_by") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "inventory_software_licences" ADD CONSTRAINT "inventory_software_licences_asset_id_inventory_assets_id_fk" FOREIGN KEY ("asset_id") REFERENCES "public"."inventory_assets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_employee_skills" ADD CONSTRAINT "projects_employee_skills_employee_id_projects_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."projects_employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_employees" ADD CONSTRAINT "projects_employees_user_id_admin_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_milestones" ADD CONSTRAINT "projects_milestones_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_projects" ADD CONSTRAINT "projects_projects_client_id_crm_clients_id_fk" FOREIGN KEY ("client_id") REFERENCES "public"."crm_clients"("id") ON DELETE no action ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_projects" ADD CONSTRAINT "projects_projects_contract_id_crm_contracts_id_fk" FOREIGN KEY ("contract_id") REFERENCES "public"."crm_contracts"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_projects" ADD CONSTRAINT "projects_projects_manager_id_projects_employees_id_fk" FOREIGN KEY ("manager_id") REFERENCES "public"."projects_employees"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_resource_allocations" ADD CONSTRAINT "projects_resource_allocations_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_resource_allocations" ADD CONSTRAINT "projects_resource_allocations_employee_id_projects_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."projects_employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_resource_requests" ADD CONSTRAINT "projects_resource_requests_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_tasks" ADD CONSTRAINT "projects_tasks_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_tasks" ADD CONSTRAINT "projects_tasks_milestone_id_projects_milestones_id_fk" FOREIGN KEY ("milestone_id") REFERENCES "public"."projects_milestones"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_tasks" ADD CONSTRAINT "projects_tasks_assignee_id_projects_employees_id_fk" FOREIGN KEY ("assignee_id") REFERENCES "public"."projects_employees"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_timesheet_entries" ADD CONSTRAINT "projects_timesheet_entries_timesheet_id_projects_timesheets_id_fk" FOREIGN KEY ("timesheet_id") REFERENCES "public"."projects_timesheets"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_timesheet_entries" ADD CONSTRAINT "projects_timesheet_entries_project_id_projects_projects_id_fk" FOREIGN KEY ("project_id") REFERENCES "public"."projects_projects"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_timesheet_entries" ADD CONSTRAINT "projects_timesheet_entries_task_id_projects_tasks_id_fk" FOREIGN KEY ("task_id") REFERENCES "public"."projects_tasks"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_timesheets" ADD CONSTRAINT "projects_timesheets_employee_id_projects_employees_id_fk" FOREIGN KEY ("employee_id") REFERENCES "public"."projects_employees"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "projects_timesheets" ADD CONSTRAINT "projects_timesheets_approved_by_admin_users_id_fk" FOREIGN KEY ("approved_by") REFERENCES "public"."admin_users"("id") ON DELETE set null ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "admin_audit_logs_created_idx" ON "admin_audit_logs" USING btree ("created_at");--> statement-breakpoint
CREATE INDEX "admin_audit_logs_module_idx" ON "admin_audit_logs" USING btree ("module","created_at");--> statement-breakpoint
CREATE INDEX "admin_audit_logs_record_idx" ON "admin_audit_logs" USING btree ("record_type","record_id");--> statement-breakpoint
CREATE INDEX "admin_audit_logs_user_idx" ON "admin_audit_logs" USING btree ("user_id");--> statement-breakpoint
CREATE INDEX "admin_notifications_user_idx" ON "admin_notifications" USING btree ("user_id","created_at");--> statement-breakpoint
CREATE INDEX "admin_notifications_role_idx" ON "admin_notifications" USING btree ("role_id","created_at");--> statement-breakpoint
CREATE INDEX "crm_deals_client_idx" ON "crm_deals" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "crm_deals_stage_idx" ON "crm_deals" USING btree ("stage");--> statement-breakpoint
CREATE INDEX "crm_deals_owner_idx" ON "crm_deals" USING btree ("owner_id");--> statement-breakpoint
CREATE INDEX "crm_interactions_client_idx" ON "crm_interactions" USING btree ("client_id","occurred_at");--> statement-breakpoint
CREATE INDEX "crm_leads_status_idx" ON "crm_leads" USING btree ("status");--> statement-breakpoint
CREATE INDEX "crm_leads_email_idx" ON "crm_leads" USING btree ("email");--> statement-breakpoint
CREATE INDEX "finance_expenses_status_idx" ON "finance_expenses" USING btree ("status","expense_date");--> statement-breakpoint
CREATE INDEX "finance_expenses_submitter_idx" ON "finance_expenses" USING btree ("submitted_by");--> statement-breakpoint
CREATE INDEX "finance_expenses_project_idx" ON "finance_expenses" USING btree ("project_id");--> statement-breakpoint
CREATE INDEX "finance_invoices_client_idx" ON "finance_invoices" USING btree ("client_id");--> statement-breakpoint
CREATE INDEX "finance_invoices_project_idx" ON "finance_invoices" USING btree ("project_id");--> statement-breakpoint
CREATE INDEX "finance_invoices_issue_idx" ON "finance_invoices" USING btree ("issue_date");--> statement-breakpoint
CREATE INDEX "finance_invoices_due_idx" ON "finance_invoices" USING btree ("due_date");--> statement-breakpoint
CREATE INDEX "finance_journal_entries_date_idx" ON "finance_journal_entries" USING btree ("entry_date");--> statement-breakpoint
CREATE INDEX "inventory_assets_status_idx" ON "inventory_assets" USING btree ("status","category");--> statement-breakpoint
CREATE INDEX "inventory_assets_assigned_idx" ON "inventory_assets" USING btree ("assigned_to");--> statement-breakpoint
CREATE INDEX "inventory_procurement_status_idx" ON "inventory_procurement_requests" USING btree ("status");--> statement-breakpoint
CREATE INDEX "inventory_procurement_requester_idx" ON "inventory_procurement_requests" USING btree ("requested_by");--> statement-breakpoint
CREATE INDEX "projects_milestones_project_idx" ON "projects_milestones" USING btree ("project_id","due_date");--> statement-breakpoint
CREATE INDEX "projects_tasks_project_idx" ON "projects_tasks" USING btree ("project_id","status");--> statement-breakpoint
CREATE INDEX "projects_tasks_assignee_idx" ON "projects_tasks" USING btree ("assignee_id");