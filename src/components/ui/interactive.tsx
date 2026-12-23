
"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";

// --------------------------------------------------
// Segmented
// --------------------------------------------------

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
  const [internal, setInternal] = useState(
    defaultValue ?? items[0]?.value ?? items[0]?.label
  );

  const current = value ?? internal;

  return (
    <div
      className={cn(
        "inline-flex h-9 items-stretch gap-0.5 rounded-control border border-line bg-subtle p-[3px]",
        stretch && "flex w-full",
        className
      )}
    >
      {items.map((item) => {
        const v = item.value ?? item.label;
        const active = v === current;

        const cls = cn(
          "inline-flex items-center justify-center rounded-[8px] px-3.5 text-[13px] whitespace-nowrap transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-strong focus-visible:ring-offset-2",
          stretch && "flex-1",
          active
            ? "bg-surface font-semibold text-ink shadow-card"
            : "font-medium text-muted hover:text-ink"
        );

        if (item.href) {
          return (
            <Link
              key={v}
              href={item.href}
              className={cls}
              aria-current={active ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        }

        return (
          <button
            key={v}
            type="button"
            className={cls}
            aria-pressed={active}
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

// --------------------------------------------------
// Tabs
// --------------------------------------------------

export function Tabs({
  items,
  value,
  defaultValue,
  onChange,
}: {
  items: {
    label: string;
    count?: number | string;
    href?: string;
    value?: string;
  }[];
  value?: string;
  defaultValue?: string;
  onChange?: (v: string) => void;
}) {
  const [internal, setInternal] = useState(
    defaultValue ?? items[0]?.value ?? items[0]?.label
  );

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
                  active
                    ? "bg-primary-strong text-ink"
                    : "bg-subtle text-muted"
                )}
              >
                {item.count}
              </span>
            )}
          </>
        );

        const cls = cn(
          "-mb-px inline-flex items-center gap-1.5 border-b-2 pb-2.5 text-sm transition-colors",
          "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-strong focus-visible:ring-offset-2",
          active
            ? "border-primary-strong font-semibold text-ink"
            : "border-transparent font-medium text-muted hover:text-ink"
        );

        return item.href ? (
          <Link
            key={v}
            href={item.href}
            className={cls}
            aria-current={active ? "page" : undefined}
          >
            {inner}
          </Link>
        ) : (
          <button
            key={v}
            type="button"
            className={cls}
            aria-pressed={active}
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

// --------------------------------------------------
// Dialog
// --------------------------------------------------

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
  const dialogRef = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const subtitleId = useId();

  useEffect(() => {
    if (!open) return;

    const dialog = dialogRef.current;
    if (!dialog) return;

    const previouslyFocused = document.activeElement as HTMLElement | null;

    // Prevent the background page from scrolling.
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    // Move keyboard focus into the dialog.
    const firstFocusable = dialog.querySelector<HTMLElement>(
      'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
    );

    (firstFocusable ?? dialog).focus();

    // Handle Escape and keep keyboard focus inside the dialog.
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== "Tab") return;

      const focusableElements = Array.from(
        dialog.querySelectorAll<HTMLElement>(
          'button:not([disabled]), a[href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        )
      ).filter(
        (element) =>
          !element.hasAttribute("hidden") &&
          element.getAttribute("aria-hidden") !== "true" &&
          element.getClientRects().length > 0
      );

      if (focusableElements.length === 0) {
        event.preventDefault();
        dialog.focus();
        return;
      }

      const first = focusableElements[0];
      const last = focusableElements[focusableElements.length - 1];

      if (event.shiftKey) {
        if (
          document.activeElement === first ||
          !dialog.contains(document.activeElement)
        ) {
          event.preventDefault();
          last.focus();
        }
      } else {
        if (
          document.activeElement === last ||
          !dialog.contains(document.activeElement)
        ) {
          event.preventDefault();
          first.focus();
        }
      }
    };

    document.addEventListener("keydown", handleKeyDown);

    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = previousOverflow;

      // Return focus to the element that opened the dialog.
      if (previouslyFocused?.isConnected) {
        previouslyFocused.focus();
      }
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-[#040515]/50 p-6"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={subtitle ? subtitleId : undefined}
        tabIndex={-1}
        className="flex max-h-[calc(100vh-48px)] w-full flex-col gap-[18px] overflow-y-auto rounded-2xl bg-surface p-6 shadow-dialog scrollbar-thin focus:outline-none"
        style={{ maxWidth: width }}
      >
        <div className="flex items-start justify-between gap-4">
          <div className="flex flex-col gap-1">
            <h2 id={titleId} className="text-xl font-bold text-ink">
              {title}
            </h2>

            {subtitle && (
              <p
                id={subtitleId}
                className="text-[13px] font-medium text-muted"
              >
                {subtitle}
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-md p-1 text-muted hover:bg-subtle hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary-strong"
            aria-label="Close dialog"
          >
            <X className="size-[18px]" />
          </button>
        </div>

        {children}

        {footer && (
          <>
            <div className="h-px bg-line" />

            <div className="flex items-center justify-end gap-2.5">
              {footer}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

// --------------------------------------------------
// LinkRow
// --------------------------------------------------

export function LinkRow({
  href,
  children,
  className,
}: {
  href: string;
  children: React.ReactNode;
  className?: string;
}) {
  const router = useRouter();

  const navigate = () => {
    router.push(href);
  };

  return (
    <tr
      tabIndex={0}
      role="link"
      aria-label="Open row"
      onClick={(event) => {
        // Do not navigate when clicking a button, link, or other
        // interactive element inside the table row.
        const target = event.target as HTMLElement;

        if (target.closest("a, button, input, select, textarea")) {
          return;
        }

        navigate();
      }}
      onKeyDown={(event) => {
        // Enter or Space activates the row when the row itself
        // has keyboard focus.
        if (
          (event.key === "Enter" || event.key === " ") &&
          event.target === event.currentTarget
        ) {
          event.preventDefault();
          navigate();
        }
      }}
      className={cn(
        "cursor-pointer border-b border-line last:border-b-0 hover:bg-subtle",
        "focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-primary-strong",
        className
      )}
    >
      {children}
    </tr>
  );
}

// --------------------------------------------------
// useToggle
// --------------------------------------------------

export function useToggle(initial = false) {
  const [open, setOpen] = useState(initial);

  return {
    open,
    setOpen,
    show: () => setOpen(true),
    hide: () => setOpen(false),
  };
}
