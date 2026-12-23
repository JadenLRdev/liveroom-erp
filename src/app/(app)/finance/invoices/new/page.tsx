import type { Metadata } from "next";
import { Eye, Send } from "lucide-react";
import { InvoiceEditor } from "@/components/finance/invoice-editor";
import { Button } from "@/components/ui/button";
import { PageHeader } from "@/components/ui/misc";

export const metadata: Metadata = { title: "Create Invoice" };

export default function CreateInvoicePage() {
  return (
    <>
      <PageHeader
        backHref="/finance/invoices"
        breadcrumb="Finance & Accounting / Invoices / New"
        title="Create Invoice"
        actions={
          <>
            <Button href="/finance/invoices">Save draft</Button>
            <Button icon={Eye} href="/finance/invoices/inv-2026-0418">
              Preview
            </Button>
            <Button variant="primary" icon={Send} href="/finance/invoices/inv-2026-0418">
              Save &amp; Send
            </Button>
          </>
        }
      />
      <InvoiceEditor />
    </>
  );
}
