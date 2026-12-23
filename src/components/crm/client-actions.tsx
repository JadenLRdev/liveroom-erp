"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Building2, Mail, MessageSquare, Pencil, Phone, Plus, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { Dialog } from "@/components/ui/interactive";
import { api, errorMessage } from "@/lib/api-client";
import type { ClientProfile, Option } from "@/server/crm/queries";
import { FormError } from "./crm-ui";
import { useFlash } from "./flash";

const HEALTH = ["Healthy", "Needs attention", "At risk"];
type ClientForm = {
  name: string;
  legalName: string;
  industry: string;
  city: string;
  address: string;
  contactName: string;
  contactEmail: string;
  phones: string;
  owner: string;
  health: string;
  since: string;
};

function ClientDialog({
  open,
  title,
  initial,
  owners,
  submitLabel,
  onClose,
  onSubmit,
}: {
  open: boolean;
  title: string;
  initial: ClientForm;
  owners: Option[];
  submitLabel: string;
  onClose: () => void;
  onSubmit: (body: Record<string, unknown>) => Promise<void>;
}) {
  const [f, setF] = useState<ClientForm>(initial);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const set = (k: keyof ClientForm) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => setF((s) => ({ ...s, [k]: e.target.value }));

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await onSubmit({
        name: f.name.trim(),
        legalName: f.legalName.trim() || f.name.trim(),
        industry: f.industry.trim(),
        city: f.city.trim(),
        address: f.address.trim(),
        contactName: f.contactName.trim(),
        contactEmail: f.contactEmail.trim(),
        phones: f.phones
          .split(/[,;\n]/)
          .map((p) => p.trim())
          .filter(Boolean),
        ownerId: owners.find((o) => o.name === f.owner)?.id ?? null,
        health: f.health,
        customerSince: f.since ? Number(f.since) : null,
      });
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Dialog
      open={open}
      onClose={onClose}
      title={title}
      subtitle="Client profiles keep contact details, phone numbers and address (FR-CRM-04)"
      width={620}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" icon={Building2} disabled={!f.name.trim() || busy} onClick={save}>
            {submitLabel}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-2 gap-4">
        <Field label="Client name">
          <Input value={f.name} onChange={set("name")} placeholder="e.g. Kelani Cables" />
        </Field>
        <Field label="Legal name">
          <Input value={f.legalName} onChange={set("legalName")} placeholder="e.g. Kelani Cables PLC" />
        </Field>
        <Field label="Industry">
          <Input value={f.industry} onChange={set("industry")} />
        </Field>
        <Field label="City">
          <Input value={f.city} onChange={set("city")} />
        </Field>
        <Field label="Address" className="col-span-2">
          <Input value={f.address} onChange={set("address")} placeholder="Street, city" />
        </Field>
        <Field label="Primary contact">
          <Input icon={Users} value={f.contactName} onChange={set("contactName")} />
        </Field>
        <Field label="Contact e-mail">
          <Input icon={Mail} type="email" value={f.contactEmail} onChange={set("contactEmail")} />
        </Field>
        <Field label="Phone numbers" hint="Separate several numbers with commas" className="col-span-2">
          <Input icon={Phone} value={f.phones} onChange={set("phones")} placeholder="+94 11 234 5678, +94 77 123 4567" />
        </Field>
        <Field label="Owner">
          <Select options={owners.map((o) => o.name)} value={f.owner} onChange={set("owner")} />
        </Field>
        <Field label="Health">
          <Select options={HEALTH} value={f.health} onChange={set("health")} />
        </Field>
        <Field label="Customer since">
          <Input inputMode="numeric" value={f.since} onChange={(e) => setF((s) => ({ ...s, since: e.target.value.replace(/[^0-9]/g, "").slice(0, 4) }))} placeholder="2026" />
        </Field>
      </div>
      <FormError message={error} />
    </Dialog>
  );
}

