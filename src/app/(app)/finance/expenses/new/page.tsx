import type { Metadata } from "next";
import { Send } from "lucide-react";
import { ExpenseClaimForm } from "@/components/finance/expense-claim-form";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Submit Expense Claim" };

export default function SubmitExpensePage() {
  return (
    <>
      <PageHeader
        backHref="/finance/expenses"
        breadcrumb="Finance & Accounting / Expenses / New claim"
        title="Submit Expense Claim"
        actions={
          <>
            <Button href="/finance/expenses">Save draft</Button>
            <Button variant="primary" icon={Send} href="/finance/expenses">
              Submit for approval
            </Button>
          </>
        }
      />
      <ExpenseClaimForm />
    </>
  );
}
