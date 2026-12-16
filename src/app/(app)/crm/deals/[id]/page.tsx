import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRight, Building2, Check, FolderKanban, Mail, Receipt, Users, Wallet, Zap } from "lucide-react";
import { IconLine, InfoTile } from "@/components/crm/crm-ui";
import { StatusBadge } from "@/components/domain/status";
import { Badge, ModuleTag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Flow, IconTile, PageHeader } from "@/components/ui/misc";
import { cn, formatNumber } from "@/lib/utils";
import { allDeals, stages } from "@/lib/mock/crm";
import { getDealDetail } from "@/server/crm/queries";

export const metadata: Metadata = { title: "Deal Detail" };

// Mock data: all deal ids are known, so Next.js can build these pages ahead of time.
export function generateStaticParams() {
  return allDeals.map((d) => ({ id: d.id }));
}

export default async function DealDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const detail = await getDealDetail(id);
  if (!detail) notFound();
  const { deal } = detail;
  const won = deal.stage === "Won";
  const lost = deal.stage === "Lost";
  const stageIdx = stages.indexOf(deal.stage as (typeof stages)[number]);

  return (
    <>
      <PageHeader
        backHref="/crm/pipeline"
        breadcrumb={`CRM & Sales / Pipeline / ${deal.code}`}
        title={detail.deal.heading}
        badge={<StatusBadge status={deal.stage} tone={won ? "success" : lost ? "danger" : "primary"} />}
        subtitle={`${deal.client} | Owner: ${deal.owner} | ${won ? `Closed ${deal.closedOn}` : lost ? `Lost ${deal.closedOn} - ${deal.lostReason ?? "no reason given"}` : `Expected close ${deal.close}`}`}
        actions={
          won ? (
            <>
              {detail.project && (
                <Button icon={FolderKanban} href={`/projects/${detail.project.id}`}>
                  Open project
                </Button>
              )}
              {detail.invoice ? (
                <Button variant="primary" icon={Receipt} href={`/finance/invoices/${detail.invoice.id}`}>
                  View invoice
                </Button>
              ) : detail.project ? (
                <Button variant="primary" icon={Receipt} href={`/projects/${detail.project.id}`}>
                  View billing schedule
                </Button>
              ) : null}
            </>
          ) : lost ? undefined : (
            <Button icon={FolderKanban} href="/crm/pipeline">
              Open board
            </Button>
          )
        }
      />

      <div className="card flex items-center gap-2.5 px-[21px] py-[17px]">
        {stages.map((s, i) => {
          const done = i < stageIdx || (won && i === stageIdx);
          const current = i === stageIdx && !won;
          return (
            <div key={s} className={cn("flex items-center gap-2.5", i < stages.length - 1 && "flex-1")}>
              <span className="flex shrink-0 items-center gap-2">
                <span
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full text-[11px] font-bold",
                    done ? "bg-primary-strong text-ink" : current ? "border-2 border-primary-strong bg-surface text-ink" : "border border-line-strong bg-surface text-muted",
                  )}
                >
                  {done ? <Check className="size-3" strokeWidth={3} /> : i + 1}
                </span>
                <span className={cn("text-[13px] font-semibold", done || current ? "text-ink" : "text-muted")}>{s}</span>
              </span>
              {i < stages.length - 1 && <span className={cn("h-0.5 flex-1 rounded-full", i < stageIdx ? "bg-primary-strong" : "bg-line")} />}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-[1fr_340px] items-start gap-5">
        <div className="flex flex-col gap-5">
          <Card>
            <CardHeader title="Deal Summary" />
            <div className="grid grid-cols-3 gap-3">
              <InfoTile label="Deal value" value={`LKR ${formatNumber(deal.value)}`} />
              <InfoTile label="Contract" value={detail.contractLabel} />
              <InfoTile label={won || lost ? "Close date" : "Expected close"} value={won || lost ? deal.closedOn : deal.close} />
              <InfoTile label="Billing" value={detail.billing} />
              <InfoTile label="Probability" value={won ? "100% - Won" : `${deal.probability}% - ${deal.stage}`} />
              <InfoTile label="Source" value={deal.source} />
            </div>
          </Card>

          <Card className="gap-2.5">
            <CardHeader
              icon={<IconTile icon={Zap} size={32} tone={won ? "orange" : "neutral"} />}
              title={won ? "Automation triggered when the deal was won" : "Automation that runs when this deal is won"}
              action="Integration Hub"
              actionHref="/admin/integrations"
            />
            {detail.automation.map((a) => (
              <Link
                key={a.title}
                href={a.href}
                className="flex items-center gap-3 rounded-control border border-line px-[13px] py-[13px] transition-colors hover:bg-subtle"
              >
                <span className={cn("flex size-7 shrink-0 items-center justify-center rounded-full", a.done ? "bg-success-soft text-success" : "bg-subtle text-muted")}>
                  <Check className="size-3.5" strokeWidth={2.4} />
                </span>
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                  <span className="text-[13px] font-semibold text-ink">{a.title}</span>
                  <span className="text-xs text-muted">{a.detail}</span>
                </span>
                {!a.done && <Badge tone="neutral">Pending</Badge>}
                {a.to ? <Flow from={a.from} to={a.to} /> : <ModuleTag>{a.from}</ModuleTag>}
              </Link>
            ))}
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card>
            <CardHeader title="Client" action="Profile" actionHref={`/crm/clients/${detail.client.id}`} />
            <div className="flex items-center gap-3">
              <IconTile icon={Building2} size={42} />
              <div className="flex min-w-0 flex-col gap-0.5">
                <span className="text-sm font-bold text-ink">{detail.client.legalName}</span>
                <span className="text-xs text-muted">{detail.client.meta}</span>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <IconLine icon={Users}>{detail.client.contact}</IconLine>
              <IconLine icon={Mail}>{detail.client.email}</IconLine>
              <IconLine icon={Wallet}>{detail.client.lifetime}</IconLine>
            </div>
          </Card>

          <Card>
            <CardHeader title="Deal Timeline" />
            <ol className="relative flex flex-col gap-3">
              <span className="absolute top-3 bottom-3 left-[3.5px] w-px bg-line" aria-hidden />
              {detail.timeline.map((t, i) => (
                <li key={`${t.title}-${t.date}`} className="relative flex items-center gap-2.5">
                  <span className={cn("size-2 shrink-0 rounded-full", i === 0 ? "bg-primary-strong" : "bg-line-strong")} />
                  <span className="flex flex-col gap-0.5">
                    <span className="text-[13px] font-semibold text-ink">{t.title}</span>
                    <span className="text-xs text-muted">{t.date}</span>
                  </span>
                </li>
              ))}
            </ol>
            {!won && !lost && (
              <Link href="/crm/pipeline" className="inline-flex items-center gap-1.5 text-[13px] font-semibold text-primary hover:underline">
                Move stage on the board <ArrowRight className="size-3.5" />
              </Link>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}