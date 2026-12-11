import { Badge, type Tone } from "@/components/ui/badge";
import { Progress } from "@/components/ui/misc";

const statusTone: Record<string, Tone> = {
  "On track": "success",
  "At risk": "warning",
  Delayed: "danger",
  Critical: "danger",
  Paid: "success",
  Sent: "info",
  Draft: "neutral",
  Overdue: "danger",
  "Partially paid": "warning",
  "Part paid": "warning",
  Cancelled: "neutral",
  Approved: "success",
  Pending: "warning",
  Submitted: "warning",
  Rejected: "danger",
  Reimbursed: "info",
  Signed: "success",
  "Awaiting signature": "warning",
  Expired: "danger",
  Active: "success",
  Available: "success",
  Assigned: "info",
  "In Maintenance": "warning",
  Retired: "neutral",
  Delivered: "success",
  Ordered: "info",
  Completed: "success",
  "In Progress": "info",
  Upcoming: "neutral",
  Won: "success",
  Lost: "danger",
  New: "info",
  Qualified: "primary",
  Contacted: "neutral",
  Disqualified: "neutral",
  Connected: "success",
  Error: "danger",
  Syncing: "info",
  Locked: "danger",
  Inactive: "neutral",
  Expiring: "warning",
  Healthy: "success",
};

export function StatusBadge({ status, tone }: { status: string; tone?: Tone }) {
  return <Badge tone={tone ?? statusTone[status] ?? "neutral"}>{status}</Badge>;
}

export function ProgressCell({ value, status }: { value: number; status?: string }) {
  const tone = status === "At risk" ? "strong" : status === "Delayed" || status === "Critical" ? "danger" : "primary";
  return (
    <div className="flex items-center gap-2.5">
      <Progress value={value} tone={tone} className="w-[90px]" />
      <span className="text-[13px] font-semibold text-ink-2 tabular-nums">{value}%</span>
    </div>
  );
}
