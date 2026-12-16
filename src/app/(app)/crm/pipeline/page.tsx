import { Suspense } from "react";
import type { Metadata } from "next";
import { Check, Clock, Target, TrendingUp } from "lucide-react";
import { PipelineBoard } from "@/components/crm/pipeline-board";
import { KpiCard, PageHeader } from "@/components/ui/misc";
import { getPipeline } from "@/server/crm/queries";

export const metadata: Metadata = { title: "Sales Pipeline" };

export default async function PipelinePage() {
  const data = await getPipeline();
  const { kpis } = data;
  return (
    <>
      <PageHeader breadcrumb="CRM & Sales / Pipeline" title="Sales Pipeline" />

      <div className="grid grid-cols-4 gap-4">
        <KpiCard label="Open Pipeline" value={kpis.openPipeline} icon={Target} delta={kpis.openDelta} note={kpis.openNote} />
        <KpiCard label="Weighted Forecast" value={kpis.weightedForecast} icon={TrendingUp} delta={kpis.weightedShare} deltaTone="primary" note={kpis.quarter} />
        <KpiCard label="Win Rate" value={kpis.winRate} icon={Check} delta={kpis.winRateDelta} deltaTone={kpis.winRateUp ? "success" : "danger"} note="this quarter" />
        <KpiCard label="Avg. Sales Cycle" value={kpis.avgCycle} icon={Clock} delta={kpis.avgCycleDelta} deltaTone={kpis.avgCycleUp ? "success" : "danger"} note="lead to contract" />
      </div>
          <Suspense fallback={<p className="text-sm text-muted-foreground">Loading pipeline…</p>}>

      <PipelineBoard
        deals={data.deals}
        quarters={data.quarters}
        owners={data.owners}
        clients={data.clients}
        managers={data.managers}
        canWrite={false}
        initialNew={null}
      />
      </Suspense>
    </>
  );
}