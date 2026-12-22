export const revenueVsExpenses = [
  { month: "Nov", revenue: 31, expenses: 22 },
  { month: "Dec", revenue: 33, expenses: 23 },
  { month: "Jan", revenue: 32, expenses: 23 },
  { month: "Feb", revenue: 34, expenses: 24 },
  { month: "Mar", revenue: 36, expenses: 24 },
  { month: "Apr", revenue: 35, expenses: 25 },
  { month: "May", revenue: 38, expenses: 25 },
  { month: "Jun", revenue: 39, expenses: 26 },
  { month: "Jul", revenue: 41, expenses: 26 },
  { month: "Aug", revenue: 42, expenses: 27 },
  { month: "Sep", revenue: 44, expenses: 28 },
  { month: "Oct", revenue: 48, expenses: 29 },
];

export const crossModuleActivity = [
  { from: "CRM", to: "Projects", text: "Deal DL-118 won - project PRJ-031 created", time: "09:15" },
  { from: "Projects", to: "Finance", text: "Milestone billed - invoice INV-0418 drafted", time: "09:16" },
  { from: "Inventory", to: "Finance", text: "PO-0442 approved - expense posted to Finance", time: "08:40" },
  { from: "Projects", to: "Finance", text: "212 approved hours sent for billing", time: "Yesterday" },
];

export const projectHealth = [
  { id: "prj-031", project: "ERP Rollout - Phase 2", client: "Lanka Logistics", progress: 72, budget: 68, status: "On track" as const },
  { id: "prj-030", project: "Mobile Banking App", client: "Serendib Bank", progress: 45, budget: 81, status: "At risk" as const },
  { id: "prj-027", project: "HR Portal Revamp", client: "Ceylon Telecom", progress: 30, budget: 52, status: "Delayed" as const },
];

export const pipelineByStage = [
  { name: "Lead", value: 18.4, color: "#7b8494" },
  { name: "Qualified", value: 24.1, color: "#00479a" },
  { name: "Proposal", value: 28.6, color: "#252b36" },
  { name: "Negotiation", value: 14.2, color: "#c9d0db" },
  { name: "Won", value: 7.2, color: "#2f855a" },
];
