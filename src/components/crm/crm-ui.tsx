import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ChevronDown, FolderKanban, Receipt } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";

type LinkChipData = { label: string; href: string; kind: "project" | "invoice" };

/** Button-styled plain link for file downloads (API routes must not go through the client router). */
export function DownloadLink({ href, icon: Icon, children }: { href: string; icon: LucideIcon; children: React.ReactNode }) {
  return (
    <a href={href} download className={buttonVariants({ variant: "secondary", size: "md" })}>
      <Icon className="size-4 text-primary" strokeWidth={1.9} />
      {children}
    </a>
  );
}

/** Inline error under a dialog form. */
export function FormError({ message }: { message: string | null }) {
  if (!message) return null;
  return <p className="rounded-control border border-danger/30 bg-danger-soft px-3 py-2.5 text-[13px] font-semibold text-danger">{message}</p>;
}

/** Toolbar filter pill ("Source: All") backed by a native select. */
export function ToolSelect({
  icon: Icon,
  label,
  value,
  options,
  onChange,
  className,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  options: string[];
  onChange?: (v: string) => void;
  className?: string;
}) {
  return (
    <label
      className={cn(
        "relative inline-flex h-[34px] shrink-0 cursor-pointer items-center gap-2 rounded-control border border-line bg-surface pr-3 pl-3 text-[13px] font-semibold text-ink hover:bg-subtle",
        className,
      )}
    >
      <Icon className="size-[15px] text-primary" strokeWidth={1.9} />
      <span className="whitespace-nowrap">
        {label}: {value}
      </span>
      <ChevronDown className="size-3.5 text-muted" strokeWidth={1.9} />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        className="absolute inset-0 cursor-pointer appearance-none opacity-0"
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </label>
  );
}

/** Controlled search box matching the shared SearchInput look. */
export function SearchBox({
  placeholder,
  value,
  onChange,
  className,
}: {
  placeholder: string;
  value: string;
  onChange: (v: string) => void;
  className?: string;
}) {
  return (
    <div className={cn("relative flex h-9 items-center", className)}>
      <svg className="pointer-events-none absolute left-3 size-4 text-muted" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9">
        <circle cx="11" cy="11" r="7" />
        <path d="m20 20-3.5-3.5" strokeLinecap="round" />
      </svg>
      <input
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-9 w-full rounded-control border border-line bg-subtle pr-3 pl-9 text-[13px] font-medium text-ink outline-none placeholder:text-muted focus:border-primary focus:bg-surface"
      />
    </div>
  );
}

/** Small chip linking to a record in another module, e.g. PRJ-031 or INV-0418. */
export function LinkChip({ chip, className, stopPropagation }: { chip: LinkChipData; className?: string; stopPropagation?: boolean }) {
  const Icon = chip.kind === "project" ? FolderKanban : Receipt;
  return (
    <Link
      href={chip.href}
      onClick={stopPropagation ? (e) => e.stopPropagation() : undefined}
      className={cn(
        "inline-flex h-5 shrink-0 items-center gap-1 rounded-[6px] bg-primary-softer px-2 text-[11px] font-bold text-primary hover:bg-primary-soft",
        className,
      )}
    >
      <Icon className="size-3" strokeWidth={2} />
      {chip.label}
    </Link>
  );
}

/** Labelled value tile used in summary grids ("DEAL VALUE / LKR 7,200,000"). */
export function InfoTile({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-1 rounded-control bg-subtle px-3 py-3">
      <span className="text-[11px] font-semibold tracking-wide text-muted uppercase">{label}</span>
      <span className="text-sm font-bold text-ink">{value}</span>
    </div>
  );
}

/** Contact line with a leading icon (Lead Preview / Client cards). */
export function IconLine({ icon: Icon, children }: { icon: LucideIcon; children: React.ReactNode }) {
  return (
    <div className="flex items-center gap-2.5 text-[13px] font-medium text-ink-2">
      <Icon className="size-4 shrink-0 text-muted" strokeWidth={1.9} />
      <span className="min-w-0 truncate">{children}</span>
    </div>
  );
}
