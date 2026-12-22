import type { Metadata } from "next";
import { LeadsWorkspace } from "@/components/crm/leads";
import { PageHeader } from "@/components/ui/misc";
import { getLeads, getOwners } from "@/server/crm/queries";

export const metadata: Metadata = { title: "Leads" };

export default async function LeadsPage() {
  const [data, owners] = await Promise.all([getLeads(), getOwners()]);
  return (
    <>
      <PageHeader breadcrumb="CRM & Sales / Leads" title="Leads" />
      <LeadsWorkspace
        leads={data.leads}
        counts={data.counts}
        sources={data.sources}
        sourceOptions={data.sourceOptions}
        owners={owners}
        canWrite={false}
        initialOpen={false}
      />
    </>
  );
}