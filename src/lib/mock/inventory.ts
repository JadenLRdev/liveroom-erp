type Tone = "success" | "warning" | "danger" | "info" | "neutral" | "primary" | "orange";

/* ------------------------------------------------------------------ */
/* Assets                                                              */
/* ------------------------------------------------------------------ */

export type AssetCategory = "Laptop" | "Monitor" | "Server" | "Network" | "Mobile" | "Furniture";
export type AssetStatus = "In use" | "Available" | "Maintenance" | "Retired";

export const assetStatusTone: Record<AssetStatus, Tone> = {
  "In use": "primary",
  Available: "success",
  Maintenance: "warning",
  Retired: "neutral",
};

export type AssetEvent = { who: string; title: string; sub: string };

export type Asset = {
  id: string;
  tag: string;
  name: string;
  model: string;
  category: AssetCategory;
  location: string;
  locationDetail: string;
  assignedTo: string | null;
  assigneeRole?: string;
  assigneeContext?: string;
  value: number;
  bookValue: number;
  status: AssetStatus;
  serial: string;
  purchaseDate: string;
  vendor: string;
  warranty: string;
  usefulLifeYears: number;
  po: { number: string; requestId: string; approved: string };
  expense: { id: string; category: string };
  project?: { id: string; code: string; name: string };
  maintenance: { label: string; value: string }[];
  history: AssetEvent[];
  depreciation: { month: string; book: number; market: number }[];
};

const months = ["Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec", "Jan"];

/** Straight-line book value (LKR thousands) vs a softer estimated market value. */
function depreciationSeries(cost: number, lifeYears: number, marketDrop: number) {
  const monthly = cost / (lifeYears * 12);
  return months.map((month, i) => ({
    month,
    book: Math.round((cost - monthly * i) / 1000),
    market: Math.round((cost - cost * marketDrop * (i / 11)) / 1000),
  }));
}

