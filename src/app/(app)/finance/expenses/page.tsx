import type { Metadata } from "next";
import { Box, Clock, Download, Plus, Receipt, Wallet } from "lucide-react";
import { ExpensesWorkspace } from "@/components/finance/expenses-workspace";
import { Button } from "@/components/ui/button";
import { KpiCard, PageHeader } from "@/components/ui/misc";
import { approvalQueue, expenseCategories, expenseFilterCategories, expenseMonths, expenseTabCounts, expenses } from "@/lib/mock/finance";

export const metadata: Metadata = { title: "Expenses" };

export default function ExpensesPage() {
  return (
    <>
      <PageHeader
        breadcrumb="Finance & Accounting / Expenses"
        title="Expenses"
        actions={
          <>
            <Button icon={Download}>Export</Button>
            <Button variant="primary" icon={Plus} href="/finance/expenses/new">
              Record Expense
            </Button>
          </>
        }
      />

      <div className="grid grid-cols-4 gap-4">
        <KpiCard label="Spent (October)" value="LKR 33.1M" icon={Receipt} delta="+4.1%" deltaTone="warning" note="vs September" />
        <KpiCard label="Pending Approval" value="18" icon={Clock} delta="LKR 4.3M" deltaTone="warning" note="awaiting managers" />
        <KpiCard label="From Inventory" value="LKR 11.2M" icon={Box} delta="9 POs" deltaTone="info" note="auto-posted" href="/inventory/procurement" />
        <KpiCard label="Reimbursements Due" value="LKR 182K" icon={Wallet} delta="6 staff" deltaTone="neutral" note="next payroll" />
      </div>

      <ExpensesWorkspace
        expenses={expenses}
        queue={approvalQueue}
        tabCounts={expenseTabCounts}
        categories={expenseCategories}
        filterCategories={expenseFilterCategories}
        months={expenseMonths}
      />
    </>
  );
}
