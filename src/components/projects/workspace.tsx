"use client";

import { createContext, useContext, useState } from "react";
import { Check, Clock, FileText, Plus, Target } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Segmented } from "@/components/ui/interactive";
import { Avatar } from "@/components/ui/misc";
import { Cell2, TD, TH, THead, Table } from "@/components/ui/table";
import { boardColumnLimits, taskStatuses, workspaceTasks, type Task, type TaskStatus } from "@/lib/mock/projects";
import { cn } from "@/lib/utils";
import { CategoryBadge, PriorityBadge } from "./badges";
import { TaskDialog, taskStatusTone } from "./task-dialog";

type View = "Board" | "List";
type DialogState = { mode: "edit"; taskId: string } | { mode: "create"; status: TaskStatus } | null;

type Ctx = {
  view: View;
  setView: (v: View) => void;
  tasks: Task[];
  moveTask: (id: string, status: TaskStatus) => void;
  openTask: (id: string) => void;
  openCreate: (status?: TaskStatus) => void;
};

const WorkspaceContext = createContext<Ctx | null>(null);

function useWorkspace() {
  const ctx = useContext(WorkspaceContext);
  if (!ctx) throw new Error("useWorkspace must be used inside <WorkspaceProvider>");
  return ctx;
}

function nextTaskId(tasks: Task[]) {
  const max = Math.max(0, ...tasks.map((t) => Number(t.id.replace(/\D/g, "")) || 0));
  return `TSK-${max + 1}`;
}

export function WorkspaceProvider({ projectLabel, children }: { projectLabel: string; children: React.ReactNode }) {
  const [view, setView] = useState<View>("Board");
  const [tasks, setTasks] = useState<Task[]>(workspaceTasks);
  const [dialog, setDialog] = useState<DialogState>(null);
  const [dialogKey, setDialogKey] = useState(0);

  const open = (d: DialogState) => {
    setDialogKey((k) => k + 1);
    setDialog(d);
  };

  const moveTask = (id: string, status: TaskStatus) =>
    setTasks((prev) => {
      const task = prev.find((t) => t.id === id);
      if (!task || task.status === status) return prev;
      return [{ ...task, status }, ...prev.filter((t) => t.id !== id)];
    });

  const saveTask = (task: Task) => {
    setTasks((prev) => {
      const existing = prev.find((t) => t.id === task.id);
      if (!existing) return [task, ...prev];
      if (existing.status !== task.status) return [task, ...prev.filter((t) => t.id !== task.id)];
      return prev.map((t) => (t.id === task.id ? task : t));
    });
    setDialog(null);
  };

  const editing = dialog?.mode === "edit" ? tasks.find((t) => t.id === dialog.taskId) : undefined;
  const blank: Task | undefined =
    dialog?.mode === "create"
      ? {
          id: nextTaskId(tasks),
          title: "",
          category: "Backend",
          priority: "Medium",
          status: dialog.status,
          assignee: "Kasun Perera",
          due: "",
          milestone: "Projects & Inventory UAT",
          estimate: 8,
          logged: 0,
          description: "",
          checklist: [],
          activity: [],
        }
      : undefined;
  const dialogTask = editing ?? blank;

  return (
    <WorkspaceContext.Provider
      value={{
        view,
        setView,
        tasks,
        moveTask,
        openTask: (taskId) => open({ mode: "edit", taskId }),
        openCreate: (status = "To Do") => open({ mode: "create", status }),
      }}
    >
      {children}
      {dialog && dialogTask && (
        <TaskDialog
          key={dialogKey}
          mode={dialog.mode}
          task={dialogTask}
          projectLabel={projectLabel}
          onClose={() => setDialog(null)}
          onSave={saveTask}
          onDelete={(id) => {
            setTasks((prev) => prev.filter((t) => t.id !== id));
            setDialog(null);
          }}
        />
      )}
    </WorkspaceContext.Provider>
  );
}

export function WorkspaceActions({ deal }: { deal: string }) {
  const { view, setView, openCreate } = useWorkspace();
  return (
    <>
      <Segmented value={view} onChange={(v) => setView(v as View)} items={[{ label: "Board" }, { label: "List" }]} />
      <Button icon={Target} href={`/crm/deals/${deal.toLowerCase()}`}>
        Deal {deal}
      </Button>
      <Button icon={FileText} href="/finance/invoices">
        Invoices
      </Button>
      <Button variant="primary" icon={Plus} onClick={() => openCreate()}>
        Add Task
      </Button>
    </>
  );
}

// ---------------------------------------------------------------------------
// Board
// ---------------------------------------------------------------------------

const columnDot: Record<TaskStatus, string> = {
  "To Do": "bg-ink-2",
  "In Progress": "bg-primary",
  "In Review": "bg-primary-strong",
  Done: "bg-success",
};

function dueInfo(t: Task) {
  if (t.status === "Done") return { icon: Check, label: `Done ${t.due}`, overdue: false };
  if (t.overdueDays) return { icon: Clock, label: `Overdue ${t.overdueDays} days`, overdue: true };
  return { icon: Clock, label: `Due ${t.due}`, overdue: false };
}

