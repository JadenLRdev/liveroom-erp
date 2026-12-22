"use client";

import { useState } from "react";
import { Calendar, ChevronDown, Clock, Plus } from "lucide-react";
import { Badge, type Tone } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Checkbox, Field, Input, Textarea } from "@/components/ui/form";
import { Dialog } from "@/components/ui/interactive";
import { Avatar, Progress } from "@/components/ui/misc";
import { currentUser } from "@/lib/mock/common";
import {
  MAX_HOURS_PER_DAY,
  priorities,
  taskCategories,
  taskMilestones,
  taskStatuses,
  teamPeople,
  type Task,
  type TaskStatus,
} from "@/lib/mock/projects";
import { cn } from "@/lib/utils";
import { CategoryBadge, PriorityBadge } from "./badges";

export const taskStatusTone: Record<TaskStatus, Tone> = {
  "To Do": "neutral",
  "In Progress": "info",
  "In Review": "warning",
  Done: "success",
};

const YEAR = " 2026";

function shortName(name: string) {
  const [first = name, last = ""] = name.split(" ");
  return last ? `${first} ${last.charAt(0)}.` : first;
}

/** Native select laid invisibly over a styled value so the panel keeps the Figma look. */
function OverlaySelect({
  label,
  value,
  options,
  onChange,
  children,
}: {
  label: string;
  value: string;
  options: readonly string[];
  onChange: (v: string) => void;
  children: React.ReactNode;
}) {
  return (
    <span className="relative inline-flex cursor-pointer items-center gap-1 rounded-md hover:bg-surface">
      {children}
      <ChevronDown className="size-3 text-muted" />
      <select
        aria-label={label}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="absolute inset-0 cursor-pointer opacity-0"
      >
        {options.map((o) => (
          <option key={o}>{o}</option>
        ))}
      </select>
    </span>
  );
}

function PropRow({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex min-h-[22px] items-center justify-between gap-3">
      <span className="text-xs font-medium text-muted">{label}</span>
      <div className="flex min-w-0 items-center justify-end text-[13px] font-semibold text-ink">{children}</div>
    </div>
  );
}

