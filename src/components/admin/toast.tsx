"use client";

import { useEffect, useState } from "react";
import { CircleCheck } from "lucide-react";

const EVENT = "liveroom-admin-toast";

export function toast(message: string) {
  window.dispatchEvent(new CustomEvent<string>(EVENT, { detail: message }));
}

/** Mount once per page; shows the latest `toast()` message for a few seconds. */
export function Toaster() {
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const onToast = (e: Event) => {
      setMessage((e as CustomEvent<string>).detail);
      clearTimeout(timer);
      timer = setTimeout(() => setMessage(null), 3200);
    };
    window.addEventListener(EVENT, onToast);
    return () => {
      window.removeEventListener(EVENT, onToast);
      clearTimeout(timer);
    };
  }, []);

  if (!message) return null;
  return (
    <div
      role="status"
      className="fixed right-6 bottom-6 z-50 flex max-w-[420px] items-center gap-2.5 rounded-control bg-ink px-4 py-3 text-[13px] font-semibold text-white shadow-dialog"
    >
      <CircleCheck className="size-4 shrink-0 text-primary-strong" strokeWidth={2} />
      {message}
    </div>
  );
}
