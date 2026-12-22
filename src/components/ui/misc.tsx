import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight, ChevronLeft } from "lucide-react";
import { cn, initials } from "@/lib/utils";
import { toneOf, type Tone } from "./badge";

export function Progress({ value, tone = "primary", className }: { value: number; tone?: Tone | "strong"; className?: string }) {
  const color =
    tone === "strong"
      ? "bg-primary-strong"
      : tone === "primary"
        ? "bg-primary"
        : tone === "success"
          ? "bg-success"
          : tone === "warning"
            ? "bg-warning"
            : tone === "danger"
              ? "bg-danger"
              : "bg-ink-2";
  return (
    <div className={cn("h-1.5 w-full overflow-hidden rounded-full bg-line", className)}>
      <div className={cn("h-full rounded-full", color)} style={{ width: `${Math.min(100, Math.max(0, value))}%` }} />
    </div>
  );
}

const avatarTones = ["bg-primary-softer text-primary", "bg-warning-soft text-ink", "bg-success-soft text-success", "bg-danger-soft text-danger", "bg-info-soft text-primary"];

export function Avatar({ name, size = 30, className, tone }: { name: string; size?: number; className?: string; tone?: number }) {
  const t = avatarTones[(tone ?? name.charCodeAt(0) + name.length) % avatarTones.length];
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full font-bold", t, className)}
      style={{ width: size, height: size, fontSize: Math.max(8, Math.round(size * 0.34)) }}
    >
      {initials(name)}
    </span>
  );
}

export function IconTile({ icon: Icon, tone = "primary", size = 30, className }: { icon: LucideIcon; tone?: Tone; size?: number; className?: string }) {
  const t = toneOf(tone);
  return (
    <span
      className={cn("inline-flex shrink-0 items-center justify-center rounded-[8px]", tone === "primary" ? "bg-primary-softer text-primary" : cn(t.bg, t.fg), className)}
      style={{ width: size, height: size }}
    >
      <Icon style={{ width: size * 0.5, height: size * 0.5 }} strokeWidth={1.9} />
    </span>
  );
}

export function PageHeader({
  breadcrumb,
  title,
  backHref,
  badge,
  subtitle,
  actions,
}: {
  breadcrumb: string;
  title: React.ReactNode;
  backHref?: string;
  badge?: React.ReactNode;
  subtitle?: React.ReactNode;
  actions?: React.ReactNode;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-4">
      <div className="flex min-w-0 flex-col gap-1.5">
        <div className="flex items-center gap-2">
          {backHref && (
            <Link
              href={backHref}
              className="inline-flex h-[23px] items-center gap-1 rounded-[6px] border border-line bg-surface pr-2 pl-1.5 text-xs font-semibold text-ink-2 hover:bg-subtle"
            >
              <ChevronLeft className="size-3.5" />
              Back
            </Link>
          )}
          <span className="text-xs font-medium text-muted">{breadcrumb.split("/").map((s) => s.trim()).join("  /  ")}</span>
        </div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-[26px] leading-[33px] font-bold text-ink">{title}</h1>
          {badge}
        </div>
        {subtitle && <p className="text-sm text-ink-2">{subtitle}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-center gap-2.5">{actions}</div>}
    </div>
  );
}

export function KpiCard({
  label,
  value,
  icon,
  delta,
  deltaTone = "success",
  note,
  href,
}: {
  label: string;
  value: React.ReactNode;
  icon: LucideIcon;
  delta?: React.ReactNode;
  deltaTone?: Tone;
  note?: React.ReactNode;
  href?: string;
}) {
  const t = toneOf(deltaTone);
  const body = (
    <>
      <div className="flex items-center justify-between">
        <span className="text-[13px] font-medium text-ink-2">{label}</span>
        <IconTile icon={icon} />
      </div>
      <div className="text-[24px] leading-[30px] font-bold tracking-tight text-ink">{value}</div>
      {(delta || note) && (
        <div className="flex items-center gap-2 text-xs text-muted">
          {delta && <span className={cn("inline-flex h-[19px] items-center rounded-[6px] px-2 font-semibold", t.bg, t.fg)}>{delta}</span>}
          {note}
        </div>
      )}
    </>
  );
  const cls = "card flex flex-col gap-2.5 p-[19px]";
  return href ? (
    <Link href={href} className={cn(cls, "transition-shadow hover:shadow-md")}>
      {body}
    </Link>
  ) : (
    <div className={cls}>{body}</div>
  );
}

export function Divider({ className }: { className?: string }) {
  return <div className={cn("h-px w-full bg-line", className)} />;
}

export function Flow({ from, to }: { from: string; to: string }) {
  return (
    <span className="inline-flex items-center gap-1.5">
      <span className="inline-flex h-5 items-center rounded-[6px] border border-line bg-primary-softer px-2 text-[11px] font-semibold text-primary">{from}</span>
      <ArrowRight className="size-3 text-ink-2" />
      <span className="inline-flex h-5 items-center rounded-[6px] border border-line bg-primary-softer px-2 text-[11px] font-semibold text-primary">{to}</span>
    </span>
  );
}

export function StatRow({ label, value, strong }: { label: React.ReactNode; value: React.ReactNode; strong?: boolean }) {
  return (
    <div className="flex items-start justify-between gap-3 text-[13px]">
      <span className="font-medium text-ink-2">{label}</span>
      <span className={cn("text-right font-semibold text-ink tabular-nums", strong && "font-bold")}>{value}</span>
    </div>
  );
}

export function LegendDot({ color, label, value }: { color: string; label: string; value?: React.ReactNode }) {
  return (
    <div className="flex items-center justify-between gap-3 text-[13px]">
      <span className="flex items-center gap-2 font-medium text-ink-2">
        <span className="size-2 rounded-full" style={{ background: color }} />
        {label}
      </span>
      {value !== undefined && <span className="font-bold text-ink tabular-nums">{value}</span>}
    </div>
  );
}