export function TaskDialog({
  mode,
  task,
  projectLabel,
  onClose,
  onSave,
  onDelete,
}: {
  mode: "edit" | "create";
  task: Task;
  projectLabel: string;
  onClose: () => void;
  onSave: (task: Task) => void;
  onDelete?: (id: string) => void;
}) {
  const [draft, setDraft] = useState<Task>(task);
  const [due, setDue] = useState(task.due ? task.due + YEAR : "");
  const [newItem, setNewItem] = useState("");
  const [logOpen, setLogOpen] = useState(false);
  const [logHours, setLogHours] = useState("1");

  const set = <K extends keyof Task>(key: K, value: Task[K]) => setDraft((d) => ({ ...d, [key]: value }));

  const doneCount = draft.checklist.filter((c) => c.done).length;
  const checklistPct = draft.checklist.length ? (doneCount / draft.checklist.length) * 100 : 0;

  const hours = Number(logHours);
  const logError =
    logHours.trim() === "" || Number.isNaN(hours) || hours <= 0
      ? "Enter the hours worked."
      : hours > MAX_HOURS_PER_DAY
        ? `A day can't exceed ${MAX_HOURS_PER_DAY} h.`
        : null;

  const addChecklistItem = () => {
    const text = newItem.trim();
    if (!text) return;
    set("checklist", [...draft.checklist, { text, done: false }]);
    setNewItem("");
  };

  const logTime = () => {
    if (logError) return;
    setDraft((d) => ({
      ...d,
      logged: d.logged + hours,
      activity: [{ who: currentUser.name, when: "Just now", text: `Logged ${hours} h.` }, ...d.activity],
    }));
    setLogOpen(false);
    setLogHours("1");
  };

  const save = () => {
    if (!draft.title.trim()) return;
    const cleanDue = due.trim().replace(/\s+\d{4}$/, "");
    onSave({ ...draft, title: draft.title.trim(), due: cleanDue || "TBC", overdueDays: cleanDue === task.due ? draft.overdueDays : undefined });
  };

  const title =
    mode === "edit" ? (
      <>
        <span className="mb-2 flex items-center gap-2 text-xs font-medium text-muted">
          <CategoryBadge category={draft.category} />
          <span>
            {draft.id} | {projectLabel}
          </span>
        </span>
        <span className="block">{draft.title}</span>
      </>
    ) : (
      "New task"
    );

  return (
    <Dialog
      open
      onClose={onClose}
      width={760}
      title={title}
      subtitle={mode === "create" ? `${draft.id} | ${projectLabel}` : undefined}
      footer={
        <>
          {mode === "edit" && onDelete && (
            <button
              type="button"
              onClick={() => onDelete(draft.id)}
              className="mr-auto rounded-md px-1 text-[13px] font-semibold text-danger hover:underline"
            >
              Delete task
            </button>
          )}
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" onClick={save} disabled={!draft.title.trim()} icon={mode === "create" ? Plus : undefined}>
            {mode === "create" ? "Create task" : "Save changes"}
          </Button>
        </>
      }
    >
      <div className="grid grid-cols-[1fr_236px] items-start gap-5">
        <div className="flex min-w-0 flex-col gap-4">
          {mode === "create" && (
            <Field label="Title">
              <Input autoFocus value={draft.title} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Payment gateway webhooks" />
            </Field>
          )}

          <Field label="Description">
            <Textarea
              value={draft.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="What needs to be done?"
              className="min-h-[72px] text-[13px]"
            />
          </Field>

          <div className="flex flex-col gap-2.5">
            <div className="flex items-center justify-between">
              <span className="text-[13px] font-semibold text-ink">Checklist</span>
              <span className="text-xs font-medium text-muted">
                {doneCount} of {draft.checklist.length} done
              </span>
            </div>
            <Progress value={checklistPct} tone="primary" />
            <div className="flex flex-col gap-2">
              {draft.checklist.map((item, i) => (
                <Checkbox
                  key={`${item.text}-${i}`}
                  checked={item.done}
                  onChange={(v) => set("checklist", draft.checklist.map((c, j) => (j === i ? { ...c, done: v } : c)))}
                  label={<span className={cn(item.done && "text-muted line-through")}>{item.text}</span>}
                />
              ))}
            </div>
            <div className="flex items-center gap-2">
              <input
                value={newItem}
                onChange={(e) => setNewItem(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    addChecklistItem();
                  }
                }}
                placeholder="Add a checklist item"
                className="h-8 flex-1 rounded-[8px] border border-line bg-subtle px-3 text-[13px] font-medium text-ink outline-none placeholder:text-muted focus:border-primary focus:bg-surface"
              />
              <Button size="sm" icon={Plus} onClick={addChecklistItem} disabled={!newItem.trim()}>
                Add
              </Button>
            </div>
          </div>

          <div className="flex flex-col gap-2.5">
            <span className="text-[13px] font-semibold text-ink">Activity</span>
            {draft.activity.length === 0 ? (
              <span className="text-xs text-muted">No activity yet.</span>
            ) : (
              draft.activity.map((a, i) => (
                <div key={`${a.who}-${i}`} className="flex items-start gap-2.5">
                  <Avatar name={a.who} size={24} />
                  <div className="flex min-w-0 flex-col gap-0.5">
                    <span className="flex items-center gap-2">
                      <span className="text-[13px] font-semibold text-ink">{a.who}</span>
                      <span className="text-[11px] text-muted">{a.when}</span>
                    </span>
                    <span className="text-[13px] text-ink-2">{a.text}</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        <div className="flex flex-col gap-3.5 rounded-card border border-line bg-subtle p-4">
          {mode === "create" && (
            <PropRow label="Category">
              <OverlaySelect label="Category" value={draft.category} options={taskCategories} onChange={(v) => set("category", v as Task["category"])}>
                <CategoryBadge category={draft.category} />
              </OverlaySelect>
            </PropRow>
          )}
          <PropRow label="Status">
            <OverlaySelect label="Status" value={draft.status} options={taskStatuses} onChange={(v) => set("status", v as TaskStatus)}>
              <Badge tone={taskStatusTone[draft.status]}>{draft.status}</Badge>
            </OverlaySelect>
          </PropRow>
          <PropRow label="Priority">
            <OverlaySelect label="Priority" value={draft.priority} options={priorities} onChange={(v) => set("priority", v as Task["priority"])}>
              <PriorityBadge priority={draft.priority} />
            </OverlaySelect>
          </PropRow>
          <PropRow label="Assignee">
            <OverlaySelect label="Assignee" value={draft.assignee} options={teamPeople} onChange={(v) => set("assignee", v)}>
              <Avatar name={draft.assignee} size={20} />
              <span className="ml-1">{shortName(draft.assignee)}</span>
            </OverlaySelect>
          </PropRow>
          <PropRow label="Milestone">
            <OverlaySelect label="Milestone" value={draft.milestone} options={taskMilestones} onChange={(v) => set("milestone", v)}>
              <span className="max-w-[120px] truncate">{draft.milestone}</span>
            </OverlaySelect>
          </PropRow>
          <PropRow label="Due date">
            <span className="flex items-center gap-1.5">
              <Calendar className="size-3.5 text-ink-2" strokeWidth={1.9} />
              <input
                aria-label="Due date"
                value={due}
                onChange={(e) => setDue(e.target.value)}
                placeholder="30 Oct 2026"
                className="w-[86px] rounded-md bg-transparent text-right text-[13px] font-semibold text-ink outline-none placeholder:text-muted focus:bg-surface"
              />
            </span>
          </PropRow>
          <PropRow label="Estimate">
            <span className="flex items-center">
              <input
                aria-label="Estimate in hours"
                type="number"
                min={0}
                value={draft.estimate}
                onChange={(e) => set("estimate", Math.max(0, Number(e.target.value)))}
                className="w-12 rounded-md bg-transparent text-right text-[13px] font-semibold text-ink outline-none [appearance:textfield] focus:bg-surface [&::-webkit-inner-spin-button]:appearance-none"
              />
              <span className="ml-1">h</span>
            </span>
          </PropRow>
          <PropRow label="Logged">
            <span className="tabular-nums">{draft.logged} h</span>
          </PropRow>

          {logOpen ? (
            <div className="flex flex-col gap-1.5">
              <div className="flex items-center gap-2">
                <input
                  aria-label="Hours to log"
                  type="number"
                  min={0.5}
                  max={MAX_HOURS_PER_DAY}
                  step={0.5}
                  value={logHours}
                  onChange={(e) => setLogHours(e.target.value)}
                  className={cn(
                    "h-8 w-full rounded-[8px] border bg-surface px-2.5 text-[13px] font-semibold text-ink outline-none focus:border-primary",
                    logError ? "border-danger" : "border-line",
                  )}
                />
                <Button size="sm" variant="primary" onClick={logTime} disabled={!!logError}>
                  Log
                </Button>
              </div>
              {logError && <span className="text-[11px] font-medium text-danger">{logError}</span>}
            </div>
          ) : (
            <Button variant="soft" icon={Clock} onClick={() => setLogOpen(true)} className="h-9 w-full">
              Log time
            </Button>
          )}
        </div>
      </div>
    </Dialog>
  );
}