function TaskCard({ task, onOpen }: { task: Task; onOpen: () => void }) {
  const [dragging, setDragging] = useState(false);
  const due = dueInfo(task);
  const DueIcon = due.icon;
  return (
    <div
      role="button"
      tabIndex={0}
      draggable
      onDragStart={(e) => {
        e.dataTransfer.setData("text/plain", task.id);
        e.dataTransfer.effectAllowed = "move";
        setDragging(true);
      }}
      onDragEnd={() => setDragging(false)}
      onClick={onOpen}
      onKeyDown={(e) => e.key === "Enter" && onOpen()}
      className={cn(
        "card flex cursor-grab flex-col gap-2.5 p-3 text-left transition-shadow outline-none hover:shadow-md focus-visible:ring-2 focus-visible:ring-primary/30 active:cursor-grabbing",
        due.overdue && "border-danger",
        dragging && "opacity-40",
      )}
    >
      <div className="flex items-center justify-between gap-2">
        <CategoryBadge category={task.category} />
        <PriorityBadge priority={task.priority} />
      </div>
      <p className={cn("text-[13px] leading-[18px] font-semibold", task.status === "Done" ? "text-muted" : "text-ink")}>{task.title}</p>
      <div className="flex items-center justify-between gap-2">
        <span className={cn("flex items-center gap-1.5 text-[11px] font-medium", due.overdue ? "text-danger" : "text-muted")}>
          <DueIcon className="size-3.5" strokeWidth={2} />
          {due.label}
        </span>
        <span title={task.assignee}>
          <Avatar name={task.assignee} size={22} />
        </span>
      </div>
    </div>
  );
}

function BoardColumn({ status }: { status: TaskStatus }) {
  const { tasks, moveTask, openTask, openCreate } = useWorkspace();
  const [over, setOver] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const items = tasks.filter((t) => t.status === status);
  const limit = boardColumnLimits[status];
  const visible = expanded ? items : items.slice(0, limit);
  const hidden = items.length - visible.length;

  return (
    <div className="flex min-w-0 flex-col gap-2.5">
      <div className="flex items-center gap-2 px-0.5">
        <span className={cn("size-2 rounded-full", columnDot[status])} />
        <span className="text-[13px] font-bold text-ink">{status}</span>
        <span className="inline-flex h-[18px] min-w-[22px] items-center justify-center rounded-full border border-line bg-surface px-1.5 text-[11px] font-semibold text-ink-2">
          {items.length}
        </span>
      </div>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          e.dataTransfer.dropEffect = "move";
          if (!over) setOver(true);
        }}
        onDragLeave={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setOver(false);
        }}
        onDrop={(e) => {
          e.preventDefault();
          setOver(false);
          const id = e.dataTransfer.getData("text/plain");
          if (id) moveTask(id, status);
        }}
        className={cn(
          "flex min-h-[120px] flex-col gap-2.5 rounded-card p-0.5 transition-colors",
          over && "bg-primary-softer ring-2 ring-primary/25",
        )}
      >
        {visible.map((t) => (
          <TaskCard key={t.id} task={t} onOpen={() => openTask(t.id)} />
        ))}
        {(hidden > 0 || expanded) && items.length > limit && (
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="self-start px-1 text-xs font-semibold text-primary hover:underline"
          >
            {expanded ? "Show less" : `Show ${hidden} more`}
          </button>
        )}
        <button
          type="button"
          onClick={() => openCreate(status)}
          className="flex h-9 items-center justify-center gap-1.5 rounded-control border border-dashed border-line-strong text-xs font-semibold text-muted transition-colors hover:border-primary hover:bg-surface hover:text-primary"
        >
          <Plus className="size-3.5" />
          Add task
        </button>
      </div>
    </div>
  );
}

function TaskList() {
  const { tasks, openTask } = useWorkspace();
  return (
    <div className="card p-[17px]">
      <Table>
        <THead>
          <TH>Task</TH>
          <TH>Category</TH>
          <TH>Priority</TH>
          <TH>Status</TH>
          <TH>Assignee</TH>
          <TH>Due</TH>
        </THead>
        <tbody>
          {tasks.map((t) => {
            const due = dueInfo(t);
            return (
              <tr key={t.id} onClick={() => openTask(t.id)} className="cursor-pointer border-b border-line last:border-b-0 hover:bg-subtle">
                <TD>
                  <Cell2 title={t.title} sub={t.id} />
                </TD>
                <TD>
                  <CategoryBadge category={t.category} />
                </TD>
                <TD>
                  <PriorityBadge priority={t.priority} />
                </TD>
                <TD>
                  <Badge tone={taskStatusTone[t.status]}>{t.status}</Badge>
                </TD>
                <TD>
                  <span className="flex items-center gap-2">
                    <Avatar name={t.assignee} size={24} />
                    {t.assignee}
                  </span>
                </TD>
                <TD className={cn(due.overdue && "font-semibold text-danger")}>{due.overdue ? due.label : t.due}</TD>
              </tr>
            );
          })}
        </tbody>
      </Table>
    </div>
  );
}

export function WorkspaceBoard() {
  const { view } = useWorkspace();
  if (view === "List") return <TaskList />;
  return (
    <div className="grid min-w-0 grid-cols-4 items-start gap-3">
      {taskStatuses.map((s) => (
        <BoardColumn key={s} status={s} />
      ))}
    </div>
  );
}