export const assets: Asset[] = [
  {
    id: "av-lap-0231",
    tag: "AV-LAP-0231",
    name: "MacBook Pro 14 (M3)",
    model: "MacBook Pro 14 (M3 Pro)",
    category: "Laptop",
    location: "Colombo HQ",
    locationDetail: "Colombo HQ, Floor 4",
    assignedTo: "Imalka Methmina",
    assigneeRole: "Finance Lead",
    assigneeContext: "Finance Lead | PRJ-031",
    value: 685_000,
    bookValue: 552_000,
    status: "In use",
    serial: "C02FX3M4Q6L8",
    purchaseDate: "12 Feb 2026",
    vendor: "iCentre Colombo",
    warranty: "AppleCare until Feb 2029",
    usefulLifeYears: 3,
    po: { number: "PO-0391", requestId: "pr-0391", approved: "05 Feb 2026" },
    expense: { id: "EXP-2103", category: "Hardware" },
    project: { id: "prj-031", code: "PRJ-031", name: "ERP Rollout - Phase 2" },
    maintenance: [
      { label: "Battery health", value: "94%" },
      { label: "Last service", value: "Never" },
      { label: "Next check", value: "12 Feb 2027" },
    ],
    history: [
      { who: "Imalka Methmina", title: "Assigned to Imalka Methmina", sub: "Finance Lead | since 15 Feb 2026" },
      { who: "Tharindu Silva", title: "Received from procurement PO-0391", sub: "Checked in by Tharindu Silva | 12 Feb 2026" },
    ],
    depreciation: depreciationSeries(685_000, 3, 0.22),
  },
  {
    id: "av-lap-0198",
    tag: "AV-LAP-0198",
    name: "Dell Latitude 7440",
    model: "Dell Latitude 7440 (Core i7)",
    category: "Laptop",
    location: "Colombo HQ",
    locationDetail: "Colombo HQ, Floor 3",
    assignedTo: "Kasun Perera",
    assigneeRole: "Project Manager",
    assigneeContext: "Project Manager | PRJ-031",
    value: 412_000,
    bookValue: 298_000,
    status: "In use",
    serial: "DL7440-8KQ2M31",
    purchaseDate: "08 Aug 2025",
    vendor: "Dell Technologies Lanka",
    warranty: "ProSupport until Aug 2028",
    usefulLifeYears: 3,
    po: { number: "PO-0352", requestId: "pr-0352", approved: "28 Jul 2025" },
    expense: { id: "EXP-1874", category: "Hardware" },
    project: { id: "prj-031", code: "PRJ-031", name: "ERP Rollout - Phase 2" },
    maintenance: [
      { label: "Battery health", value: "88%" },
      { label: "Last service", value: "14 Mar 2026" },
      { label: "Next check", value: "08 Feb 2027" },
    ],
    history: [
      { who: "Kasun Perera", title: "Assigned to Kasun Perera", sub: "Project Manager | since 12 Aug 2025" },
      { who: "Tharindu Silva", title: "Received from procurement PO-0352", sub: "Checked in by Tharindu Silva | 08 Aug 2025" },
    ],
    depreciation: depreciationSeries(412_000, 3, 0.25),
  },
  {
    id: "av-srv-0012",
    tag: "AV-SRV-0012",
    name: "Dell PowerEdge R760",
    model: "Dell PowerEdge R760",
    category: "Server",
    location: "Biyagama DC",
    locationDetail: "Biyagama data centre, Rack B4",
    assignedTo: "IT Operations",
    assigneeRole: "Team",
    assigneeContext: "Infrastructure team | Rack B4",
    value: 3_850_000,
    bookValue: 3_120_000,
    status: "In use",
    serial: "PER760-7HX92K",
    purchaseDate: "20 Jan 2026",
    vendor: "Dell Technologies Lanka",
    warranty: "ProSupport Plus until Jan 2031",
    usefulLifeYears: 5,
    po: { number: "PO-0384", requestId: "pr-0384", approved: "10 Jan 2026" },
    expense: { id: "EXP-2051", category: "Infrastructure" },
    maintenance: [
      { label: "Firmware", value: "iDRAC 7.10" },
      { label: "Last service", value: "02 May 2026" },
      { label: "Next service", value: "02 Nov 2026" },
    ],
    history: [
      { who: "IT Operations", title: "Racked at Biyagama data centre", sub: "IT Operations | since 24 Jan 2026" },
      { who: "Tharindu Silva", title: "Received from procurement PO-0384", sub: "Checked in by Tharindu Silva | 20 Jan 2026" },
    ],
    depreciation: depreciationSeries(3_850_000, 5, 0.15),
  },
  {
    id: "av-mon-0544",
    tag: "AV-MON-0544",
    name: "LG UltraFine 27",
    model: "LG UltraFine 27 4K",
    category: "Monitor",
    location: "Store room",
    locationDetail: "Colombo HQ, Store room",
    assignedTo: null,
    value: 128_000,
    bookValue: 104_000,
    status: "Available",
    serial: "LG27UQ-405K8812",
    purchaseDate: "03 Mar 2026",
    vendor: "Abans PLC",
    warranty: "Manufacturer until Mar 2029",
    usefulLifeYears: 4,
    po: { number: "PO-0396", requestId: "pr-0396", approved: "24 Feb 2026" },
    expense: { id: "EXP-2140", category: "Hardware" },
    maintenance: [
      { label: "Condition", value: "Like new" },
      { label: "Last service", value: "Never" },
      { label: "Next check", value: "03 Mar 2027" },
    ],
    history: [
      { who: "Chamod Rajapaksha", title: "Returned to store", sub: "Returned by Chamod Rajapaksha | 30 Sep 2026" },
      { who: "Tharindu Silva", title: "Received from procurement PO-0396", sub: "Checked in by Tharindu Silva | 03 Mar 2026" },
    ],
    depreciation: depreciationSeries(128_000, 4, 0.2),
  },
  {
    id: "av-net-0031",
    tag: "AV-NET-0031",
    name: "Cisco Catalyst 9300",
    model: "Cisco Catalyst 9300 48-port",
    category: "Network",
    location: "Colombo HQ",
    locationDetail: "Colombo HQ, Comms room",
    assignedTo: "IT Operations",
    assigneeRole: "Team",
    assigneeContext: "Infrastructure team | Comms room",
    value: 1_240_000,
    bookValue: 910_000,
    status: "Maintenance",
    serial: "FCW2318L0QZ",
    purchaseDate: "15 Jun 2025",
    vendor: "Cisco Partner - Millennium IT",
    warranty: "SmartNet until Jun 2028",
    usefulLifeYears: 5,
    po: { number: "PO-0341", requestId: "pr-0341", approved: "02 Jun 2025" },
    expense: { id: "EXP-1792", category: "Infrastructure" },
    maintenance: [
      { label: "Issue", value: "Firmware upgrade" },
      { label: "Last service", value: "16 Oct 2026" },
      { label: "Status", value: "In repair" },
    ],
    history: [
      { who: "IT Operations", title: "Sent for firmware upgrade", sub: "Logged by Tharindu Silva | 16 Oct 2026" },
      { who: "Tharindu Silva", title: "Received from procurement PO-0341", sub: "Checked in by Tharindu Silva | 15 Jun 2025" },
    ],
    depreciation: depreciationSeries(1_240_000, 5, 0.18),
  },
  {
    id: "av-phn-0087",
    tag: "AV-PHN-0087",
    name: "iPhone 15",
    model: "iPhone 15 128 GB",
    category: "Mobile",
    location: "Kandy branch",
    locationDetail: "Kandy branch",
    assignedTo: "Nimali Fernando",
    assigneeRole: "Sales Executive",
    assigneeContext: "Sales Executive | Kandy",
    value: 295_000,
    bookValue: 221_000,
    status: "In use",
    serial: "F2LXK7Q9P0N1",
    purchaseDate: "10 Nov 2025",
    vendor: "iCentre Kandy",
    warranty: "Apple until Nov 2026",
    usefulLifeYears: 2,
    po: { number: "PO-0368", requestId: "pr-0368", approved: "01 Nov 2025" },
    expense: { id: "EXP-1950", category: "Hardware" },
    maintenance: [
      { label: "Battery health", value: "91%" },
      { label: "Last service", value: "Never" },
      { label: "Next check", value: "10 Nov 2026" },
    ],
    history: [
      { who: "Nimali Fernando", title: "Assigned to Nimali Fernando", sub: "Sales Executive | since 12 Nov 2025" },
      { who: "Tharindu Silva", title: "Received from procurement PO-0368", sub: "Checked in by Tharindu Silva | 10 Nov 2025" },
    ],
    depreciation: depreciationSeries(295_000, 2, 0.3),
  },
  {
    id: "av-lap-0102",
    tag: "AV-LAP-0102",
    name: "Lenovo ThinkPad T14",
    model: "Lenovo ThinkPad T14 Gen 2",
    category: "Laptop",
    location: "Store room",
    locationDetail: "Colombo HQ, Store room",
    assignedTo: null,
    value: 210_000,
    bookValue: 0,
    status: "Retired",
    serial: "PF2T14-9QK31",
    purchaseDate: "18 Apr 2022",
    vendor: "Softlogic IT",
    warranty: "Expired Apr 2025",
    usefulLifeYears: 3,
    po: { number: "PO-0118", requestId: "pr-0118", approved: "06 Apr 2022" },
    expense: { id: "EXP-0412", category: "Hardware" },
    maintenance: [
      { label: "Battery health", value: "61%" },
      { label: "Last service", value: "22 Jan 2025" },
      { label: "Disposal", value: "Pending e-waste" },
    ],
    history: [
      { who: "Ishara Dissanayake", title: "Retired after lifecycle end", sub: "Returned by Ishara Dissanayake | 30 Apr 2025" },
      { who: "Tharindu Silva", title: "Received from procurement PO-0118", sub: "Checked in by Tharindu Silva | 18 Apr 2022" },
    ],
    depreciation: depreciationSeries(210_000, 3, 0.4),
  },
];

