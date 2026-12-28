import type { License, ProcurementRequest } from "@/lib/mock/inventory";
import { formatLKR } from "@/lib/utils";

function download(filename: string, type: string, content: string) {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 30000);
}

export function exportLicenses(rows: License[]) {
  const csv = [
    ["Product", "Vendor", "Seats used", "Total seats", "Annual cost (LKR)", "Renewal date", "Status"],
    ...rows.map(l => [l.product, l.vendor, l.seatsUsed, l.seatsTotal, l.annual, l.renews, l.status]),
  ].map(row => row.map(cell => {
    const text = String(cell);
    const safe = /^\s*[=+@-]/.test(text) ? "'" + text : text;
    return '"' + safe.replaceAll('"', '""') + '"';
  }).join(",")).join("\r\n");
  download("inventory-licenses.csv", "text/csv;charset=utf-8", "\uFEFF" + csv);
}

export function downloadOrder(order: ProcurementRequest) {
  const escape = (s: string) => s.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");
  const rows = order.lineItems.map(line => `<tr>
    <td>${escape(line.item)}<br><small>${escape(line.spec)}</small></td>
    <td>${line.qty}</td><td>${formatLKR(line.unitPrice)}</td><td>${formatLKR(line.qty * line.unitPrice)}</td>
  </tr>`).join("");
  download(order.po + ".html", "text/html;charset=utf-8", `<!doctype html>
<html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>Purchase order · ${escape(order.po)}</title>
<style>
body{font:16px/1.55 system-ui;color:#111830;max-width:900px;margin:5% auto;padding:1rem}
header{border-bottom:3px solid #164890;color:#164890}table{width:100%;border-collapse:collapse}
td,th{padding:.7rem;text-align:right;border-bottom:1px solid #cbd5e1}td:first-child,th:first-child{text-align:left}
small,footer{color:#475569}footer{margin-top:3rem}
</style><header>Liveroom · Inventory<h1>Purchase order ${escape(order.po)}</h1></header>
<h2>${escape(order.title)}</h2><p>Vendor · ${escape(order.vendor)}<br>
Request · ${escape(order.code)} · ${escape(order.requestedOn)}<br>
Requested by · ${escape(order.requestedBy)} · ${escape(order.department)}</p>
<table><thead><tr><th>Item</th><th>Qty</th><th>Unit price</th><th>Amount</th></tr></thead>
<tbody>${rows}</tbody><tfoot><tr><th colspan="3">Total</th><th>${formatLKR(order.amount)}</th></tr></tfoot></table>
<p>Payment terms · ${escape(order.paymentTerms)}<br>Expected delivery · ${escape(order.expectedDelivery)}</p>
<footer>Demo purchase order · No order has been sent to a supplier.</footer></html>`);
}
