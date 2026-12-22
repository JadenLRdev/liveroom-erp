"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

export function Segmented({
  items,
  value,
  defaultValue,
  onChange,
  className,
  stretch,
}: {
  items: { label: string; value?: string; href?: string }[];
  value?: string;
  defaultValue?: string;
  onChange?: (v: string) => void;
  className?: string;
  stretch?: boolean;
}) {
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.value ?? items[0]?.label);
  const current = value ?? internal;
  return (
    <div className={cn("inline-flex h-9 items-stretch gap-0.5 rounded-control border border-line bg-subtle p-[3px]", stretch && "flex w-full", className)}>
      {items.map((item) => {
        const v = item.value ?? item.label;
        const active = v === current;
        const cls = cn(
          "inline-flex items-center justify-center rounded-[8px] px-3.5 text-[13px] whitespace-nowrap transition-colors",
          stretch && "flex-1",
          active ? "bg-surface font-semibold text-ink shadow-card" : "font-medium text-muted hover:text-ink",
        );
        if (item.href) {
          return (
            <Link key={v} href={item.href} className={cls}>
              {item.label}
            </Link>
          );
        }
        return (
          <button
            key={v}
            type="button"
            className={cls}
            onClick={() => {
              setInternal(v);
              onChange?.(v);
            }}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export function Tabs({
  items,
  value,
  defaultValue,
  onChange,
}: {
  items: { label: string; count?: number | string; href?: string; value?: string }[];
  value?: string;
  defaultValue?: string;
  onChange?: (v: string) => void;
}) {
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.value ?? items[0]?.label);
  const current = value ?? internal;
  return (
    <div className="flex items-end gap-[26px] border-b border-line">
      {items.map((item) => {
        const v = item.value ?? item.label;
        const active = v === current;
        const inner = (
          <>
            <span>{item.label}</span>
            {item.count !== undefined && (
              <span
                className={cn(
                  "inline-flex h-4 min-w-[21px] items-center justify-center rounded-full px-1.5 text-[11px] font-semibold",
                  active ? "bg-primary-strong text-ink" : "bg-subtle text-muted",
                )}
              >
                {item.count}
              </span>
            )}
          </>
        );
        const cls = cn(
          "-mb-px inline-flex items-center gap-1.5 border-b-2 pb-2.5 text-sm transition-colors",
          active ? "border-primary-strong font-semibold text-ink" : "border-transparent font-medium text-muted hover:text-ink",
        );
        return item.href ? (
          <Link key={v} href={item.href} className={cls}>
            {inner}
          </Link>
        ) : (
          <button
            key={v}
            type="button"
            className={cls}
            onClick={() => {
              setInternal(v);
              onChange?.(v);
            }}
          >
            {inner}
          </button>
        );
      })}
    </div>
  );
}

export function Dialog({
  open,
  onClose,
  title,
  subtitle,
  width = 600,
  children,
  footer,
}: {
  open: boolean;
  onClose: () => void;
  title: React.ReactNode;
  subtitle?: React.ReactNode;
  width?: number;
  children: React.ReactNode;
  footer?: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#040515]/50 p-6" onMouseDown={onClose}>
      <div
        role="dialog"
        aria-modal="true"
        className="flex max-h-[calc(100vh-48px)] w-full flex-col gap-[18px] overflow-y-auto rounded-2xl bg-surface p-6 shadow-dialog scrollbar-thin"
        style={{ maxWidth: width }}
        onMouseDown={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 className="text-xl font-bold text-ink">{title}</h2>
            {subtitle && <p className="text-[13px] font-medium text-muted">{subtitle}</p>}
          </div>
          <button type="button" onClick={onClose} className="rounded-md p-1 text-muted hover:bg-subtle hover:text-ink" aria-label="Close">
            <X className="size-[18px]" />
          </button>
        </div>
        {children}
        {footer && (
          <>
            <div className="h-px bg-line" />
            <div className="flex items-center justify-end gap-2.5">{footer}</div>
          </>
        )}
      </div>
    </div>
  );
}

/** Table row that navigates on click. */
export function LinkRow({ href, children, className }: { href: string; children: React.ReactNode; className?: string }) {
  const router = useRouter();
  return (
    <tr onClick={() => router.push(href)} className={cn("cursor-pointer border-b border-line last:border-b-0 hover:bg-subtle", className)}>
      {children}
    </tr>
  );
}

export function useToggle(initial = false) {
  const [open, setOpen] = useState(initial);
  return { open, setOpen, show: () => setOpen(true), hide: () => setOpen(false) };
}
