import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Armchair, Laptop, Monitor, Network, Server, Smartphone } from "lucide-react";
import { Badge, ModuleTag } from "@/components/ui/badge";
import { IconTile } from "@/components/ui/misc";
import { cn } from "@/lib/utils";
import {
  assetStatusTone,
  licenseStatusTone,
  procurementStatusTone,
  type AssetCategory,
  type AssetStatus,
  type LicenseStatus,
  type ProcurementStatus,
} from "@/lib/mock/inventory";

export const categoryIcons: Record<AssetCategory, LucideIcon> = {
  Laptop,
  Monitor,
  Server,
  Network,
  Mobile: Smartphone,
  Furniture: Armchair,
};

export function AssetStatusBadge({ status }: { status: AssetStatus }) {
  return <Badge tone={assetStatusTone[status]}>{status}</Badge>;
}

export function LicenseStatusBadge({ status }: { status: LicenseStatus }) {
  return <Badge tone={licenseStatusTone[status]}>{status}</Badge>;
}

export function ProcurementStatusBadge({ status }: { status: ProcurementStatus }) {
  return <Badge tone={procurementStatusTone[status]}>{status}</Badge>;
}

/** Uppercase label + value pair used on detail pages. */
export function DetailField({ label, value, boxed, className }: { label: string; value: React.ReactNode; boxed?: boolean; className?: string }) {
  return (
    <div className={cn("flex min-w-0 flex-col gap-1", boxed && "rounded-control bg-subtle p-3", className)}>
      <span className="text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">{label}</span>
      <span className="text-[13px] font-semibold text-ink">{value}</span>
    </div>
  );
}

/** Bordered cross-module record row (icon, two lines, module tag). */
export function LinkedRecord({
  href,
  icon,
  title,
  sub,
  module,
}: {
  href: string;
  icon: LucideIcon;
  title: React.ReactNode;
  sub: React.ReactNode;
  module?: string;
}) {
  return (
    <Link href={href} className="flex items-center justify-between gap-3 rounded-control border border-line px-[11px] py-[9px] transition-colors hover:bg-subtle">
      <span className="flex min-w-0 items-center gap-2.5">
        <IconTile icon={icon} size={30} />
        <span className="flex min-w-0 flex-col gap-0.5">
          <span className="truncate text-[13px] font-semibold text-ink">{title}</span>
          <span className="truncate text-xs text-muted">{sub}</span>
        </span>
      </span>
      {module && <ModuleTag>{module}</ModuleTag>}
    </Link>
  );
}

/** Compact two-line list row with a trailing slot, separated by hairlines. */
export function ListRow({ href, title, sub, trailing }: { href: string; title: React.ReactNode; sub: React.ReactNode; trailing?: React.ReactNode }) {
  return (
    <Link href={href} className="-mx-2 flex items-center justify-between gap-3 border-b border-line px-2 py-[10px] transition-colors last:border-b-0 hover:bg-subtle">
      <span className="flex min-w-0 flex-col gap-0.5">
        <span className="truncate text-[13px] font-semibold text-ink">{title}</span>
        <span className="truncate text-xs text-muted">{sub}</span>
      </span>
      {trailing}
    </Link>
  );
}
