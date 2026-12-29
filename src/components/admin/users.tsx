"use client";

import { createContext, useContext, useMemo, useState } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { Lock, Search, Send, LockOpen, UserPlus } from "lucide-react";
import { StatusBadge } from "@/components/domain/status";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Select } from "@/components/ui/form";
import { Dialog, useToggle } from "@/components/ui/interactive";
import { Avatar } from "@/components/ui/misc";
import { TD, TH, THead, TR, Table } from "@/components/ui/table";
import { adminUsers, roleAccess, roleTone, roles, type AdminUser, type Role, type UserStatus } from "@/lib/mock/admin";
import { toast } from "./toast";

type UsersCtx = {
  users: AdminUser[];
  setStatus: (id: string, status: UserStatus, lastLogin?: string) => void;
  invite: (u: Pick<AdminUser, "name" | "email" | "role">) => void;
};

const Ctx = createContext<UsersCtx | null>(null);

function useUsers() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useUsers must be used inside <UsersProvider>");
  return ctx;
}

export function UsersProvider({ children }: { children: React.ReactNode }) {
  const [users, setUsers] = useState(adminUsers);
  const value = useMemo<UsersCtx>(
    () => ({
      users,
      setStatus: (id, status, lastLogin) =>
        setUsers((cur) => cur.map((u) => (u.id === id ? { ...u, status, lastLogin: lastLogin ?? u.lastLogin } : u))),
      invite: (u) => setUsers((cur) => [...cur, { ...u, id: `u-${Date.now()}`, lastLogin: "Never", status: "Invited" }]),
    }),
    [users],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function InviteUserButton() {
  const { users, invite } = useUsers();
  const { open, show, hide } = useToggle();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [role, setRole] = useState<Role>("Employee");

  const emailTaken = users.some((u) => u.email.toLowerCase() === email.trim().toLowerCase());
  const valid = name.trim().length > 1 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()) && !emailTaken;

  const close = () => {
    hide();
    setName("");
    setEmail("");
    setRole("Employee");
  };

  return (
    <>
      <Button variant="primary" icon={UserPlus} onClick={show}>
        Invite User
      </Button>
      <Dialog
        open={open}
        onClose={close}
        title="Invite user"
        subtitle="They receive a sign-in link and must set a password and two-factor sign-in"
        width={520}
        footer={
          <>
            <Button onClick={close}>Cancel</Button>
            <Button
              variant="primary"
              icon={Send}
              disabled={!valid}
              onClick={() => {
                invite({ name: name.trim(), email: email.trim(), role });
                toast(`Invitation sent to ${email.trim()}`);
                close();
              }}
            >
              Send invitation
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Field label="Full name">
            <Input value={name} onChange={(e) => setName(e.target.value)} placeholder="e.g. Sahan Gunawardena" autoFocus />
          </Field>
          <Field label="Work email" hint={emailTaken ? "A user with this email already exists" : undefined}>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@liveroom.lk" />
          </Field>
          <Field label="Role" hint={`Module access: ${roleAccess[role]}`}>
            <Select options={[...roles]} value={role} onChange={(e) => setRole(e.target.value as Role)} />
          </Field>
        </div>
      </Dialog>
    </>
  );
}

const cell = "px-3";

function IconAction({ icon: Icon, label, onClick }: { icon: LucideIcon; label: string; onClick: () => void }) {
  return (
    <button
      type="button"
      title={label}
      aria-label={label}
      onClick={onClick}
      className="inline-flex size-7 items-center justify-center rounded-[8px] text-muted transition-colors hover:bg-subtle hover:text-ink"
    >
      <Icon className="size-4" strokeWidth={1.9} />
    </button>
  );
}

export function UsersCard() {
  const { users, setStatus } = useUsers();
  const [query, setQuery] = useState("");
  const q = query.trim().toLowerCase();
  const shown = q ? users.filter((u) => [u.name, u.email, u.role].some((v) => v.toLowerCase().includes(q))) : users;

  return (
    <Card>
      <CardHeader
        title="Users"
        subtitle={`${users.length} shown of 64 | ${users.filter((u) => u.status === "Locked").length} locked`}
        action={<Input icon={Search} value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search users" className="h-9 w-full text-[13px] sm:w-[220px]" />}
      />
      <Table className="[&_table]:table-fixed">
        <colgroup>
          <col className="w-[30%] min-w-[170px]" />
          <col className="w-[20%] min-w-[140px]" />
          <col className="w-[14%] min-w-[90px]" />
          <col className="w-[12%] min-w-[70px]" />
          <col className="w-[12%] min-w-[80px]" />
          <col className="w-[100px]" />
        </colgroup>
        <THead>
          <TH className={cell}>User</TH>
          <TH className={cell}>Role</TH>
          <TH className={cell}>Module access</TH>
          <TH className={cell}>Last login</TH>
          <TH className={cell}>Status</TH>
          <TH align="right" className={cell}>
            <span className="sr-only">Actions</span>
          </TH>
        </THead>
        <tbody>
          {shown.map((u) => (
            <TR key={u.id}>
              <TD className={cell}>
                <div className="flex min-w-0 items-center gap-2.5">
                  <Avatar name={u.name} size={32} />
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="truncate text-[13px] font-semibold text-ink">{u.name}</span>
                    <span className="truncate text-xs font-normal text-muted">{u.email}</span>
                  </div>
                </div>
              </TD>
              <TD className={cell}>
                <Badge tone={roleTone[u.role]}>{u.role}</Badge>
              </TD>
              <TD className={`${cell} max-w-[96px] whitespace-normal`}>{roleAccess[u.role]}</TD>
              <TD className={cell}>{u.lastLogin}</TD>
              <TD className={cell}>
                <StatusBadge status={u.status} tone={u.status === "Invited" ? "info" : undefined} />
              </TD>
              <TD align="right" className={cell}>
                {u.status === "Locked" && (
                  <Button
                    size="sm"
                    variant="soft"
                    className="h-7 px-2.5"
                    onClick={() => {
                      setStatus(u.id, "Active", u.lastLogin);
                      toast(`${u.email} unlocked - failed attempts reset and audit entry recorded`);
                    }}
                  >
                    Unlock
                  </Button>
                )}
                {u.status === "Invited" && (
                  <IconAction icon={Send} label={`Resend invitation to ${u.email}`} onClick={() => toast(`Invitation re-sent to ${u.email}`)} />
                )}
                {u.status === "Inactive" && (
                  <IconAction
                    icon={LockOpen}
                    label={`Reactivate ${u.name}`}
                    onClick={() => {
                      setStatus(u.id, "Active");
                      toast(`${u.name} reactivated`);
                    }}
                  />
                )}
                {u.status === "Active" && u.id !== "u-imalka" && (
                  <IconAction
                    icon={Lock}
                    label={`Deactivate ${u.name}`}
                    onClick={() => {
                      setStatus(u.id, "Inactive");
                      toast(`${u.name} deactivated`);
                    }}
                  />
                )}
              </TD>
            </TR>
          ))}
          {shown.length === 0 && (
            <tr>
              <td colSpan={6} className="px-4 py-8 text-center text-[13px] text-muted">
                No users match &quot;{query}&quot;
              </td>
            </tr>
          )}
        </tbody>
      </Table>
    </Card>
  );
}

export function SecurityPostureCard() {
  const { users } = useUsers();
  const locked = users.filter((u) => u.status === "Locked").length;
  const invited = users.filter((u) => u.status === "Invited").length;
  const rows: { label: string; value: string; tone: "success" | "info" | "warning" | "neutral" | "danger" }[] = [
    { label: "Two-factor enabled", value: "92% of users", tone: "success" },
    { label: "Single sign-on", value: "58 / 64 users", tone: "info" },
    { label: "Failed sign-ins (24 h)", value: "5 attempts", tone: "warning" },
    { label: "Locked accounts", value: locked ? `${locked} account${locked > 1 ? "s" : ""}` : "None", tone: locked ? "danger" : "success" },
    { label: "Pending invitations", value: `${invited} user${invited === 1 ? "" : "s"}`, tone: "neutral" },
  ];
  return (
    <Card className="gap-3">
      <CardHeader title="Security posture" action="Settings" actionHref="/admin/settings#security" />
      <div className="flex flex-col gap-2.5">
        {rows.map((r) => (
          <div key={r.label} className="flex items-center justify-between gap-3">
            <span className="text-[13px] font-medium text-ink-2">{r.label}</span>
            <Badge tone={r.tone}>{r.value}</Badge>
          </div>
        ))}
      </div>
      <p className="text-[11px] text-muted">
        Accounts lock after 5 failed sign-ins. Every unlock is written to the{" "}
        <Link href="/admin/audit-log" className="font-semibold text-primary hover:underline">
          audit log
        </Link>
        .
      </p>
    </Card>
  );
}
