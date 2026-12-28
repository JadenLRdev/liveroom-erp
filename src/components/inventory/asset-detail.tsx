"use client";

import { QRCodeSVG } from "qrcode.react";
import { today, saveAsset } from "./additions";
import { createContext, useContext, useState } from "react";
import { FileText, Plus, Printer, Undo2, Users } from "lucide-react";
import { AssetStatusBadge } from "@/components/inventory/shared";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Checkbox, Field, Input, Select, Textarea } from "@/components/ui/form";
import { useToggle } from "@/components/ui/interactive";
import { Dialog } from "./dialog";
import { Avatar, StatRow } from "@/components/ui/misc";
import { formatNumber } from "@/lib/utils";
import { currentUser, people } from "@/lib/mock/common";
import { assignees, type Asset, type AssetEvent, type AssetStatus } from "@/lib/mock/inventory";

type AssetState = {
  status: AssetStatus;
  assignedTo: string | null;
  assigneeContext?: string;
  history: AssetEvent[];
  maintenance: { label: string; value: string }[];
};

type Ctx = {
  asset: Asset;
  state: AssetState;
  assign: (name: string, date: string) => void;
  returnToStore: (date: string) => void;
  logMaintenance: (entry: { type: string; date: string; vendor: string; cost: string; notes: string; toggleStatus: boolean }) => void;
};

const AssetContext = createContext<Ctx | null>(null);

function useAsset() {
  const ctx = useContext(AssetContext);
  if (!ctx) throw new Error("useAsset must be used inside <AssetDetailProvider>");
  return ctx;
}



function formatDate(iso: string) {
  const d = new Date(`${iso}T00:00:00`);
  if (Number.isNaN(d.getTime())) return iso;
  return d.toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
}

function roleOf(name: string) {
  const person = Object.values(people).find((p) => p.name === name);
  return person?.role ?? "Team";
}

export function AssetDetailProvider({ asset, children }: { asset: Asset; children: React.ReactNode }) {
  const [error, setError] = useState("");
  const state: AssetState = asset;
  function setState(change: (current: AssetState) => AssetState) {
    setError(saveAsset(asset, { ...asset, ...change(state) }));
  }

  const assign = (name: string, date: string) =>
    setState((s) => ({
      ...s,
      assignedTo: name,
      assigneeContext: `${roleOf(name)} | since ${formatDate(date)}`,
      status: s.status === "Maintenance" ? s.status : "In use",
      history: [{ who: name, title: `Assigned to ${name}`, sub: `${roleOf(name)} | since ${formatDate(date)}` }, ...s.history],
    }));

  const returnToStore = (date: string) =>
    setState((s) => ({
      ...s,
      assignedTo: null,
      assigneeContext: undefined,
      status: s.status === "Maintenance" ? s.status : "Available",
      history: [
        { who: s.assignedTo ?? currentUser.name, title: "Returned to store", sub: `Returned by ${s.assignedTo ?? "-"} | ${formatDate(date)}` },
        ...s.history,
      ],
    }));

  const logMaintenance: Ctx["logMaintenance"] = ({ type, date, vendor, cost, notes, toggleStatus }) =>
    setState((s) => {
      const when = formatDate(date);
      const hasLast = s.maintenance.some((m) => m.label === "Last service");
      const maintenance = hasLast
        ? s.maintenance.map((m) => (m.label === "Last service" ? { ...m, value: when } : m))
        : [...s.maintenance, { label: "Last service", value: when }];
      const status: AssetStatus = toggleStatus
        ? s.status === "Maintenance"
          ? s.assignedTo
            ? "In use"
            : "Available"
          : "Maintenance"
        : s.status;
      const costText = cost ? ` | LKR ${formatNumber(Number(cost.replace(/[^0-9.]/g, "")) || 0)}` : "";
      return {
        ...s,
        status,
        maintenance,
        history: [
          { who: currentUser.name, title: `${type} logged${vendor ? ` - ${vendor}` : ""}`, sub: `Logged by ${currentUser.name} | ${when}${costText}${notes ? " | " + notes : ""}` },
          ...s.history,
        ],
      };
    });

  return <AssetContext.Provider value={{ asset, state, assign, returnToStore, logMaintenance }}>{error && <p role="alert">{error}</p>}{children}</AssetContext.Provider>;
}

export function LiveAssetStatus() {
  const { state } = useAsset();
  return <AssetStatusBadge status={state.status} />;
}

