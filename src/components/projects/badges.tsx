"use client";

import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Flag, Receipt, Target } from "lucide-react";
import { Badge, toneOf, type Tone } from "@/components/ui/badge";
import type { Priority, TaskCategory } from "@/lib/mock/projects";
import { cn } from "@/lib/utils";

const priorityTone: Record<Priority, Tone> = { High: "danger", Medium: "warning", Low: "neutral" };

export function PriorityBadge({ priority, className }: { priority: Priority; className?: string }) {
  const t = toneOf(priorityTone[priority]);
  return (
    <span className={cn("inline-flex h-[21px] shrink-0 items-center gap-1 rounded-[6px] px-2 text-[11px] font-semibold whitespace-nowrap", t.bg, t.fg, className)}>
      <Flag className="size-3" strokeWidth={2} />
      {priority}
    </span>
  );
}

const categoryTone: Record<TaskCategory, Tone> = {
  Data: "neutral",
  Backend: "info",
  Frontend: "info",
  Finance: "primary",
  Security: "danger",
  Design: "success",
};

export function CategoryBadge({ category }: { category: TaskCategory }) {
  return (
    <Badge tone={categoryTone[category]} className="h-5 px-2 text-[11px]">
      {category}
    </Badge>
  );
}

/** Small linked record chip, e.g. a deal or invoice number. */
export function RecordChip({
  href,
  icon: Icon,
  children,
  iconClassName,
}: {
  href: string;
  icon: LucideIcon;
  children: React.ReactNode;
  iconClassName?: string;
}) {
  return (
    <Link
      href={href}
      onClick={(e) => e.stopPropagation()}
      className="inline-flex h-5 items-center gap-1 rounded-[6px] border border-line bg-primary-softer pr-2 pl-1.5 text-[11px] font-semibold text-primary hover:underline"
    >
      <Icon className={cn("size-3", iconClassName)} strokeWidth={2} />
      {children}
    </Link>
  );
}

export function DealChip({ deal }: { deal: string }) {
  return (
    <RecordChip href={`/crm/deals/${deal.toLowerCase()}`} icon={Target} iconClassName="text-primary-strong">
      {deal}
    </RecordChip>
  );
}

export function InvoiceChip({ invoice }: { invoice: string }) {
  return (
    <RecordChip href={`/finance/invoices/${invoice.toLowerCase()}`} icon={Receipt}>
      {invoice}
    </RecordChip>
  );
}