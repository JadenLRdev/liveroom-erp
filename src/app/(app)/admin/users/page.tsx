import type { Metadata } from "next";
import { Shield } from "lucide-react";
import { Toaster } from "@/components/admin/toast";
import { InviteUserButton, SecurityPostureCard, UsersCard, UsersProvider } from "@/components/admin/users";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { PageHeader, Progress } from "@/components/ui/misc";
import { TD, TH, THead, TR, Table } from "@/components/ui/table";
import { permissionMatrix, permissionModules, roleMembers, type Permission } from "@/lib/mock/admin";
import { cn } from "@/lib/utils";

export const metadata: Metadata = { title: "Users & Roles" };

function PermissionCell({ perm }: { perm: Permission }) {
  if (!perm) return <span className="text-muted">-</span>;
  const tone = perm.code.includes("A")
    ? "bg-warning-soft text-ink"
    : perm.code.includes("W")
      ? "bg-primary-softer text-primary"
      : "border border-line bg-subtle text-ink-2";
  return (
    <span className="inline-flex flex-col items-center gap-0.5">
      <span className={cn("inline-flex h-[22px] min-w-[30px] items-center justify-center rounded-[6px] px-1.5 text-[11px] font-bold tracking-wide", tone)}>
        {perm.code}
      </span>
      {perm.note && <span className="max-w-[88px] text-center text-[10px] leading-[12px] whitespace-normal text-muted">{perm.note}</span>}
    </span>
  );
}

export default function UsersPage() {
  const maxMembers = Math.max(...roleMembers.map((r) => r.count));
  return (
    <UsersProvider>
      <PageHeader
        breadcrumb="Admin & Analytics / Users & Roles"
        title="Users & Roles"
        actions={
          <>
            <Button icon={Shield} href="/admin/audit-log">
              Audit log
            </Button>
            <InviteUserButton />
          </>
        }
      />

      <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="flex flex-col gap-5">
          <UsersCard />

          <Card>
            <CardHeader
              title="Role permissions"
              subtitle="Checked by middleware on every page and API request"
              action={
                <span className="flex items-center gap-3 text-[11px] font-semibold text-muted">
                  <span>R = read</span>
                  <span>W = write</span>
                  <span>A = approve</span>
                </span>
              }
            />
            <Table>
              <THead>
                <TH className="sticky left-0 z-10 bg-subtle">Role</TH>
                {permissionModules.map((m) => (
                  <TH key={m} align="center">
                    {m}
                  </TH>
                ))}
              </THead>
              <tbody>
                {permissionMatrix.map((row) => (
                  <TR key={row.role}>
                    <TD className="sticky left-0 z-10 bg-surface font-semibold text-ink after:absolute after:inset-y-0 after:right-0 after:w-px after:bg-line">
                      {row.role}
                    </TD>
                    {permissionModules.map((m) => (
                      <TD key={m} align="center" className="py-2">
                        <PermissionCell perm={row.perms[m]} />
                      </TD>
                    ))}
                  </TR>
                ))}
              </tbody>
            </Table>
          </Card>
        </div>

        <div className="flex flex-col gap-4">
          <Card className="gap-3">
            <CardHeader title="Roles" subtitle="Members per role" />
            <div className="flex flex-col gap-2.5">
              {roleMembers.map((r) => (
                <div key={r.role} className="flex items-center justify-between gap-3">
                  <span className="text-[13px] font-medium text-ink-2">{r.role}</span>
                  <span className="flex items-center gap-2.5">
                    <Progress value={(r.count / maxMembers) * 100} tone="strong" className="w-[90px]" />
                    <span className="w-6 text-right text-[13px] font-bold text-ink tabular-nums">{r.count}</span>
                  </span>
                </div>
              ))}
            </div>
          </Card>

          <SecurityPostureCard />
        </div>
      </div>

      <Toaster />
    </UsersProvider>
  );
}
