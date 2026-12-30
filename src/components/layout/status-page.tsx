import type { LucideIcon } from "lucide-react";
import { Card } from "@/components/ui/card";

/** Centered card used by the 404 and error pages, styled with the app's own colours (readable in light and dark OS mode). */
export function StatusPage({
  icon: Icon,
  code,
  title,
  message,
  children,
}: {
  icon: LucideIcon;
  code?: string;
  title: string;
  message: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-16">
      <Card className="flex w-full max-w-md flex-col items-center gap-3 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-primary-softer text-primary">
          <Icon className="size-6" strokeWidth={1.9} aria-hidden />
        </span>
        {code && <span className="text-xs font-bold tracking-widest text-muted">{code}</span>}
        <h1 className="text-xl font-bold text-ink">{title}</h1>
        <p className="text-sm text-ink-2">{message}</p>
        {children && <div className="flex flex-wrap justify-center gap-2.5 pt-2">{children}</div>}
      </Card>
    </div>
  );
}