export function AddClientButton({ owners }: { owners: Option[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const blank: ClientForm = { name: "", legalName: "", industry: "", city: "Colombo", address: "", contactName: "", contactEmail: "", phones: "", owner: owners[0]?.name ?? "", health: "Healthy", since: "" };
  return (
    <>
      <Button variant="primary" icon={Plus} onClick={() => setOpen(true)}>
        Add Client
      </Button>
      {open && (
        <ClientDialog
          open
          title="Add client"
          initial={blank}
          owners={owners}
          submitLabel="Create client"
          onClose={() => setOpen(false)}
          onSubmit={async (body) => {
            const c = await api.post<{ id: string }>("/api/crm/clients", body);
            setOpen(false);
            router.push(`/crm/clients/${c.id}`);
          }}
        />
      )}
    </>
  );
}

export function EditClientButton({ client, owners }: { client: ClientProfile["client"]; owners: Option[] }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const { node, flash } = useFlash();
  const initial: ClientForm = {
    name: client.name,
    legalName: client.legalName,
    industry: client.industry,
    city: client.city,
    address: client.address,
    contactName: client.contactName,
    contactEmail: client.contactEmail,
    phones: client.phones.join(", "),
    owner: client.owner,
    health: client.health,
    since: client.customerSince ? String(client.customerSince) : "",
  };
  const ownerList = owners.some((o) => o.name === client.owner) ? owners : [...owners, { id: client.ownerId ?? "", name: client.owner }];
  return (
    <>
      <Button icon={Pencil} onClick={() => setOpen(true)}>
        Edit
      </Button>
      {open && (
        <ClientDialog
          open
          title={`Edit ${client.name}`}
          initial={initial}
          owners={ownerList}
          submitLabel="Save changes"
          onClose={() => setOpen(false)}
          onSubmit={async (body) => {
            await api.patch(`/api/crm/clients/${client.id}`, body);
            setOpen(false);
            flash(`${client.name} updated`);
            router.refresh();
          }}
        />
      )}
      {node}
    </>
  );
}

export function AddContactButton({ clientId }: { clientId: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [name, setName] = useState("");
  const [role, setRole] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [primary, setPrimary] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const { node, flash } = useFlash();

  const save = async () => {
    setBusy(true);
    setError(null);
    try {
      await api.post(`/api/crm/clients/${clientId}/contacts`, { name, role, email, phone, isPrimary: primary });
      flash(`Contact ${name} added`);
      setOpen(false);
      setName("");
      setRole("");
      setEmail("");
      setPhone("");
      setPrimary(false);
      router.refresh();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className="text-[13px] font-semibold text-primary hover:underline">
        Add contact
      </button>
      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="Add contact"
        width={520}
        footer={
          <>
            <Button onClick={() => setOpen(false)}>Cancel</Button>
            <Button variant="primary" icon={Plus} disabled={!name.trim() || busy} onClick={save}>
              Add contact
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          <Field label="Name">
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <Field label="Role">
            <Input value={role} onChange={(e) => setRole(e.target.value)} placeholder="e.g. CFO | Billing contact" />
          </Field>
          <Field label="E-mail">
            <Input icon={Mail} type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
          </Field>
          <Field label="Phone">
            <Input icon={Phone} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </Field>
        </div>
        <Checkbox checked={primary} onChange={setPrimary} label="Make this the primary contact" />
        <FormError message={error} />
      </Dialog>
      {node}
    </>
  );
}

const TYPE_TONE = { Call: "primary", Email: "info", Meeting: "orange", Note: "neutral" } as const;

/** US-10: interaction history in date order, with a quick log form (FR-CRM-05). */
export function InteractionsCard({
  clientId,
  interactions,
  deals,
  canWrite,
}: {
  clientId: string;
  interactions: ClientProfile["interactions"];
  deals: Option[];
  canWrite: boolean;
}) {
  const router = useRouter();
  const [type, setType] = useState<"Call" | "Email" | "Meeting" | "Note">("Call");
  const [summary, setSummary] = useState("");
  const [deal, setDeal] = useState("No deal");
  const [busy, setBusy] = useState(false);
  const { node, flash, fail } = useFlash();

  const save = async () => {
    setBusy(true);
    try {
      await api.post(`/api/crm/clients/${clientId}/interactions`, { type, summary, dealId: deals.find((d) => d.name === deal)?.id ?? null });
      setSummary("");
      flash(`${type} logged`);
      router.refresh();
    } catch (err) {
      fail(err);
    } finally {
      setBusy(false);
    }
  };

  return (
    <Card className="gap-3">
      <CardHeader title="Interaction History" subtitle="Calls, e-mails, meetings and notes, newest first" />
      {canWrite && (
        <div className="grid grid-cols-[140px_1fr_220px_auto] items-start gap-2.5">
          <Select options={["Call", "Email", "Meeting", "Note"]} value={type} onChange={(e) => setType(e.target.value as typeof type)} aria-label="Interaction type" />
          <Textarea value={summary} onChange={(e) => setSummary(e.target.value)} placeholder="What was discussed?" className="min-h-[42px]" rows={1} aria-label="Summary" />
          <Select options={["No deal", ...deals.map((d) => d.name)]} value={deal} onChange={(e) => setDeal(e.target.value)} aria-label="Related deal" />
          <Button variant="primary" icon={MessageSquare} disabled={!summary.trim() || busy} onClick={save}>
            Log
          </Button>
        </div>
      )}
      <div className="flex flex-col">
        {interactions.map((i) => (
          <div key={i.id} className="flex items-start gap-3 border-b border-line py-2.5 last:border-b-0">
            <Badge tone={TYPE_TONE[i.type]}>{i.type}</Badge>
            <span className="flex min-w-0 flex-1 flex-col gap-0.5">
              <span className="text-[13px] font-semibold text-ink">{i.summary}</span>
              <span className="text-xs text-muted">
                {i.date} | {i.user}
                {i.dealCode && i.dealId && (
                  <>
                    {" | "}
                    <Link href={`/crm/deals/${i.dealId}`} className="font-semibold text-primary hover:underline">
                      {i.dealCode}
                    </Link>
                  </>
                )}
              </span>
            </span>
          </div>
        ))}
        {interactions.length === 0 && <p className="py-6 text-center text-[13px] text-muted">No interactions logged yet.</p>}
      </div>
      {node}
    </Card>
  );
}
