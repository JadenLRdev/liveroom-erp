import { cn } from "@/lib/utils";

export function Table({ className, children }: { className?: string; children: React.ReactNode }) {
  return (
    <div className={cn("overflow-x-auto rounded-control border border-line scrollbar-thin", className)}>
      <table className="w-full border-collapse text-left">{children}</table>
    </div>
  );
}

export function THead({ children }: { children: React.ReactNode }) {
  return (
    <thead className="bg-subtle">
      <tr className="border-b border-line">{children}</tr>
    </thead>
  );
}

export function TH({ children, align = "left", className }: { children?: React.ReactNode; align?: "left" | "right" | "center"; className?: string }) {
  return (
    <th className={cn("h-9 px-4 text-xs font-semibold whitespace-nowrap text-muted", align === "right" && "text-right", align === "center" && "text-center", className)}>
      {children}
    </th>
  );
}

export function TR({ children, className }: { children: React.ReactNode; className?: string }) {
  return <tr className={cn("border-b border-line last:border-b-0", className)}>{children}</tr>;
}

export function TD({ children, align = "left", className }: { children?: React.ReactNode; align?: "left" | "right" | "center"; className?: string }) {
  return (
    <td className={cn("px-4 py-[11px] align-middle text-[13px] font-medium whitespace-nowrap text-ink-2", align === "right" && "text-right", align === "center" && "text-center", className)}>
      {children}
    </td>
  );
}

/** Two-line cell: bold primary + muted secondary, as used in most list tables. */
export function Cell2({ title, sub }: { title: React.ReactNode; sub?: React.ReactNode }) {
  return (
    <div className="flex flex-col gap-0.5">
      <span className="text-[13px] font-semibold text-ink">{title}</span>
      {sub && <span className="text-xs font-normal text-muted">{sub}</span>}
    </div>
  );
}