export function getAsset(id: string): Asset {
  return assets.find((a) => a.id === id.toLowerCase()) ?? assets[0]!;
}

export const assetCategories: AssetCategory[] = ["Laptop", "Monitor", "Server", "Network", "Mobile", "Furniture"];
export const assetLocations = ["Colombo HQ", "Kandy branch", "Biyagama DC", "Store room"];

export const assignees = [
  "Imalka Methmina",
  "Kasun Perera",
  "Tharindu Silva",
  "Chamod Rajapaksha",
  "Ishara Dissanayake",
  "Nimali Fernando",
  "IT Operations",
];

export const assetsByLocation = [
  { location: "Colombo HQ", count: 712 },
  { location: "Kandy branch", count: 86 },
  { location: "Biyagama data centre", count: 44 },
];

export const arrivingFromProcurement = [
  { title: "16x Dell Latitude 7440", sub: "PO-0442 | Expected 25 Oct", href: "/inventory/procurement/pr-0442" },
  { title: "Cisco switches x2", sub: "PO-0431 | Received 08 Oct", href: "/inventory/procurement/pr-0431" },
];

/* ------------------------------------------------------------------ */
/* Overview                                                            */
/* ------------------------------------------------------------------ */

export const utilizationByCategory = [
  { category: "Laptops", assigned: 512, total: 545 },
  { category: "Monitors", assigned: 388, total: 479 },
  { category: "Servers", assigned: 22, total: 25 },
  { category: "Network devices", assigned: 64, total: 84 },
  { category: "Mobile devices", assigned: 118, total: 131 },
];

