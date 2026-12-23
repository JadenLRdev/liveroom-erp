import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FolderKanban, Mail, Receipt, Target, Wallet } from "lucide-react";
import { InteractionsCard } from "@/components/crm/client-actions";
import { StatusBadge } from "@/components/domain/status";
import { ModuleTag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { LinkRow } from "@/components/ui/interactive";
import { Avatar, KpiCard, PageHeader, Progress } from "@/components/ui/misc";
import { TD, TH, THead, Table } from "@/components/ui/table";
import { clients } from "@/lib/mock/crm";
import { getClientProfile } from "@/server/crm/queries";

export const metadata: Metadata = { title: "Client Profile" };

// Mock data: all client ids are known, so Next.js can build these pages ahead of time.
export function generateStaticParams() {
  return clients.map((c) => ({ id: c.slug }));
}

const stageTone = { Won: "success", Negotiation: "orange", Proposal: "info", Qualified: "primary", Lead: "neutral", Lost: "danger" } as const;

export default async function ClientProfilePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const p = await getClientProfile(id);
  if (!p) notFound();
  const { client, kpis } = p;
  const primaryEmail = p.contacts[0]?.email || client.contactEmail;

  return (
    <>
      <PageHeader
        backHref="/crm/clients"
        breadcrumb={`CRM & Sales / Clients / ${client.name}`}
        title={client.legalName}
        badge={<StatusBadge status={p.badge} tone={p.badge === "Active customer" ? "success" : p.badge === "Customer" ? "primary" : "neutral"} />}
        subtitle={`${client.industry || "Industry not set"} | ${client.address || client.city || "No address"} | Customer since ${client.since} | Owner: ${client.owner}${client.phones.length ? ` | ${client.phones.join(", ")}` : ""}`}
        actions={
          <Button icon={Mail} href={primaryEmail ? `mailto:${primaryEmail}` : "#"}>
            Email
          </Button>
        }
      />

      <div className="grid grid-cols-4 gap-4">
        <KpiCard label="Lifetime Value" value={kpis.lifetime} icon={Wallet} delta={kpis.lifetimeDelta} note="this year" />
        <KpiCard label="Open Deals" value={kpis.openDeals} icon={Target} delta={kpis.openValue} deltaTone="primary" note="in pipeline" href="/crm/pipeline" />
        <KpiCard
          label="Active Projects"
          value={kpis.activeProjects}
          icon={FolderKanban}
          delta={kpis.projectNote}
          deltaTone={kpis.projectNote === "On track" ? "success" : kpis.projectNote === "Delayed" ? "danger" : kpis.projectNote === "None" ? "neutral" : "warning"}
          note={kpis.projectCode}
          href={p.projects[0]?.href ?? "/projects"}
        />
        <KpiCard
          label="Outstanding"
          value={kpis.outstanding}
          icon={Receipt}
          delta={kpis.outstandingDue}
          deltaTone={kpis.outstandingDue === "Settled" ? "success" : kpis.outstandingDue.startsWith("Overdue") ? "danger" : "warning"}
          note={kpis.outstandingNote}
          href={p.invoices[0]?.href ?? "/finance/invoices"}
        />
      </div>

      <div className="grid grid-cols-2 gap-5">
        <Card className="gap-1">
          <CardHeader
            title={
              <span className="flex items-center gap-2.5">
                <ModuleTag>CRM</ModuleTag> Deals
              </span>
            }
            action="Pipeline"
            actionHref="/crm/pipeline"
          />
          <div className="flex flex-col">
            {p.deals.map((d) => (
              <Link key={d.id} href={`/crm/deals/${d.id}`} className="flex items-center justify-between gap-3 border-b border-line py-3 last:border-b-0 hover:bg-subtle">
                <span className="flex flex-col gap-0.5">
                  <span className="text-[13px] font-semibold text-ink">{d.title}</span>
                  <span className="text-xs text-muted">{d.meta}</span>
                </span>
                <StatusBadge status={d.stage} tone={stageTone[d.stage]} />
              </Link>
            ))}
            {p.deals.length === 0 && <p className="py-6 text-center text-[13px] text-muted">No deals yet.</p>}
          </div>
        </Card>

        <Card className="gap-1">
          <CardHeader
            title={
              <span className="flex items-center gap-2.5">
                <ModuleTag>Projects</ModuleTag> Projects
              </span>
            }
            action="Open"
            actionHref="/projects"
          />
          <div className="flex flex-col">
            {p.projects.map((pr) => (
              <Link key={pr.code} href={pr.href} className="flex flex-col gap-2.5 border-b border-line py-3 last:border-b-0 hover:bg-subtle">
                <span className="flex items-center justify-between gap-3">
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[13px] font-semibold text-ink">
                      {pr.code} {pr.title}
                    </span>
                    <span className="text-xs text-muted">{pr.meta}</span>
                  </span>
                  <StatusBadge status={pr.status} />
                </span>
                <Progress value={pr.progress} tone={pr.status === "Completed" ? "success" : "primary"} className="max-w-[480px]" />
              </Link>
            ))}
            {p.projects.length === 0 && <p className="py-6 text-center text-[13px] text-muted">No projects linked to this client.</p>}
          </div>
        </Card>
      </div>

      <div className="grid grid-cols-2 gap-5">
        <Card>
          <CardHeader
            title={
              <span className="flex items-center gap-2.5">
                <ModuleTag>Finance</ModuleTag> Invoices
              </span>
            }
            action="All invoices"
            actionHref="/finance/invoices"
          />
          <Table>
            <THead>
              <TH>Invoice</TH>
              <TH>Issued</TH>
              <TH align="right">Amount</TH>
              <TH>Status</TH>
            </THead>
            <tbody>
              {p.invoices.map((inv) => (
                <LinkRow key={inv.code} href={inv.href}>
                  <TD className="font-semibold text-ink">{inv.code}</TD>
                  <TD>{inv.issued}</TD>
                  <TD align="right" className="font-semibold text-ink tabular-nums">
                    {inv.amount}
                  </TD>
                  <TD>
                    <StatusBadge status={inv.status} />
                  </TD>
                </LinkRow>
              ))}
              {p.invoices.length === 0 && (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-[13px] text-muted">
                    No invoices issued yet.
                  </td>
                </tr>
              )}
            </tbody>
          </Table>
        </Card>

        <Card className="gap-1">
          <CardHeader title="Contacts" />
          <div className="flex flex-col">
            {p.contacts.map((c) => (
              <div key={`${c.id}-${c.name}`} className="flex items-center gap-3 border-b border-line py-2.5 last:border-b-0">
                <Avatar name={c.name} size={36} />
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[13px] font-semibold text-ink">{c.name}</span>
                  <span className="text-xs text-muted">
                    {c.role}
                    {c.phone ? ` | ${c.phone}` : ""}
                  </span>
                </span>
                {c.email && (
                  <a
                    href={`mailto:${c.email}`}
                    aria-label={`Email ${c.name}`}
                    className="flex size-[30px] items-center justify-center rounded-[8px] bg-primary-softer text-primary hover:bg-primary-soft"
                  >
                    <Mail className="size-[15px]" strokeWidth={1.9} />
                  </a>
                )}
              </div>
            ))}
            {p.contacts.length === 0 && <p className="py-6 text-center text-[13px] text-muted">No contacts yet.</p>}
          </div>
        </Card>
      </div>

      <InteractionsCard clientId={client.id} interactions={p.interactions} deals={p.dealOptions} canWrite={false} />
    </>
  );
}