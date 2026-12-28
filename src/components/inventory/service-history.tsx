import Link from "next/link";
import { Card, CardHeader } from "@/components/ui/card";
import { StatusBadge } from "@/components/domain/status";
import { formatLKR } from "@/lib/utils";
import type { Asset } from "./asset-store";
import type { ServiceRecord } from "./maintenance";

export function ServiceHistory({ rows, links = false }: {
  rows: { asset: Asset; record: ServiceRecord }[];
  links?: boolean;
}) {
  return <Card>
    <CardHeader title="Service history" subtitle={rows.length + " visits · Recorded cost " +
      formatLKR(rows.reduce((sum, r) => sum + (r.record.cost ?? 0), 0))} />
    {!rows.length && <p className="text-sm text-muted">No completed or cancelled visits match.</p>}
    <ol className="divide-y divide-line">
      {rows.map(({ asset, record }, i) => (
        <li key={asset.id + "-" + i} className="space-y-2 py-3 text-sm">
          <div className="flex flex-wrap items-center justify-between gap-2">
            {links && <Link className="font-semibold text-primary hover:underline" href={"/inventory/assets/" + asset.id}>
              {asset.tag} · {asset.name}
            </Link>}
            <StatusBadge status={record.outcome} tone={record.outcome === "Completed" ? "success" : "neutral"} />
            {record.outcome === "Completed" && <strong>{record.cost === undefined ? "Cost unknown" : formatLKR(record.cost)}</strong>}
          </div>
          <p className="font-semibold">{record.task}</p>
          <p>{record.notes}</p>
          <p className="text-ink-2">{[record.provider, record.date && "Scheduled " + record.date,
            record.started && "Started " + record.started, record.outcome + " " + record.closed].filter(Boolean).join(" · ")}</p>
        </li>
      ))}
    </ol>
  </Card>;
}
