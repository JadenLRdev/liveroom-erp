import { assets, licenses, type AssetCategory, type ProcurementRequest } from "@/lib/mock/inventory";
import { today, type Records } from "./additions";

// The reference orders mix hardware with support, delivery and installation.
// Only the hardware line creates individual assets.
const equipment: Record<string, AssetCategory> = {
  "pr-0442": "Laptop", "pr-0446": "Monitor", "pr-0443": "Furniture",
};

export function receive(data: Records, order: ProcurementRequest) {
  const date = today();
  const renew = order.id === "pr-0447" ? ["lic-m365", "2027-10-28"] :
    order.id === "pr-0438" ? ["lic-figma", "2027-11-09"] : null;
  if (renew) {
    const product = licenses.find(l => l.id === renew[0]);
    if (!product) return "The subscription could not be found.";
    data.renewed = { ...data.renewed, [product.id]: { ...product, renews: renew[1] } };
    return;
  }
  if (order.id === "pr-0444") {
    const renews = String(Number(date.slice(0, 4)) + 1) + date.slice(4);
    for (const [index, line] of order.lineItems.entries()) {
      if (data.licenses.some(l => l.product.toLowerCase() === line.item.toLowerCase()))
        return "This subscription already exists: " + line.item;
      data.licenses.unshift({
        id: order.id + "-" + index, product: line.item, vendor: order.vendor,
        annual: line.qty * line.unitPrice, seatsTotal: line.qty, seatsUsed: line.qty,
        renews, daysToRenewal: 365, status: "Active",
      });
    }
    return;
  }
  const category = equipment[order.id];
  if (!category) return "No receipt mapping is available for this request.";
  const line = order.lineItems[0];
  for (let i = 0; i < line.qty; i++) {
    const tag = order.id === "pr-0442" ? "AV-LAP-" + String(240 + i).padStart(4, "0") :
      "AV-" + order.po.slice(3) + "-" + (i + 1);
    const serial = "TEMP-" + tag;
    if ([...assets, ...data.assets].some(a => a.tag.toUpperCase() === tag || a.serial.toUpperCase() === serial))
      return "An asset already uses " + tag + " or its temporary serial. No items were received.";
    data.assets.unshift({
      id: "local-" + tag.toLowerCase(), name: line.item, model: line.spec, category,
      tag, serial, status: "Available", location: "Store room", locationDetail: "Store room", assignedTo: null,
      value: line.unitPrice, bookValue: line.unitPrice, purchaseDate: date, vendor: order.vendor,
      usefulLifeYears: 3, warranty: "Not specified", depreciation: [], maintenance: [],
      po: { requestId: order.id, number: order.po, approved: order.approvals.find(a => a.action.startsWith("Finance approved"))?.time ?? date },
      expense: { id: order.expense ?? "", category: order.budgetLine },
      history: [{ who: "Inventory", title: "Received from " + order.po, sub: date + " · Temporary serial" }],
    });
  }
}
