export type NotificationModule = "Finance" | "CRM" | "Projects" | "Inventory" | "Admin";
export type NotificationKind = "approval" | "alert" | "mention";
export type NotificationGroup = "Today" | "Yesterday" | "Earlier this week";

export type AppNotification = {
  id: string;
  group: NotificationGroup;
  kind: NotificationKind;
  module: NotificationModule;
  title: string;
  description: string;
  time: string;
  action: { label: string; href: string };
  unread: boolean;
};

export const notifications: AppNotification[] = [
  {
    id: "ntf-01",
    group: "Today",
    kind: "approval",
    module: "Finance",
    title: "Expense approval needed",
    description: "AWS cloud bill for September (LKR 1,840,000) submitted by Kasun Perera.",
    time: "10:30 AM",
    action: { label: "Review", href: "/finance/expenses" },
    unread: true,
  },
  {
    id: "ntf-02",
    group: "Today",
    kind: "alert",
    module: "CRM",
    title: "Deal won - Lanka Logistics",
    description: "ERP Rollout Phase 2 (LKR 7.2M). Project PRJ-031 and invoice INV-0418 were created automatically.",
    time: "09:15 AM",
    action: { label: "View deal", href: "/crm/deals/dl-118" },
    unread: true,
  },
  {
    id: "ntf-03",
    group: "Today",
    kind: "alert",
    module: "Inventory",
    title: "14 licenses expire within 30 days",
    description: "Microsoft 365 E3 renewal is due in 10 days (LKR 640,000).",
    time: "08:40 AM",
    action: { label: "View licenses", href: "/inventory/licenses" },
    unread: true,
  },
  {
    id: "ntf-04",
    group: "Today",
    kind: "alert",
    module: "Admin",
    title: "Account locked after failed sign-ins",
    description: "3 failed attempts for ruwan.j@liveroom.lk. Review in the audit log.",
    time: "08:12 AM",
    action: { label: "Audit log", href: "/admin/audit-log" },
    unread: false,
  },
  {
    id: "ntf-05",
    group: "Yesterday",
    kind: "alert",
    module: "Projects",
    title: "Budget risk - Mobile Banking App",
    description: "81% of budget used at 45% completion. Resource plan needs review.",
    time: "4:50 PM",
    action: { label: "Open project", href: "/projects/prj-030" },
    unread: false,
  },
  {
    id: "ntf-06",
    group: "Yesterday",
    kind: "alert",
    module: "Finance",
    title: "Invoice overdue - Serendib Bank",
    description: "INV-2026-0417 (LKR 2,180,000) is 3 days past due.",
    time: "9:00 AM",
    action: { label: "Send reminder", href: "/finance/invoices" },
    unread: false,
  },
  {
    id: "ntf-07",
    group: "Yesterday",
    kind: "approval",
    module: "Projects",
    title: "Timesheets awaiting approval",
    description: "6 engineers submitted 212 hours for week 42.",
    time: "8:30 AM",
    action: { label: "Review timesheets", href: "/projects/timesheets" },
    unread: false,
  },
  {
    id: "ntf-08",
    group: "Earlier this week",
    kind: "approval",
    module: "Inventory",
    title: "Procurement request needs Finance approval",
    description: "AWS reserved instances (LKR 4.10M) from Kasun Perera. Budget check: within IT plan.",
    time: "Mon, 3:20 PM",
    action: { label: "Review", href: "/inventory/procurement/pr-0444" },
    unread: true,
  },
  {
    id: "ntf-09",
    group: "Earlier this week",
    kind: "approval",
    module: "Finance",
    title: "Payment run awaiting approval",
    description: "12 vendor payments (LKR 8,450,000) scheduled for 31 Oct, incl. Dell Lanka PO-0442 balance.",
    time: "Mon, 11:05 AM",
    action: { label: "Review", href: "/finance/payments" },
    unread: true,
  },
  {
    id: "ntf-10",
    group: "Earlier this week",
    kind: "mention",
    module: "Finance",
    title: "Kasun Perera mentioned you",
    description: "\"@Imalka can you confirm the cost centre for the AWS cloud bill before I resubmit?\"",
    time: "Mon, 9:40 AM",
    action: { label: "Reply", href: "/finance/expenses" },
    unread: true,
  },
  {
    id: "ntf-11",
    group: "Earlier this week",
    kind: "mention",
    module: "CRM",
    title: "Nimali Fernando mentioned you",
    description: "\"@Imalka please review the payment terms on the Lanka Logistics contract.\"",
    time: "Sun, 6:15 PM",
    action: { label: "View deal", href: "/crm/deals/dl-118" },
    unread: true,
  },
  {
    id: "ntf-12",
    group: "Earlier this week",
    kind: "mention",
    module: "Projects",
    title: "Chamod Rajapaksha mentioned you",
    description: "\"@Imalka can you confirm the Milestone 2 invoice amount for PRJ-031?\"",
    time: "Sun, 2:30 PM",
    action: { label: "Open project", href: "/projects/prj-031" },
    unread: true,
  },
];

export const notificationGroups: NotificationGroup[] = ["Today", "Yesterday", "Earlier this week"];

export const notificationModules: NotificationModule[] = ["Finance", "CRM", "Projects", "Inventory", "Admin"];

export const deliveryPreferences = [
  { id: "in-app", label: "In-app", enabled: true },
  { id: "email-digest", label: "Email digest (daily)", enabled: true },
  { id: "approvals-email", label: "Approvals by email", enabled: true },
  { id: "weekend", label: "Weekend notifications", enabled: false },
];
