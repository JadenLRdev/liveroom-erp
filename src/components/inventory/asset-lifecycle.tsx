"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Field, Input, Textarea } from "@/components/ui/form";
import { currentUser } from "@/lib/mock/common";
import { maintenanceDue } from "@/lib/mock/inventory";
import { saveAsset, type Asset } from "./asset-store";

const actions = {
  schedule: ["Schedule service", "Set a date and describe the work. The asset remains available for its current use."],
  start: ["Start service", "The asset will be unavailable for reassignment until service is complete."],
  finish: ["Complete service", "The asset will return to its current holder or become available if unassigned."],
  cancel: ["Cancel service", "Remove this visit from the schedule and keep the cancellation in the history."],
  retire: ["Retire asset", "Remove this asset from use. Retirement is permanent and keeps the book value and history."],
  archive: ["Archive asset", "Hide this record from the register and overview. Restore it later from Archived."],
  restore: ["Restore asset", "Return this record to the register with its previous status and history."],
} as const;

type Action = keyof typeof actions;

function localDate() {
  const now = new Date();
  return new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);
}

export function AssetLifecycle({ asset }: { asset: Asset }) {
  const [form, setForm] = useState<{ action: Action; original: Asset }>();
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");
  const active = asset.status === "Maintenance";
  const retired = asset.status === "Retired";
  const sample = asset.service === undefined
    ? maintenanceDue.find(m => m.href === `/inventory/assets/${asset.id}`) : undefined;
  const task = asset.service?.task ?? sample?.sub;
  const date = asset.service?.date ?? sample?.due;
  const allowed: Action[] = [];
  if (asset.archived) allowed.push("restore");
  else if (active) allowed.push("finish");
  else if (retired) allowed.push("archive");
  else if (task) allowed.push("start", "cancel");
  else {
    allowed.push("schedule");
    if (!asset.assignedTo) allowed.push("retire", "archive");
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form) return;
    const { original, action } = form;
    const data = new FormData(event.currentTarget);
    const notes = String(data.get("notes") ?? "").trim();
    const day = String(data.get("date") ?? "");
    if (action !== "restore" && action !== "start" && !notes) return setError("Enter a description or reason.");
    if (action === "schedule" && (!day || day < localDate())) return setError("Choose today or a future date.");
    const next = { ...original };
    let title: string;
    switch (action) {
      case "schedule":
        next.service = { date: day, task: notes };
        title = "Service scheduled for " + day;
        break;
      case "start":
        next.status = "Maintenance";
        title = "Service started";
        break;
      case "finish":
        next.status = original.assignedTo ? "In use" : "Available";
        next.service = null;
        next.maintenance = [
          { label: "Last service", value: localDate() },
          { label: "Service notes", value: notes },
          ...original.maintenance.filter(m => !["Last service", "Service notes", "Next service", "Status", "Issue"].includes(m.label)),
        ];
        title = "Service completed";
        break;
      case "cancel":
        next.maintenance = original.maintenance.filter(m => m.label !== "Next service");
        next.service = null;
        title = "Service cancelled";
        break;
      case "retire":
        next.status = "Retired";
        title = "Asset retired";
        break;
      case "archive":
        next.archived = true;
        title = "Asset archived";
        break;
      case "restore":
        next.archived = false;
        title = "Asset restored";
        break;
    }
    next.history = [{
      who: currentUser.name, title,
      sub: [new Date().toLocaleString("en-GB"), notes || task].filter(Boolean).join(" · "),
    }, ...original.history];
    const problem = saveAsset(next, original);
    if (problem) return setError(problem);
    setForm(undefined);
    setNotice(title);
  }

  return (
    <Card>
      <CardHeader title={asset.archived ? "Archived record" : active ? "In service" : task ? "Scheduled service" : "Asset actions"}
        subtitle={asset.archived ? "Previous status: " + asset.status : task ? [task, date].join(" · ") :
          asset.assignedTo ? "Return the asset before retiring or archiving it." : undefined} />
      {form ? (
        <form onSubmit={submit} className="space-y-3" aria-label={actions[form.action][0]}>
          <p className="text-sm text-ink-2">{actions[form.action][1]}</p>
          {form.action === "schedule" && <Field label="Service date">
            <Input type="date" min={localDate()} name="date" required />
          </Field>}
          {form.action !== "restore" && form.action !== "start" &&
            <Field label={form.action === "schedule" ? "Work required" : form.action === "finish" ? "Service notes" : "Reason"}>
              <Textarea name="notes" maxLength={300} required />
            </Field>}
          {error && <p role="alert" className="text-sm text-danger">{error}</p>}
          <div className="flex flex-wrap gap-2">
            <Button onClick={() => setForm(undefined)}>Back</Button>
            <Button type="submit" variant={["archive", "retire", "cancel"].includes(form.action) ? "danger" : "primary"}>
              Confirm {actions[form.action][0].toLowerCase()}
            </Button>
          </div>
        </form>
      ) : (
        <div className="flex flex-wrap gap-2">
          {allowed.map(action => (
            <Button key={action} onClick={() => {
              setForm({ action, original: asset });
              setError("");
              setNotice("");
            }}>{actions[action][0]}</Button>
          ))}
        </div>
      )}
      {notice && <p role="status" className="text-sm text-success">{notice}</p>}
    </Card>
  );
}
