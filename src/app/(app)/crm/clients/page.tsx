import type { Metadata } from "next";
import { Building2, Check, Receipt, Wallet } from "lucide-react";
import { ClientsTable } from "@/components/crm/clients-table";
import { KpiCard, PageHeader } from "@/components/ui/misc";
import { getClients } from "@/server/crm/queries";

export const metadata: Metadata = { title: "Clients" };

export default async function ClientsPage() {
  const { rows, kpis } = await getClients();
  return (
    <>
      <PageHeader breadcrumb="CRM & Sales / Clients" title="Clients" />

      <div className="grid grid-cols-4 gap-4">
        <KpiCard label="Total Clients" value={kpis.total.value} icon={Building2} delta={kpis.total.delta} note={kpis.total.note} />
        <KpiCard label="Active Customers" value={kpis.active.value} icon={Check} delta={kpis.active.delta} note={kpis.active.note} href="/projects" />
        <KpiCard label="Lifetime Revenue" value={kpis.lifetime.value} icon={Wallet} delta={kpis.lifetime.delta} note={kpis.lifetime.note} href="/finance" />
        <KpiCard
          label="Outstanding"
          value={kpis.outstanding.value}
          icon={Receipt}
          delta={kpis.outstanding.delta}
          deltaTone="danger"
          note={kpis.outstanding.note}
          href="/finance/invoices"
        />
      </div>

      <ClientsTable rows={rows} />
    </>
  );
}