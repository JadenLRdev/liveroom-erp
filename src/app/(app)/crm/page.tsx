import type { Metadata } from "next";
import Link from "next/link";
import { Check, Target, TrendingUp, Users } from "lucide-react";
import { TrendChart, chartColors } from "@/components/charts";
import { LinkChip } from "@/components/crm/crm-ui";
import { Card, CardHeader } from "@/components/ui/card";
import { Avatar, KpiCard, PageHeader, Progress } from "@/components/ui/misc";
import { getOverview } from "@/server/crm/queries";

export const metadata: Metadata = { title: "CRM Overview" };

export default async function CrmOverviewPage() {
  const { kpis, trend, topPerformers, funnel, funnelLabel, recentWins } = await getOverview();
  const funnelMax = Math.max(1, funnel[0]?.count ?? 1);
  return (
    <>
      <PageHeader breadcrumb="CRM & Sales / Overview" title="Sales Performance" />

      <div className="grid grid-cols-4 gap-4">
        <KpiCard label="Open Pipeline" value={kpis.openPipeline} icon={Target} delta={kpis.openDelta} note={kpis.openNote} href="/crm/pipeline" />
        <KpiCard
          label="Won This Quarter"
          value={kpis.wonQuarter}
          icon={Check}
          delta={kpis.wonDelta}
          deltaTone={kpis.wonDelta.startsWith("-") ? "danger" : "success"}
          note={kpis.wonNote}
          href="/crm/proposals"
        />
        <KpiCard label="Win Rate" value={kpis.winRate} icon={TrendingUp} delta={kpis.winRateDelta} deltaTone={kpis.winRateUp ? "success" : "danger"} note={kpis.winRateNote} />
        <KpiCard
          label={kpis.newLeadsLabel}
          value={kpis.newLeads}
          icon={Users}
          delta={kpis.newLeadsDelta}
          deltaTone={kpis.newLeadsDelta.startsWith("-") ? "danger" : "success"}
          note={kpis.newLeadsNote}
          href="/crm/leads"
        />
      </div>

      <div className="grid grid-cols-[1fr_360px] gap-5">
        <Card>
          <CardHeader
            title="Won Revenue vs Target"
            subtitle="LKR millions per month"
            action={
              <div className="flex items-center gap-4 text-xs font-medium text-ink-2">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-ink" /> Won
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-muted" /> Target
                </span>
              </div>
            }
          />
          <TrendChart
            data={trend}
            xKey="month"
            height={172}
            series={[
              { key: "won", label: "Won", color: chartColors.dark },
              { key: "target", label: "Target", color: chartColors.grey, dashed: true, area: false },
            ]}
          />
        </Card>

        <Card>
          <CardHeader title="Top Performers" subtitle="Won value this quarter" />
          <div className="flex flex-col gap-3.5">
            {topPerformers.map((p) => (
              <div key={p.name} className="flex items-center gap-3">
                <Avatar name={p.name} size={36} />
                <div className="flex min-w-0 flex-1 flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-semibold text-ink">{p.name}</span>
                    <span className="font-bold text-ink tabular-nums">{p.won}</span>
                  </div>
                  <Progress value={Math.min(100, p.pct)} />
                  <span className="text-[11px] text-muted">{p.pct}% of quarterly target</span>
                </div>
              </div>
            ))}
            {topPerformers.length === 0 && <p className="py-6 text-center text-[13px] text-muted">No deals won this quarter yet.</p>}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-[1fr_360px] gap-5">
        <Card>
          <CardHeader title="Conversion Funnel" subtitle={`${funnelLabel}, number of opportunities`} action="Pipeline" actionHref="/crm/pipeline" />
          <div className="flex flex-col gap-2.5">
            {funnel.map((s) => (
              <div key={s.stage} className="flex h-[30px] items-center gap-3.5">
                <span className="w-[90px] shrink-0 text-[13px] font-semibold text-ink">{s.stage}</span>
                <div className="flex flex-1 items-center gap-3.5">
                  <div
                    className="flex h-[30px] min-w-12 items-center rounded-[8px] px-3 text-[13px] font-bold text-white"
                    style={{ width: `${(s.count / funnelMax) * 75}%`, background: s.color }}
                  >
                    {s.count}
                  </div>
                  <span className="text-xs whitespace-nowrap text-muted">{s.note}</span>
                </div>
              </div>
            ))}
          </div>
        </Card>

        <Card className="gap-3">
          <CardHeader title="Recent Wins" />
          <div className="flex flex-col gap-2.5">
            {recentWins.map((w) => (
              <div key={w.dealId} className="flex flex-col gap-2 rounded-control border border-line p-[13px] transition-colors hover:bg-subtle">
                <Link href={`/crm/deals/${w.dealId}`} className="flex items-center justify-between text-[13px] font-bold text-ink">
                  <span className="hover:underline">{w.client}</span>
                  <span className="tabular-nums">{w.value}</span>
                </Link>
                {w.links.length > 0 && (
                  <div className="flex items-center gap-1.5">
                    {w.links.map((l) => (
                      <LinkChip key={l.label} chip={l} />
                    ))}
                  </div>
                )}
              </div>
            ))}
            {recentWins.length === 0 && <p className="py-6 text-center text-[13px] text-muted">No won deals yet.</p>}
          </div>
        </Card>
      </div>
    </>
  );
}