export const valueByCategory = [
  { name: "Servers", value: 62.4, color: "#040515" },
  { name: "Laptops", value: 58.1, color: "#00479a" },
  { name: "Network", value: 31.2, color: "#f68e3f" },
  { name: "Mobile", value: 18.6, color: "#7b8494" },
  { name: "Other", value: 16.1, color: "#c9d0db" },
];

export const maintenanceDue = [
  { name: "Cisco Catalyst 9300", sub: "AV-NET-0031 | Firmware", due: "In repair", tone: "warning" as Tone, href: "/inventory/assets/av-net-0031" },
  { name: "Dell PowerEdge R760", sub: "AV-SRV-0012 | Service", due: "02 Nov", tone: "neutral" as Tone, href: "/inventory/assets/av-srv-0012" },
  { name: "Office UPS units x6", sub: "Colombo HQ | Battery check", due: "15 Nov", tone: "neutral" as Tone, href: "/inventory/assets" },
];

/* ------------------------------------------------------------------ */
/* Software licences                                                   */
/* ------------------------------------------------------------------ */

export type LicenseStatus = "Expiring" | "Renew soon" | "Under-used" | "Active";

export const licenseStatusTone: Record<LicenseStatus, Tone> = {
  Expiring: "danger",
  "Renew soon": "warning",
  "Under-used": "neutral",
  Active: "success",
};

export type License = {
  id: string;
  product: string;
  vendor: string;
  seatsUsed: number;
  seatsTotal: number;
  annual: number;
  renews: string;
  daysToRenewal: number;
  status: LicenseStatus;
};

export const licenses: License[] = [
  { id: "lic-m365", product: "Microsoft 365 E3", vendor: "Microsoft", seatsUsed: 118, seatsTotal: 120, annual: 640_000, renews: "28 Oct", daysToRenewal: 10, status: "Expiring" },
  { id: "lic-jetbrains", product: "JetBrains All Products", vendor: "JetBrains", seatsUsed: 22, seatsTotal: 25, annual: 310_000, renews: "02 Nov", daysToRenewal: 15, status: "Renew soon" },
  { id: "lic-figma", product: "Figma Organization", vendor: "Figma", seatsUsed: 12, seatsTotal: 12, annual: 512_000, renews: "09 Nov", daysToRenewal: 22, status: "Renew soon" },
  { id: "lic-jira", product: "Atlassian Jira Cloud", vendor: "Atlassian", seatsUsed: 64, seatsTotal: 80, annual: 1_480_000, renews: "14 Mar", daysToRenewal: 147, status: "Under-used" },
  { id: "lic-github", product: "GitHub Enterprise", vendor: "GitHub", seatsUsed: 58, seatsTotal: 60, annual: 2_140_000, renews: "30 Jun", daysToRenewal: 255, status: "Active" },
  { id: "lic-adobe", product: "Adobe Creative Cloud", vendor: "Adobe", seatsUsed: 6, seatsTotal: 10, annual: 780_000, renews: "18 Aug", daysToRenewal: 304, status: "Under-used" },
];

