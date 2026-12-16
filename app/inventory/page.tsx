import Link from "next/link";
import {
  assets, assetCategories, licenses, maintenanceDue, procurementRequests,
} from "../../src/lib/mock/inventory";

export const metadata = { title: "Inventory overview | LiveroomOne" };

const palette = ["#00479a", "#f68e3f", "#142442", "#39877f", "#839acc"];
const number = new Intl.NumberFormat("en-US");
const percent = (part: number, total: number) => total ? Math.round(part * 100 / total) : 0;
const panel = "rounded-2xl border border-slate-200 bg-white p-5";

function Queue({ title, rows }: { title: string; rows: string[][] }) {
  return (
    <section className={panel}>
      <h2 className="flex items-center justify-between gap-2 font-semibold">
        {title}<span className="rounded-full bg-slate-100 px-2 py-1 text-xs">{rows.length}</span>
      </h2>
      {rows.length === 0 && <p className="mt-4 text-sm">No pending items</p>}
      <ul className="mt-3 divide-y divide-slate-100">
        {rows.map(([name, detail, state]) => (
          <li key={name + detail} className="flex items-center justify-between gap-2 py-3 text-sm">
            <div><strong className="font-medium">{name}</strong>
              <p className="mt-1 text-xs text-slate-600">{detail}</p>
            </div>
            <span className="shrink-0 rounded-md bg-blue-50 px-2 py-1 text-xs font-medium text-blue-900">{state}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}

export default function InventoryPage() {
  const inUse = assets.filter(a => a.status === "In use").length;
  const book = assets.reduce((sum, a) => sum + a.bookValue, 0);
  const open = procurementRequests.filter(r => r.status !== "Received" && r.status !== "Rejected");
  const soon = licenses.filter(l => l.daysToRenewal >= 0 && l.daysToRenewal <= 30)
    .sort((a, b) => a.daysToRenewal - b.daysToRenewal);
  const groups = assetCategories.map((name, i) => {
    const items = assets.filter(a => a.category === name);
    return {
      name, color: palette[i % palette.length], count: items.length,
      used: items.filter(a => a.status === "In use").length,
      value: items.reduce((sum, a) => sum + a.bookValue, 0),
    };
  });
  const stops = groups.map((g, i) => {
    const start = groups.slice(0, i).reduce((sum, item) => sum + item.value, 0);
    return book ? `${g.color} ${start * 100 / book}% ${(start + g.value) * 100 / book}%` : "";
  });
  const stats = [
    ["Total assets", assets.length, "Including retired equipment"],
    ["Book value", "LKR " + number.format(book), "After depreciation"],
    ["Utilization", percent(inUse, assets.length) + "%", `${inUse} of ${assets.length} assets in use`],
    ["Licences due", soon.length, "Within 30 days"],
  ];

  return (
    <main className="flex-1 bg-slate-100 px-4 py-10 font-sans text-slate-950 sm:px-10">
      <div className="mx-auto max-w-6xl space-y-5">
        <header className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-widest text-blue-800">LiveroomOne / Inventory</p>
            <h1 className="mt-2 text-3xl font-semibold tracking-tight">Inventory overview</h1>
            <p className="mt-1 text-sm text-slate-600">Sample data · Dates and renewal windows reflect the demo schedule.</p>
          </div>
          <Link href="/inventory/assets" className="rounded-lg bg-orange-400 px-5 py-3 text-sm font-semibold hover:bg-orange-300">
            Open asset register →
          </Link>
        </header>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {stats.map(([label, value, note], i) => (
            <div key={label} className={i === 0 ? "rounded-2xl bg-slate-950 p-5 text-white" : panel}>
              <p className="text-sm">{label}</p>
              <p className="my-2 text-2xl font-semibold tracking-tight">{value}</p>
              <p className="text-xs opacity-80">{note}</p>
            </div>
          ))}
        </div>
        <div className="grid gap-5 lg:grid-cols-2">
          <section className={panel}>
            <h2 className="font-semibold">Utilization by category</h2>
            {groups.map(g => (
              <div key={g.name} className="mt-4 text-sm">
                <div className="mb-1 flex justify-between">
                  <span>{g.name}</span><span>{g.used} of {g.count} in use</span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-blue-800" style={{ width: percent(g.used, g.count) + "%" }} />
                </div>
              </div>
            ))}
          </section>
          <section className={panel}>
            <h2 className="font-semibold">Book value by category</h2>
            <div className="mt-6 flex flex-wrap items-center justify-around gap-5">
              <div aria-hidden="true" className="grid size-44 place-items-center rounded-full"
                style={{background: book ? "conic-gradient(" + stops.join(",") + ")" : "#e2e8f0"}}>
                <div className="grid size-32 place-content-center rounded-full bg-white text-center">
                  <span className="text-xs text-slate-600">LKR</span><strong>{number.format(book)}</strong>
                </div>
              </div>
              <ul className="min-w-48 flex-1 space-y-4 text-sm">
                {groups.map(g => (
                  <li key={g.name} className="flex items-center gap-2">
                    <span className="size-3 rounded-full" style={{background: g.color}} />
                    {g.name}<span className="ml-auto tabular-nums">LKR {number.format(g.value)}</span>
                  </li>
                ))}
              </ul>
            </div>
          </section>
        </div>
        <div className="grid items-start gap-5 lg:grid-cols-3">
          <Queue title="Procurement in progress" rows={open.map(r => [r.title, r.code, r.status])} />
          <Queue title="Upcoming renewals" rows={soon.map(l => [l.product, l.renews, l.daysToRenewal + " days"])} />
          <Queue title="Maintenance schedule" rows={maintenanceDue.map(m => [m.name, m.sub, m.due])} />
        </div>
      </div>
    </main>
  );
}
