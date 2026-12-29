"use client";

import { useId, useLayoutEffect, useRef, type ComponentProps } from "react";
import { X } from "lucide-react";
import type { Dialog as SharedDialog } from "@/components/ui/interactive";

export function Dialog({ open, onClose, title, subtitle, width = 600, children, footer }: ComponentProps<typeof SharedDialog>) {
  const ref = useRef<HTMLDialogElement>(null);
  const heading = useId();
  useLayoutEffect(() => {
    const dialog = ref.current;
    if (open) dialog?.showModal();
    else dialog?.close();
  }, [open]);
  return (
    <dialog ref={ref} aria-labelledby={heading} onCancel={onClose}
      className="m-auto max-h-[90dvh] w-[94vw] overflow-y-auto rounded-2xl bg-surface p-5 text-ink shadow-dialog backdrop:bg-black/50"
      style={{ maxWidth: width }}>
      {open && <div className="flex flex-col gap-4">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h2 id={heading} className="text-xl font-bold">{title}</h2>
            {subtitle && <p className="text-sm text-muted">{subtitle}</p>}
          </div>
          <button aria-label="Close dialog" onClick={onClose}><X size={20} /></button>
        </div>
        {children}
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-line pt-4">{footer}</div>}
      </div>}
    </dialog>
  );
}
