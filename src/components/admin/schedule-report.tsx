"use client";

import { useState } from "react";
import { Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Field, Input, Select } from "@/components/ui/form";
import { Dialog, Segmented, useToggle } from "@/components/ui/interactive";
import { reportTemplates } from "@/lib/mock/admin";
import { toast } from "./toast";

const frequencies = ["Daily, 07:00", "Weekly, Monday", "Monthly, 1st 06:00", "Quarterly, 1st"];

export function ScheduleReportButton({ defaultReport }: { defaultReport?: string }) {
  const { open, show, hide } = useToggle();
  const [report, setReport] = useState(defaultReport ?? reportTemplates[0]!.title);
  const [frequency, setFrequency] = useState(frequencies[1]!);
  const [recipients, setRecipients] = useState("imalka.m@liveroom.lk");
  const [format, setFormat] = useState("PDF");

  const submit = () => {
    hide();
    toast(`"${report}" scheduled ${frequency.toLowerCase()} as ${format}`);
  };

  return (
    <>
      <Button icon={Calendar} onClick={show}>
        Schedule
      </Button>
      <Dialog
        open={open}
        onClose={hide}
        title="Schedule a report"
        subtitle="Delivered automatically by email to the selected recipients"
        width={520}
        footer={
          <>
            <Button onClick={hide}>Cancel</Button>
            <Button variant="primary" icon={Calendar} onClick={submit} disabled={!recipients.trim()}>
              Schedule report
            </Button>
          </>
        }
      >
        <div className="flex flex-col gap-4">
          <Field label="Report">
            <Select options={reportTemplates.map((r) => r.title)} value={report} onChange={(e) => setReport(e.target.value)} />
          </Field>
          <div className="grid grid-cols-2 gap-4">
            <Field label="Frequency">
              <Select options={frequencies} value={frequency} onChange={(e) => setFrequency(e.target.value)} />
            </Field>
            <div className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-ink">Format</span>
              <Segmented stretch className="h-[42px]" items={[{ label: "PDF" }, { label: "Excel" }]} value={format} onChange={setFormat} />
            </div>
          </div>
          <Field label="Recipients" hint="Separate multiple addresses with commas">
            <Input value={recipients} onChange={(e) => setRecipients(e.target.value)} />
          </Field>
        </div>
      </Dialog>
    </>
  );
}
