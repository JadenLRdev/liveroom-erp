"use client";

import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Calendar, Filter, RotateCcw } from "lucide-react";
import { DonutChart } from "@/components/charts";
import { StatusBadge } from "@/components/domain/status";
import { Badge, ModuleTag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Tabs } from "@/components/ui/interactive";
import { Avatar, LegendDot } from "@/components/ui/misc";
import { Cell2, TD, TH, THead, Table } from "@/components/ui/table";
import type { Expense, ExpenseStatus } from "@/lib/mock/finance";
import { cn, formatNumber } from "@/lib/utils";
import { SelectMenu, ToolbarSearch } from "./dropdown";

type QueueItem = { expenseId: string; title: string; amount: number; meta: string };
type Decision = "Approved" | "Rejected";

export function ExpensesWorkspace({
  expenses: initialExpenses,
  queue,
  tabCounts,
  categories,
  filterCategories,
  months,
}: {
  expenses: Expense[];
  queue: QueueItem[];
  tabCounts: Record<"all" | ExpenseStatus, number>;
  categories: { name: string; value: number; color: string }[];
  filterCategories: string[];
  months: string[];
}) {
  const router = useRouter();
  const [expenses, setExpenses] = useState(initialExpenses);
  const [decisions, setDecisions] = useState<Record<string, Decision>>({});
  const [tab, setTab] = useState<"all" | ExpenseStatus>("all");
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState(filterCategories[0] ?? "All categories");

  const decide = (id: string, decision: Decision | null) => {
    setDecisions((d) => {
      const next = { ...d };
      if (decision) next[id] = decision;
      else delete next[id];
      return next;
    });
    setExpenses((list) => list.map((e) => (e.id === id ? { ...e, status: decision ?? "Pending" } : e)));
  };

  const counts = useMemo(() => {
    const c = { ...tabCounts };
    for (const d of Object.values(decisions)) {
      c.Pending -= 1;
      c[d] += 1;
    }
    return c;
  }, [tabCounts, decisions]);

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return expenses.filter((e) => {
      if (tab !== "all" && e.status !== tab) return false;
      if (category !== filterCategories[0] && !e.category.toLowerCase().startsWith(category.toLowerCase())) return false;
      if (q && ![e.description, e.category, e.submittedBy].some((v) => v.toLowerCase().includes(q))) return false;
      return true;
    });
  }, [expenses, tab, category, query, filterCategories]);

  const pending = queue.filter((q) => !decisions[q.expenseId]).length;

  return (
    <>
      <Tabs
        value={tab}
        onChange={(v) => setTab(v as typeof tab)}
        items={[
          { label: "All", value: "all", count: counts.all },
          { label: "Pending approval", value: "Pending", count: counts.Pending },
          { label: "Approved", value: "Approved", count: counts.Approved },
          { label: "Reimbursed", value: "Reimbursed", count: counts.Reimbursed },
          { label: "Rejected", value: "Rejected", count: counts.Rejected },
        ]}
      />

      <div className="grid grid-cols-[1fr_320px] items-start gap-5">
        <Card className="gap-3.5 p-4">
          <div className="flex items-center justify-between gap-3">
            <ToolbarSearch value={query} onChange={setQuery} placeholder="Search expenses" className="w-[240px]" />
            <div className="flex items-center gap-2">
              <SelectMenu
                icon={Filter}
                size="sm"
                options={filterCategories}
                value={category}
                onChange={setCategory}
                prefix={category === filterCategories[0] ? undefined : "Category"}
              />
              <SelectMenu icon={Calendar} size="sm" options={months} />
            </div>
          </div>

          <Table>
            <THead>
              <TH>Date</TH>
              <TH>Description</TH>
              <TH>Source</TH>
              <TH>Submitted by</TH>
              <TH align="right">Amount</TH>
              <TH>Status</TH>
            </THead>
            <tbody>
              {rows.map((e) => (
                <tr
                  key={e.id}
                  onClick={e.href ? () => router.push(e.href!) : undefined}
                  className={cn("border-b border-line last:border-b-0", e.href && "cursor-pointer hover:bg-subtle")}
                >
                  <TD className="font-semibold text-ink">{e.date}</TD>
                  <TD>
                    <Cell2 title={e.description} sub={e.category} />
                  </TD>
                  <TD>{e.source === "Inventory" ? <ModuleTag>Inventory</ModuleTag> : <span className="text-xs">Employee</span>}</TD>
                  <TD>
                    <span className="flex items-center gap-2">
                      <Avatar name={e.submittedBy} size={24} />
                      {e.submittedBy}
                    </span>
                  </TD>
                  <TD align="right" className="font-bold text-ink tabular-nums">
                    {formatNumber(e.amount)}
                  </TD>
                  <TD>
                    <StatusBadge status={e.status} />
                  </TD>
                </tr>
              ))}
              {rows.length === 0 && (
                <tr>
                  <td colSpan={6} className="px-4 py-10 text-center text-[13px] text-muted">
                    No expenses match these filters.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card>

        <div className="flex flex-col gap-4">
          <Card className="gap-3">
            <CardHeader
              title="Approval Queue"
              action={pending > 0 ? <Badge tone="orange">{pending} pending</Badge> : <Badge tone="success">All clear</Badge>}
            />
            {queue.map((q) => {
              const decision = decisions[q.expenseId];
              return (
                <div key={q.expenseId} className="flex flex-col gap-2.5 rounded-control border border-line p-3">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13px] font-semibold text-ink">{q.title}</span>
                      <span className="text-[13px] font-bold text-ink tabular-nums">LKR {formatNumber(q.amount)}</span>
                    </div>
                    <span className="text-xs text-muted">{q.meta}</span>
                  </div>
                  {decision ? (
                    <div className="flex items-center justify-between gap-2">
                      <StatusBadge status={decision} />
                      <button
                        type="button"
                        onClick={() => decide(q.expenseId, null)}
                        className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
                      >
                        <RotateCcw className="size-3.5" />
                        Undo
                      </button>
                    </div>
                  ) : (
                    <div className="flex items-center gap-2">
                      <Button variant="primary" size="sm" onClick={() => decide(q.expenseId, "Approved")}>
                        Approve
                      </Button>
                      <Button size="sm" onClick={() => decide(q.expenseId, "Rejected")}>
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              );
            })}
          </Card>

          <Card className="gap-3">
            <CardHeader title="By Category" subtitle="October 2026" />
            <div className="flex items-center gap-4">
              <DonutChart
                data={categories}
                size={120}
                thickness={20}
                center={
                  <>
                    <span className="text-base font-extrabold text-ink">33.1M</span>
                    <span className="text-[11px] text-muted">LKR</span>
                  </>
                }
              />
              <div className="flex flex-1 flex-col gap-2">
                {categories.map((c) => (
                  <LegendDot key={c.name} color={c.color} label={c.name} value={`${c.value}%`} />
                ))}
              </div>
            </div>
          </Card>
        </div>
      </div>
    </>
  );
}
