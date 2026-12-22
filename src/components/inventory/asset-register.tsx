"use client";

import { useState } from "react";
import type { Asset, AssetStatus } from "../../lib/mock/inventory";

const colors: Record<AssetStatus, string> = {
  "In use": "bg-blue-50 text-blue-800",
  Available: "bg-emerald-50 text-emerald-800",
  Maintenance: "bg-amber-50 text-amber-900",
  Retired: "bg-slate-100 text-slate-600",
};
const statuses = Object.keys(colors) as AssetStatus[];

export function AssetRegister({ assets }: { assets: Asset[] }) {
  const [status, setStatus] = useState<AssetStatus | "All">("All");
  const [query, setQuery] = useState("");
  const [location, setLocation] = useState("");
  const locations = Array.from(new Set(assets.map(a => a.location))).sort();
  const term = query.trim().toLowerCase();
  const rows = assets.filter(a =>
    (status === "All" || a.status === status) &&
    (!location || a.location === location) &&
    [a.tag, a.name, a.serial, a.assignedTo, a.category].some(
      value => value?.toLowerCase().includes(term)
    )
  );

  function reset() {
    setStatus("All");
    setQuery("");
    setLocation("");
  }

  return (
    <main className="flex-1 bg-slate-100 px-4 py-10 font-sans text-slate-950 sm:px-10">
      <div className="mx-auto max-w-6xl space-y-6">
        <header>
          <p className="text-xs font-bold uppercase tracking-widest text-blue-800">LiveroomOne / Inventory</p>
          <h1 className="mt-2 text-3xl font-semibold tracking-tight">Asset register</h1>
          <p className="mt-1 text-sm text-slate-600">Sample data · Select a status to filter the register.</p>
        </header>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
          {(["All", ...statuses] as const).map(s => (
            <button key={s} type="button" aria-pressed={status === s} onClick={() => setStatus(s)}
              className={`rounded-xl border p-4 text-left ${status === s
                ? "border-slate-950 bg-slate-950 text-white"
                : "border-slate-200 bg-white hover:border-blue-500"}`}>
              <span className="text-sm">{s === "All" ? "All assets" : s}</span>
              <strong className="mt-2 block text-3xl">{s === "All" ? assets.length : assets.filter(a => a.status === s).length}</strong>
            </button>
          ))}
        </div>
        <section aria-label="Assets" className="overflow-hidden rounded-xl border border-slate-200 bg-white">
          <div className="flex flex-col gap-3 p-4 sm:flex-row">
            <input type="search" aria-label="Search assets" placeholder="Search by tag, name, serial, owner or category"
              value={query} onChange={e => setQuery(e.target.value)}
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            <select aria-label="Location" value={location} onChange={e => setLocation(e.target.value)}
              className="rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="">All locations</option>
              {locations.map(place => <option key={place}>{place}</option>)}
            </select>
            <button type="button" onClick={reset} className="rounded-lg bg-orange-400 px-4 py-2 text-sm font-semibold hover:bg-orange-300">Clear filters</button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full whitespace-nowrap text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
                <tr>{["Asset", "Category", "Location", "Assigned to", "Status"].map(h =>
                  <th key={h} scope="col" className="px-5 py-3">{h}</th>)}</tr>
              </thead>
              <tbody>
                {rows.map(a => (
                  <tr key={a.id} className="border-t border-slate-100">
                    <th scope="row" className="px-5 py-4 font-semibold">{a.name}
                      <span className="block font-mono text-xs font-normal text-slate-500">{a.tag}</span>
                    </th>
                    <td className="px-5">{a.category}</td>
                    <td className="px-5">{a.location}</td>
                    <td className="px-5">{a.assignedTo ?? "Unassigned"}</td>
                    <td className="px-5"><span className={`rounded-full px-3 py-1 text-xs font-medium ${colors[a.status]}`}>{a.status}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p role="status" className="border-t border-slate-100 p-4 text-sm text-slate-600">
            {rows.length ? `Showing ${rows.length} of ${assets.length} assets` : "No matching assets. Try clearing the filters."}
          </p>
        </section>
      </div>
    </main>
  );
}
