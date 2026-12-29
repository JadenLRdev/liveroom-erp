"use client";

import { useEffect, useRef, useState } from "react";
import type { LucideIcon } from "lucide-react";
import { Calendar, Check, ChevronDown, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

/** Secondary button that toggles a small popover panel anchored below it. */
export function DropdownButton({
  icon,
  label,
  size = "md",
  align = "right",
  chevron = true,
  panelClassName,
  children,
}: {
  icon?: LucideIcon;
  label: React.ReactNode;
  size?: "md" | "sm";
  align?: "left" | "right";
  chevron?: boolean;
  panelClassName?: string;
  children: (close: () => void) => React.ReactNode;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={ref} className="relative">
      <Button
        icon={icon}
        iconRight={chevron ? ChevronDown : undefined}
        size={size}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className={cn(size === "sm" && "h-[34px] font-semibold")}
      >
        {label}
      </Button>
      {open && (
        <div
          role="menu"
          className={cn(
            "card absolute top-full z-30 mt-1.5 flex min-w-[220px] flex-col gap-0.5 p-1.5 shadow-dialog",
            align === "right" ? "right-0" : "left-0",
            panelClassName,
          )}
        >
          {children(() => setOpen(false))}
        </div>
      )}
    </div>
  );
}

export function MenuItem({
  selected,
  onClick,
  children,
  hint,
}: {
  selected?: boolean;
  onClick: () => void;
  children: React.ReactNode;
  hint?: React.ReactNode;
}) {
  return (
    <button
      type="button"
      role="menuitemradio"
      aria-checked={selected}
      onClick={onClick}
      className={cn(
        "flex w-full items-center justify-between gap-3 rounded-[8px] px-2.5 py-2 text-left text-[13px] font-medium transition-colors hover:bg-subtle",
        selected ? "text-ink" : "text-ink-2",
      )}
    >
      <span className="flex flex-col gap-0.5">
        <span className={cn(selected && "font-semibold")}>{children}</span>
        {hint && <span className="text-[11px] text-muted">{hint}</span>}
      </span>
      {selected && <Check className="size-4 shrink-0 text-primary" strokeWidth={2.2} />}
    </button>
  );
}

/** Dropdown that picks one option and shows it (optionally prefixed) on the trigger. */
export function SelectMenu({
  icon,
  options,
  defaultValue,
  value,
  onChange,
  prefix,
  size = "md",
  align,
}: {
  icon?: LucideIcon;
  options: string[];
  defaultValue?: string;
  value?: string;
  onChange?: (v: string) => void;
  prefix?: string;
  size?: "md" | "sm";
  align?: "left" | "right";
}) {
  const [internal, setInternal] = useState(defaultValue ?? options[0] ?? "");
  const current = value ?? internal;
  return (
    <DropdownButton icon={icon} size={size} align={align} label={prefix ? `${prefix}: ${current}` : current}>
      {(close) =>
        options.map((o) => (
          <MenuItem
            key={o}
            selected={o === current}
            onClick={() => {
              setInternal(o);
              onChange?.(o);
              close();
            }}
          >
            {o}
          </MenuItem>
        ))
      }
    </DropdownButton>
  );
}

/** SelectMenu with a calendar icon, usable from server components (icons can't cross the server/client boundary). */
export function PeriodSelect({ options, defaultValue, size }: { options: string[]; defaultValue?: string; size?: "md" | "sm" }) {
  return <SelectMenu icon={Calendar} options={options} defaultValue={defaultValue} size={size} />;
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

function formatRange(fromISO: string, toISO: string) {
  const [fy, fm, fd] = fromISO.split("-").map(Number);
  const [ty, tm, td] = toISO.split("-").map(Number);
  if (!fy || !fm || !fd || !ty || !tm || !td) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  if (fy === ty && fm === tm) return `${pad(fd)} - ${pad(td)} ${MONTHS[tm - 1]} ${ty}`;
  if (fy === ty) return `${pad(fd)} ${MONTHS[fm - 1]} - ${pad(td)} ${MONTHS[tm - 1]} ${ty}`;
  return `${pad(fd)} ${MONTHS[fm - 1]} ${fy} - ${pad(td)} ${MONTHS[tm - 1]} ${ty}`;
}

/** Date-range picker with presets and a custom from/to range. */
export function DateRangePicker({
  presets,
  defaultValue,
  size = "md",
  onChange,
}: {
  presets: { label: string; value: string }[];
  defaultValue: string;
  size?: "md" | "sm";
  onChange?: (label: string) => void;
}) {
  const [label, setLabel] = useState(defaultValue);
  const [custom, setCustom] = useState(false);
  const [from, setFrom] = useState("2026-10-01");
  const [to, setTo] = useState("2026-10-18");
  const customLabel = formatRange(from, to);
  const isPreset = presets.some((p) => p.value === label);

  const apply = (v: string) => {
    setLabel(v);
    onChange?.(v);
  };

  return (
    <DropdownButton icon={Calendar} label={label} size={size} panelClassName="w-[260px]">
      {(close) => (
        <>
          {presets.map((p) => (
            <MenuItem
              key={p.label}
              selected={!custom && p.value === label}
              hint={p.value}
              onClick={() => {
                setCustom(false);
                apply(p.value);
                close();
              }}
            >
              {p.label}
            </MenuItem>
          ))}
          <MenuItem selected={custom || !isPreset} onClick={() => setCustom(true)} hint={!isPreset ? label : "Pick start and end dates"}>
            Custom range
          </MenuItem>
          {custom && (
            <div className="mt-1 flex flex-col gap-2 border-t border-line px-1.5 pt-2.5 pb-1">
              <div className="grid grid-cols-2 gap-2">
                <label className="flex flex-col gap-1 text-[11px] font-semibold text-muted">
                  From
                  <input
                    type="date"
                    value={from}
                    max={to}
                    onChange={(e) => setFrom(e.target.value)}
                    className="h-8 rounded-[8px] border border-line px-2 text-xs font-medium text-ink outline-none focus:border-primary"
                  />
                </label>
                <label className="flex flex-col gap-1 text-[11px] font-semibold text-muted">
                  To
                  <input
                    type="date"
                    value={to}
                    min={from}
                    onChange={(e) => setTo(e.target.value)}
                    className="h-8 rounded-[8px] border border-line px-2 text-xs font-medium text-ink outline-none focus:border-primary"
                  />
                </label>
              </div>
              <Button
                variant="primary"
                size="sm"
                disabled={!customLabel || from > to}
                onClick={() => {
                  if (!customLabel) return;
                  apply(customLabel);
                  setCustom(false);
                  close();
                }}
              >
                Apply range
              </Button>
            </div>
          )}
        </>
      )}
    </DropdownButton>
  );
}

/** Controlled search box used in table toolbars. */
export function ToolbarSearch({
  value,
  onChange,
  placeholder,
  className,
}: {
  value: string;
  onChange: (v: string) => void;
  placeholder: string;
  className?: string;
}) {
  return (
    <div className={cn("relative flex h-9 items-center", className)}>
      <Search className="pointer-events-none absolute left-3 size-4 text-muted" strokeWidth={1.9} />
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="h-9 w-full rounded-control border border-line bg-subtle pr-3 pl-9 text-[13px] font-medium text-ink outline-none placeholder:text-muted focus:border-primary focus:bg-surface"
      />
    </div>
  );
}
