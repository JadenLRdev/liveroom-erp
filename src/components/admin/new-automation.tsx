"use client";

import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Select } from "@/components/ui/form";
import { Dialog, useToggle } from "@/components/ui/interactive";
import { Flow } from "@/components/ui/misc";
import { toast } from "./toast";

const triggers = [
  { label: "Invoice becomes overdue", module: "Finance" },
  { label: "Lead converted to client", module: "CRM" },
  { label: "Task marked as blocked", module: "Projects" },
  { label: "License expires in 30 days", module: "Inventory" },
];
const actions = [
  { label: "Notify the account owner", module: "Admin" },
  { label: "Create follow-up task", module: "Projects" },
  { label: "Create renewal purchase request", module: "Inventory" },
  { label: "Add note to client timeline", module: "CRM" },
];

export function NewAutomationButton() {
  const { open, show, hide } = useToggle();
  const [trigger, setTrigger] = useState(triggers[0]!.label);
  const [action, setAction] = useState(actions[0]!.label);
  const from = triggers.find((t) => t.label === trigger)!.module;
  const to = actions.find((a) => a.label === action)!.module;

  return (
    <>
      <Button variant="primary" icon={Plus} onClick={show}>
        New Automation
      </Button>
      <Dialog
        open={open}
        onClose={hide}
        title="New automation"
        subtitle="Runs inside one database transaction and is recorded in the audit log"
        width={520}
        footer={
          <>
            <Button onClick={hide}>Cancel</Button>
            <Button
              variant="primary"
              icon={Plus}
              onClick={() => {
                hide();
                toast(`Automation created: ${trigger} -> ${action}`);
              }}
            >
              Create automation
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Field label="When">
            <Select options={triggers.map((t) => t.label)} value={trigger} onChange={(e) => setTrigger(e.target.value)} />
          </Field>
          <Field label="Then">
            <Select options={actions.map((a) => a.label)} value={action} onChange={(e) => setAction(e.target.value)} />
          </Field>
          <div className="flex items-center justify-between rounded-control border border-line bg-subtle px-3.5 py-3">
            <span className="text-[13px] font-medium text-ink-2">Data flow</span>
            <Flow from={from} to={to} />
          </div>
        </div>
      </Dialog>
    </>
  );
}
