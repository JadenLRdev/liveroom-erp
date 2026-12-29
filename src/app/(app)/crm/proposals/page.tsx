import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, Zap } from "lucide-react";
import { DocumentsWorkspace } from "@/components/crm/documents";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Flow, IconTile, PageHeader } from "@/components/ui/misc";
import { contractAutomation } from "@/lib/mock/crm";
import { getDocuments } from "@/server/crm/queries";

export const metadata: Metadata = { title: "Proposals & Contracts" };

export default async function ProposalsPage() {
  const docs = await getDocuments();
  return (
    <>
      <PageHeader breadcrumb="CRM & Sales / Proposals & Contracts" title="Proposals & Contracts" />

      <DocumentsWorkspace
        contracts={docs.contracts}
        proposals={docs.proposals}
        templates={docs.templates}
        counts={docs.counts}
        canWrite={false}
        initialTab="Contracts"
        aside={
          <div className="flex flex-col gap-4">
            <Card>
              <CardHeader title="E-signature status" />
              <div className="grid grid-cols-3 gap-2.5">
                {docs.eSignature.map((s) => (
                  <div key={s.label} className="flex flex-col items-center gap-0.5 rounded-control bg-subtle py-3">
                    <span className="text-[22px] leading-[28px] font-extrabold text-ink tabular-nums">{s.value}</span>
                    <span className="text-xs text-muted">{s.label}</span>
                  </div>
                ))}
              </div>
            </Card>

            <Card className="gap-2.5">
              <CardHeader icon={<IconTile icon={Zap} tone="orange" />} title="When a contract is signed" />
              {contractAutomation.map((a) => (
                <div key={a.text} className="flex flex-col gap-1.5 rounded-control border border-line p-2.5">
                  <Flow from={a.from} to={a.to} />
                  <span className="text-[13px] font-semibold text-ink">{a.text}</span>
                </div>
              ))}
              <Button variant="soft" iconRight={ArrowRight} href="/admin/integrations" className="w-full">
                View workflow
              </Button>
            </Card>

            <Card className="gap-2">
              <CardHeader title="Renewals in 60 days" />
              <div className="flex flex-col">
                {docs.renewals.map((r) => (
                  <Link
                    key={r.name}
                    href={r.href}
                    className="flex h-[38px] items-center justify-between gap-2 text-[13px] font-semibold text-ink hover:text-primary"
                  >
                    {r.name}
                    <Badge tone={r.tone}>{r.status}</Badge>
                  </Link>
                ))}
                {docs.renewals.length === 0 && <p className="py-3 text-[13px] text-muted">No retainers end in the next 60 days.</p>}
              </div>
            </Card>
          </div>
        }
      />
    </>
  );
}