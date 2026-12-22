import { cn } from "@/lib/utils";

export type Tone = "success" | "warning" | "danger" | "info" | "neutral" | "primary" | "orange";

const toneClasses: Record<Tone, { bg: string; fg: string; dot: string }> = {
  success: { bg: "bg-success-soft", fg: "text-success", dot: "bg-success" },
  warning: { bg: "bg-warning-soft", fg: "text-warning", dot: "bg-warning" },
  danger: { bg: "bg-danger-soft", fg: "text-danger", dot: "bg-danger" },
  info: { bg: "bg-info-soft", fg: "text-info", dot: "bg-info" },
  primary: { bg: "bg-primary-softer", fg: "text-primary", dot: "bg-primary" },
  orange: { bg: "bg-warning-soft", fg: "text-ink", dot: "bg-primary-strong" },
  neutral: { bg: "bg-subtle border border-line", fg: "text-ink-2", dot: "bg-ink-2" },
};

export function toneOf(tone: Tone) {
  return toneClasses[tone];
}

export function Badge({
  tone = "neutral",
  dot = true,
  children,
  className,
}: {
  tone?: Tone;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}) {
  const t = toneClasses[tone];
  return (
    <span
      className={cn(
        "inline-flex h-[21px] shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-2.5 text-xs font-semibold",
        t.bg,
        t.fg,
        className,
      )}
    >
      {dot && <span className={cn("size-1.5 rounded-full", t.dot)} />}
      {children}
    </span>
  );
}

/** Small rectangular pill used for deltas like "+12.4%" or "4 at risk". */
export function Delta({ tone = "success", children }: { tone?: Tone; children: React.ReactNode }) {
  const t = toneClasses[tone];
  return (
    <span className={cn("inline-flex h-[19px] items-center rounded-[6px] px-2 text-xs font-semibold", t.bg, t.fg)}>
      {children}
    </span>
  );
}

/** Module chip used in cross-module activity, e.g. "CRM" -> "Projects". */
export function ModuleTag({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex h-5 items-center rounded-[6px] border border-line bg-primary-softer px-2 text-[11px] font-semibold text-primary",
        className,
      )}
    >
      {children}
    </span>
  );
}