export function AssetActions() {
  const { asset, state, assign, returnToStore, logMaintenance } = useAsset();
  const qr = useToggle();
  const assignDialog = useToggle();
  const maint = useToggle();

  const [assignee, setAssignee] = useState(state.assignedTo ?? assignees[0]!);
  const [assignDate, setAssignDate] = useState("");

  const [type, setType] = useState("Service");
  const [maintDate, setMaintDate] = useState("");
  const [vendor, setVendor] = useState("");
  const [cost, setCost] = useState("");
  const [notes, setNotes] = useState("");
  const [toggleStatus, setToggleStatus] = useState(false);

  const inMaintenance = state.status === "Maintenance";

  return (
    <>
      <Button icon={FileText} onClick={qr.show}>
        Print QR label
      </Button>
      <Button
        icon={Users}
        onClick={() => {
          setAssignDate(today());
          setAssignee(state.assignedTo ?? assignees[0]!);
          assignDialog.show();
        }}
      >
        {state.assignedTo ? "Reassign" : "Assign"}
      </Button>
      <Button
        variant="primary"
        icon={Plus}
        onClick={() => {
          setMaintDate(today());
          setToggleStatus(false);
          maint.show();
        }}
      >
        Log Maintenance
      </Button>

      <Dialog
        open={qr.open}
        onClose={qr.hide}
        title="QR label"
        subtitle={`${asset.tag} | ${asset.category}`}
        width={420}
        footer={
          <>
            <Button onClick={qr.hide}>Close</Button>
            <Button variant="primary" icon={Printer} onClick={() => window.print()}>
              Print
            </Button>
          </>
        }
      >
        <div className="inventory-label flex flex-wrap items-center gap-4 rounded-control border border-dashed border-line-strong p-4">
          <span className="flex size-24 items-center justify-center rounded-[8px] bg-subtle">
            <QRCodeSVG value={asset.tag} marginSize={4} size={96} title={asset.tag} />
          </span>
          <div className="flex flex-col gap-1">
            <span className="text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">Liveroom Technologies</span>
            <span className="text-lg font-bold text-ink">{asset.tag}</span>
            <span className="text-[13px] text-ink-2">{asset.model}</span>
            <span className="text-xs text-muted">S/N {asset.serial}</span>
          </div>
        </div>
      </Dialog>

      <Dialog
        open={assignDialog.open}
        onClose={assignDialog.hide}
        title={state.assignedTo ? "Reassign or return asset" : "Assign asset"}
        subtitle={`${asset.tag} | ${asset.model}`}
        width={520}
        footer={
          <>
            {state.assignedTo && (
              <Button
                icon={Undo2} disabled={!assignDate}
                className="mr-auto"
                onClick={() => {
                  returnToStore(assignDate);
                  assignDialog.hide();
                }}
              >
                Return to store
              </Button>
            )}
            <Button onClick={assignDialog.hide}>Cancel</Button>
            <Button
              variant="primary"
              disabled={!assignDate || assignee === state.assignedTo}
              onClick={() => {
                assign(assignee, assignDate);
                assignDialog.hide();
              }}
            >
              Assign
            </Button>
          </>
        }
      >
        {state.assignedTo && (
          <p className="rounded-control bg-subtle px-3.5 py-2.5 text-[13px] text-ink-2">
            Currently assigned to <span className="font-semibold text-ink">{state.assignedTo}</span>. Returning it sets the asset to Available in the store room.
          </p>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Assign to">
            <Select value={assignee} onChange={(e) => setAssignee(e.target.value)} options={assignees} />
          </Field>
          <Field label="Effective date">
            <Input type="date" value={assignDate} onChange={(e) => setAssignDate(e.target.value)} />
          </Field>
        </div>
      </Dialog>

      <Dialog
        open={maint.open}
        onClose={maint.hide}
        title="Log maintenance"
        subtitle={`${asset.tag} | ${asset.model}`}
        width={560}
        footer={
          <>
            <Button onClick={maint.hide}>Cancel</Button>
            <Button
              variant="primary"
              disabled={!maintDate || !/^\d*(\.\d{1,2})?$/.test(cost.trim())}
              onClick={() => {
                logMaintenance({ type, date: maintDate, vendor: vendor.trim(), cost: cost.trim(), notes: notes.trim(), toggleStatus });
                setVendor("");
                setCost("");
                setNotes("");
                maint.hide();
              }}
            >
              Save entry
            </Button>
          </>
        }
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <Field label="Type">
            <Select value={type} onChange={(e) => setType(e.target.value)} options={["Service", "Repair", "Firmware update", "Battery check", "Inspection"]} />
          </Field>
          <Field label="Date">
            <Input type="date" value={maintDate} onChange={(e) => setMaintDate(e.target.value)} />
          </Field>
          <Field label="Vendor / technician">
            <Input value={vendor} onChange={(e) => setVendor(e.target.value)} placeholder="e.g. iCentre Colombo" />
          </Field>
          <Field label="Cost (LKR)" hint="Posted to Finance as a maintenance expense">
            <Input value={cost} onChange={(e) => setCost(e.target.value)} placeholder="0" inputMode="numeric" />
          </Field>
        </div>
        <Field label="Notes">
          <Textarea value={notes} onChange={(e) => setNotes(e.target.value)} placeholder="What was done, parts replaced, next steps" />
        </Field>
        <Checkbox
          checked={toggleStatus}
          onChange={setToggleStatus}
          label={inMaintenance ? "Maintenance complete - return asset to service" : "Take asset out of service (status: Maintenance)"}
        />
      </Dialog>
    </>
  );
}

export function AssignedToCard() {
  const { state } = useAsset();
  return (
    <Card>
      <CardHeader title="Assigned to" action="View" actionHref="/admin/users" />
      {state.assignedTo ? (
        <div className="flex items-center gap-3">
          <Avatar name={state.assignedTo} size={44} />
          <div className="flex flex-col gap-0.5">
            <span className="text-sm font-bold text-ink">{state.assignedTo}</span>
            <span className="text-xs text-muted">{state.assigneeContext}</span>
          </div>
        </div>
      ) : (
        <p className="text-[13px] text-ink-2">Not assigned. The asset is in the store room and ready to assign.</p>
      )}
    </Card>
  );
}

export function AssignmentHistoryCard() {
  const { state } = useAsset();
  return (
    <Card className="gap-3">
      <CardHeader title="Assignment history" />
      <div className="flex flex-col gap-2.5">
        {state.history.map((h, i) => (
          <div key={`${h.title}-${i}`} className="flex items-center gap-3">
            <Avatar name={h.who} size={32} />
            <div className="flex flex-col gap-0.5">
              <span className="text-[13px] font-semibold text-ink">{h.title}</span>
              <span className="text-xs text-muted">{h.sub}</span>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );
}

export function MaintenanceCard() {
  const { state } = useAsset();
  return (
    <Card className="gap-2.5">
      <CardHeader title="Maintenance" />
      {state.maintenance.map((m) => (
        <StatRow key={m.label} label={m.label} value={m.value} />
      ))}
    </Card>
  );
}