export const renewalQueue = [
  { product: "Microsoft 365 E3", cost: "LKR 640K", days: 10, seats: "120 seats" },
  { product: "JetBrains All Products", cost: "LKR 310K", days: 15, seats: "25 seats" },
  { product: "Figma Organization", cost: "LKR 512K", days: 22, seats: "12 seats" },
];

export function renewalTone(days: number): Tone {
  return days <= 10 ? "danger" : days <= 30 ? "warning" : "neutral";
}

/* ------------------------------------------------------------------ */
/* Procurement                                                         */
/* ------------------------------------------------------------------ */

export type ProcurementStatus = "Requested" | "Finance approval" | "PO issued" | "Received" | "Rejected";

export const procurementStatusTone: Record<ProcurementStatus, Tone> = {
  Requested: "neutral",
  "Finance approval": "warning",
  "PO issued": "info",
  Received: "success",
  Rejected: "danger",
};

export const procurementColumns: Exclude<ProcurementStatus, "Rejected">[] = ["Requested", "Finance approval", "PO issued", "Received"];

export type ApprovalEntry = {
  who: string;
  action: string;
  time: string;
  state: "done" | "pending" | "rejected";
};

export type ProcurementRequest = {
  id: string;
  code: string;
  title: string;
  boardTitle: string;
  amount: number;
  amountLabel: string;
  requestedBy: string;
  department: string;
  requestedOn: string;
  boardDate: string;
  status: ProcurementStatus;
  archived?: boolean;
  vendor: string;
  po: string;
  expectedDelivery: string;
  budgetLine: string;
  costCentre: string;
  paymentTerms: string;
  lineItems: { item: string; spec: string; qty: number; unitPrice: number }[];
  approvals: ApprovalEntry[];
  budget: { name: string; annual: number; usedPct: number; afterPct: number };
  expense?: string;
  payments?: string;
  receipt: string;
  receivedNote?: string;
};

