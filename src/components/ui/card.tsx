import Link from "next/link";
import { cn } from "@/lib/utils";

export function Card({ className, ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={cn("card flex flex-col gap-4 p-5", className)} {...props} />;
}

export function CardHeader({
  title,
  subtitle,
  action,
  actionHref,
  icon,
  className,
}: {
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  action?: React.ReactNode;
  actionHref?: string;
  icon?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between", className)}>
      <div className="flex min-w-0 items-center gap-2.5">
        {icon}
        <div className="flex min-w-0 flex-col gap-0.5">
          <h3 className="text-[15px] font-bold leading-[19px] text-ink">{title}</h3>
          {subtitle && <p className="text-xs text-muted">{subtitle}</p>}
        </div>
      </div>
      {action &&
        (actionHref ? (
          <Link href={actionHref} className="sm:shrink-0 text-[13px] font-semibold text-primary hover:underline">
            {action}
          </Link>
        ) : (
          <div className="sm:shrink-0">{action}</div>
        ))}
    </div>
  );
}
