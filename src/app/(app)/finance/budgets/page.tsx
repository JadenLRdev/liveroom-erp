import type { Metadata } from "next";
import Link from "next/link";
import { Clock, Plus, Receipt, TrendingUp, Wallet } from "lucide-react";
import { BarsChart } from "@/components/charts";
import { PeriodSelect } from "@/components/finance/dropdown";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { KpiCard, PageHeader, Progress } from "@/components/ui/misc";
import { colors, departmentBudgets, fiscalYears, monthlySpend, projectBudgets } from "@/lib/mock/finance";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Budgets" };

const DEPT_ALERT = 85;
const PROJECT_ALERT = 80;

export default function BudgetsPage() {
  return (
    <>
      <PageHeader
        breadcrumb="Finance & Accounting / Budgets"
        title="Budgets"
        actions={
          <>
            <PeriodSelect options={fiscalYears} />
            <Button variant="primary" icon={Plus}>
              New Budget
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-4 gap-4">
        <KpiCard label="Annual Budget" value="LKR 420.0M" icon={Wallet} delta="72% used" deltaTone="info" note="FY 2026" />
        <KpiCard label="Spent YTD" value="LKR 302.1M" icon={Receipt} delta="+4.6%" deltaTone="danger" note="above plan" href="/finance/expenses" />
        <KpiCard label="Remaining" value="LKR 117.9M" icon={Clock} delta="Q4" deltaTone="neutral" note="2.5 months left" />
        <KpiCard label="Year-end Forecast" value="LKR 409.0M" icon={TrendingUp} delta="97%" note="of budget" />
      </div>

      <div className="grid grid-cols-[1fr_360px] gap-5">
        <Card>
          <CardHeader
            title="Budget vs Actual by Department"
            subtitle="Year to date"
            action={
              <div className="flex items-center gap-4 text-xs font-medium text-ink-2">
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-primary" /> Within plan
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="size-2 rounded-full bg-warning" /> Above {DEPT_ALERT}%
                </span>
              </div>
            }
          />
          <div className="flex flex-col gap-3.5">
            {departmentBudgets.map((d) => {
              const pct = Math.round((d.spent / d.budget) * 100);
              const alert = pct >= DEPT_ALERT;
              return (
                <div key={d.name} className="grid grid-cols-[130px_1fr_110px_56px] items-center gap-4">
                  <span className="text-[13px] font-semibold text-ink">{d.name}</span>
                  <div className="h-2.5 overflow-hidden rounded-full bg-line">
                    <div className={cn("h-full rounded-full", alert ? "bg-warning" : "bg-primary")} style={{ width: `${pct}%` }} />
                  </div>
                  <span className="text-[13px] font-medium text-ink-2 tabular-nums">
                    {d.spent.toFixed(1)}M / {d.budget}M
                  </span>
                  <Badge tone={alert ? "warning" : "info"} className="justify-center">
                    {pct}%
                  </Badge>
                </div>
              );
            })}
          </div>
        </Card>

        <Card>
          <CardHeader title="Project Budgets" action="Projects" actionHref="/projects" />
          <div className="flex flex-col gap-3.5">
            {projectBudgets.map((p) => {
              const alert = p.pct >= PROJECT_ALERT;
              return (
                <Link key={p.name} href={p.href} className="group flex flex-col gap-1.5">
                  <div className="flex items-center justify-between text-[13px]">
                    <span className="font-semibold text-ink group-hover:text-primary">{p.name}</span>
                    <span className={cn("font-bold tabular-nums", alert ? "text-warning" : "text-ink")}>{p.pct}%</span>
                  </div>
                  <Progress value={p.pct} tone={alert ? "warning" : "primary"} className="h-2" />
                </Link>
              );
            })}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader
          title="Monthly Spend vs Plan"
          subtitle="LKR millions, FY 2026"
          action={
            <div className="flex items-center gap-4 text-xs font-medium text-ink-2">
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-line-strong" /> Plan
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2 rounded-full bg-ink" /> Actual
              </span>
            </div>
          }
        />
        <BarsChart
          data={monthlySpend}
          xKey="month"
          height={170}
          showYAxis={false}
          series={[
            { key: "plan", label: "Plan", color: colors.greyLight },
            { key: "actual", label: "Actual", color: colors.dark },
          ]}
        />
      </Card>
    </>
  );
}
