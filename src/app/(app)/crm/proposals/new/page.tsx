import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { ProposalActions, ProposalHeaderBadge, ProposalProvider, ProposalWorkspace } from "@/components/crm/proposal-builder";
import { PageHeader } from "@/components/ui/misc";
import { proposalDraft } from "@/lib/mock/crm";
import { getProposalEditor } from "@/server/crm/queries";

export const metadata: Metadata = { title: "Proposal Builder" };

type Search = Promise<{ id?: string; deal?: string; template?: string }>;

// The address (?id= / ?deal= / ?template=) is read inside Suspense, so Next.js can still build the rest of the page ahead of time.
export default function ProposalBuilderPage({ searchParams }: { searchParams: Search }) {
  return (
    <Suspense fallback={<p className="text-sm text-muted">Loading proposal…</p>}>
      <Builder searchParams={searchParams} />
    </Suspense>
  );
}

async function Builder({ searchParams }: { searchParams: Search }) {
  const { id, deal, template } = await searchParams;
  const data = await getProposalEditor({ id, dealId: deal });
  if (!data) notFound();
  const p = data.proposal;
  return (
    // No login yet: the mock "prepared by" name is used as the current user.
    <ProposalProvider key={p?.id ?? "new"} data={data} canWrite={false} userName={proposalDraft.preparedBy} template={template}>
      <PageHeader
        backHref="/crm/proposals"
        breadcrumb={`CRM & Sales / Proposals / ${p ? `${p.code} v${p.version}` : "New"}`}
        title="Proposal Builder"
        badge={p ? <ProposalHeaderBadge /> : undefined}
        actions={<ProposalActions />}
      />
      <ProposalWorkspace />
    </ProposalProvider>
  );
}