export const procurementRequests: ProcurementRequest[] = [
  {
    id: "pr-0442",
    code: "PR-0442",
    title: "16x Dell Latitude 7440 laptops",
    boardTitle: "16x Dell Latitude laptops",
    amount: 6_620_000,
    amountLabel: "LKR 6.62M",
    requestedBy: "Tharindu Silva",
    department: "IT Infrastructure",
    requestedOn: "14 Oct 2026",
    boardDate: "14 Oct",
    status: "PO issued",
    vendor: "Dell Technologies Lanka",
    po: "PO-0442",
    expectedDelivery: "25 Oct 2026",
    budgetLine: "IT Infrastructure",
    costCentre: "CC-IT-04",
    paymentTerms: "30% advance, 70% on delivery",
    lineItems: [
      { item: "Dell Latitude 7440", spec: "Core i7, 16 GB RAM, 512 GB SSD", qty: 16, unitPrice: 385_000 },
      { item: "3-year ProSupport warranty", spec: "Next business day on-site", qty: 16, unitPrice: 28_750 },
    ],
    approvals: [
      { who: "Tharindu Silva", action: "Submitted request", time: "14 Oct, 10:05", state: "done" },
      { who: "Kasun Perera", action: "Manager approved", time: "14 Oct, 14:20", state: "done" },
      { who: "Imalka Methmina", action: "Finance approved - budget OK", time: "15 Oct, 09:10", state: "done" },
      { who: "System", action: "PO-0442 issued to vendor", time: "15 Oct, 09:11", state: "done" },
    ],
    budget: { name: "IT Infrastructure", annual: 60_000_000, usedPct: 59, afterPct: 70 },
    expense: "EXP-2290",
    payments: "Advance paid 16 Oct | Balance 25 Oct",
    receipt: "16 assets (AV-LAP-0240 to 0255) will be added to the Asset Register",
    receivedNote: "16 assets (AV-LAP-0240 to 0255) added to the Asset Register",
  },
  {
    id: "pr-0446",
    code: "PR-0446",
    title: "Meeting room displays x4",
    boardTitle: "Meeting room displays x4",
    amount: 1_360_000,
    amountLabel: "LKR 1.36M",
    requestedBy: "Tharindu Silva",
    department: "IT",
    requestedOn: "16 Oct 2026",
    boardDate: "16 Oct",
    status: "Requested",
    vendor: "Singer Business Solutions",
    po: "PO-0446",
    expectedDelivery: "06 Nov 2026",
    budgetLine: "IT Infrastructure",
    costCentre: "CC-IT-04",
    paymentTerms: "100% on delivery",
    lineItems: [
      { item: "Samsung 65\" interactive display", spec: "4K UHD, wall mount included", qty: 4, unitPrice: 315_000 },
      { item: "Installation & cabling", spec: "Colombo HQ, floors 2-4", qty: 4, unitPrice: 25_000 },
    ],
    approvals: [
      { who: "Tharindu Silva", action: "Submitted request", time: "16 Oct, 11:30", state: "done" },
      { who: "Kasun Perera", action: "Manager approval", time: "Waiting", state: "pending" },
      { who: "Imalka Methmina", action: "Finance approval", time: "Not started", state: "pending" },
    ],
    budget: { name: "IT Infrastructure", annual: 60_000_000, usedPct: 70, afterPct: 72 },
    receipt: "4 assets will be added to the Asset Register on receipt",
    receivedNote: "4 assets added to the Asset Register",
  },
  {
    id: "pr-0447",
    code: "PR-0447",
    title: "Microsoft 365 E3 renewal",
    boardTitle: "Microsoft 365 renewal",
    amount: 640_000,
    amountLabel: "LKR 640K",
    requestedBy: "Tharindu Silva",
    department: "IT",
    requestedOn: "18 Oct 2026",
    boardDate: "18 Oct",
    status: "Requested",
    vendor: "Microsoft (via Softlogic)",
    po: "PO-0447",
    expectedDelivery: "28 Oct 2026",
    budgetLine: "Software & Licences",
    costCentre: "CC-IT-02",
    paymentTerms: "Annual, in advance",
    lineItems: [{ item: "Microsoft 365 E3 (120 seats)", spec: "12-month subscription", qty: 1, unitPrice: 640_000 }],
    approvals: [
      { who: "Tharindu Silva", action: "Submitted request", time: "18 Oct, 08:45", state: "done" },
      { who: "Kasun Perera", action: "Manager approval", time: "Waiting", state: "pending" },
      { who: "Imalka Methmina", action: "Finance approval", time: "Not started", state: "pending" },
    ],
    budget: { name: "Software & Licences", annual: 22_000_000, usedPct: 64, afterPct: 67 },
    receipt: "Licence record will be renewed until 28 Oct 2027",
    receivedNote: "Licence renewed until 28 Oct 2027",
  },
  {
    id: "pr-0444",
    code: "PR-0444",
    title: "AWS reserved instances",
    boardTitle: "AWS reserved instances",
    amount: 4_100_000,
    amountLabel: "LKR 4.10M",
    requestedBy: "Kasun Perera",
    department: "Engineering",
    requestedOn: "14 Oct 2026",
    boardDate: "14 Oct",
    status: "Finance approval",
    vendor: "Amazon Web Services",
    po: "PO-0444",
    expectedDelivery: "01 Nov 2026",
    budgetLine: "IT Infrastructure",
    costCentre: "CC-ENG-01",
    paymentTerms: "Annual, in advance",
    lineItems: [
      { item: "EC2 reserved instances (m7g.xlarge)", spec: "1-year term, all upfront", qty: 8, unitPrice: 412_500 },
      { item: "RDS reserved instance (db.r7g.large)", spec: "1-year term, all upfront", qty: 2, unitPrice: 400_000 },
    ],
    approvals: [
      { who: "Kasun Perera", action: "Submitted request", time: "14 Oct, 09:20", state: "done" },
      { who: "Chamod Rajapaksha", action: "Manager approved", time: "14 Oct, 16:05", state: "done" },
      { who: "Imalka Methmina", action: "Finance approval", time: "Waiting on you", state: "pending" },
    ],
    budget: { name: "IT Infrastructure", annual: 60_000_000, usedPct: 59, afterPct: 66 },
    receipt: "Cloud commitment will be tracked under Software Licenses",
    receivedNote: "Cloud commitment added to Software Licenses",
  },
  {
    id: "pr-0443",
    code: "PR-0443",
    title: "Ergonomic chairs x30",
    boardTitle: "Ergonomic chairs x30",
    amount: 920_000,
    amountLabel: "LKR 0.92M",
    requestedBy: "Ishara Dissanayake",
    department: "HR",
    requestedOn: "13 Oct 2026",
    boardDate: "13 Oct",
    status: "Finance approval",
    vendor: "Damro Office",
    po: "PO-0443",
    expectedDelivery: "05 Nov 2026",
    budgetLine: "HR & Facilities",
    costCentre: "CC-HR-01",
    paymentTerms: "50% advance, 50% on delivery",
    lineItems: [
      { item: "Ergonomic mesh chair", spec: "Lumbar support, adjustable arms", qty: 30, unitPrice: 30_000 },
      { item: "Delivery & assembly", spec: "Colombo HQ", qty: 1, unitPrice: 20_000 },
    ],
    approvals: [
      { who: "Ishara Dissanayake", action: "Submitted request", time: "13 Oct, 15:10", state: "done" },
      { who: "Kasun Perera", action: "Manager approved", time: "14 Oct, 10:00", state: "done" },
      { who: "Imalka Methmina", action: "Finance approval", time: "Waiting on you", state: "pending" },
    ],
    budget: { name: "HR & Facilities", annual: 12_000_000, usedPct: 48, afterPct: 56 },
    receipt: "30 chairs will be added to the Asset Register as furniture",
    receivedNote: "30 chairs added to the Asset Register",
  },
  {
    id: "pr-0438",
    code: "PR-0438",
    title: "Figma Organization renewal",
    boardTitle: "Figma Organization renewal",
    amount: 512_000,
    amountLabel: "LKR 512K",
    requestedBy: "Tharindu Silva",
    department: "Design",
    requestedOn: "06 Oct 2026",
    boardDate: "06 Oct",
    status: "PO issued",
    vendor: "Figma Inc.",
    po: "PO-0438",
    expectedDelivery: "09 Nov 2026",
    budgetLine: "Software & Licences",
    costCentre: "CC-DES-01",
    paymentTerms: "Annual, in advance",
    lineItems: [{ item: "Figma Organization (12 editor seats)", spec: "12-month subscription", qty: 1, unitPrice: 512_000 }],
    approvals: [
      { who: "Tharindu Silva", action: "Submitted request", time: "06 Oct, 09:30", state: "done" },
      { who: "Kasun Perera", action: "Manager approved", time: "06 Oct, 12:15", state: "done" },
      { who: "Imalka Methmina", action: "Finance approved - budget OK", time: "07 Oct, 10:40", state: "done" },
      { who: "System", action: "PO-0438 issued to vendor", time: "07 Oct, 10:41", state: "done" },
    ],
    budget: { name: "Software & Licences", annual: 22_000_000, usedPct: 61, afterPct: 64 },
    expense: "EXP-2241",
    payments: "Paid in full 08 Oct",
    receipt: "Licence record will be renewed until 09 Nov 2027",
    receivedNote: "Licence renewed until 09 Nov 2027",
  },
  {
    id: "pr-0431",
    code: "PR-0431",
    title: "Cisco Catalyst switches x2",
    boardTitle: "Cisco Catalyst switches x2",
    amount: 2_480_000,
    amountLabel: "LKR 2.48M",
    requestedBy: "Tharindu Silva",
    department: "IT",
    requestedOn: "22 Sep 2026",
    boardDate: "08 Oct",
    status: "Received",
    vendor: "Cisco Partner - Millennium IT",
    po: "PO-0431",
    expectedDelivery: "08 Oct 2026",
    budgetLine: "IT Infrastructure",
    costCentre: "CC-IT-04",
    paymentTerms: "30% advance, 70% on delivery",
    lineItems: [
      { item: "Cisco Catalyst 9300 48-port", spec: "Network Advantage licence", qty: 2, unitPrice: 1_090_000 },
      { item: "SmartNet support", spec: "3 years, 8x5xNBD", qty: 2, unitPrice: 150_000 },
    ],
    approvals: [
      { who: "Tharindu Silva", action: "Submitted request", time: "22 Sep, 10:00", state: "done" },
      { who: "Kasun Perera", action: "Manager approved", time: "22 Sep, 15:30", state: "done" },
      { who: "Imalka Methmina", action: "Finance approved - budget OK", time: "23 Sep, 09:05", state: "done" },
      { who: "System", action: "PO-0431 issued to vendor", time: "23 Sep, 09:06", state: "done" },
      { who: "Tharindu Silva", action: "Goods received - 2 assets added", time: "08 Oct, 14:00", state: "done" },
    ],
    budget: { name: "IT Infrastructure", annual: 60_000_000, usedPct: 55, afterPct: 59 },
    expense: "EXP-2198",
    payments: "Paid in full 10 Oct",
    receipt: "2 assets added to register",
    receivedNote: "2 assets added to register",
  },
  {
    id: "pr-0391",
    code: "PR-0391",
    title: "MacBook Pro 14 (M3 Pro) for Finance",
    boardTitle: "MacBook Pro 14 for Finance",
    amount: 685_000,
    amountLabel: "LKR 685K",
    requestedBy: "Imalka Methmina",
    department: "Finance",
    requestedOn: "02 Feb 2026",
    boardDate: "12 Feb",
    status: "Received",
    archived: true,
    vendor: "iCentre Colombo",
    po: "PO-0391",
    expectedDelivery: "12 Feb 2026",
    budgetLine: "IT Infrastructure",
    costCentre: "CC-FIN-01",
    paymentTerms: "100% on delivery",
    lineItems: [{ item: "MacBook Pro 14 (M3 Pro)", spec: "18 GB RAM, 512 GB SSD, AppleCare", qty: 1, unitPrice: 685_000 }],
    approvals: [
      { who: "Imalka Methmina", action: "Submitted request", time: "02 Feb, 09:00", state: "done" },
      { who: "Kasun Perera", action: "Manager approved", time: "03 Feb, 11:20", state: "done" },
      { who: "Imalka Methmina", action: "Finance approved - budget OK", time: "05 Feb, 10:00", state: "done" },
      { who: "System", action: "PO-0391 issued to vendor", time: "05 Feb, 10:01", state: "done" },
      { who: "Tharindu Silva", action: "Goods received - AV-LAP-0231 added", time: "12 Feb, 15:30", state: "done" },
    ],
    budget: { name: "IT Infrastructure", annual: 54_000_000, usedPct: 6, afterPct: 7 },
    expense: "EXP-2103",
    payments: "Paid in full 14 Feb",
    receipt: "AV-LAP-0231 added to the Asset Register",
    receivedNote: "AV-LAP-0231 added to the Asset Register",
  },
];

export function getProcurementRequest(id: string): ProcurementRequest {
  return procurementRequests.find((r) => r.id === id.toLowerCase()) ?? procurementRequests[0]!;
}

export const procurementSteps = ["Requested", "Manager approved", "Finance approved", "PO issued", "Received"] as const;

/** Number of completed workflow steps; the step at this index is the active one. */
export function completedSteps(status: ProcurementStatus, approvals: ApprovalEntry[]): number {
  switch (status) {
    case "Requested":
      return 1;
    case "Finance approval":
      return 2;
    case "PO issued":
      return 3;
    case "Received":
      return 5;
    case "Rejected":
      return approvals.filter((a) => a.state === "done").length;
  }
}
