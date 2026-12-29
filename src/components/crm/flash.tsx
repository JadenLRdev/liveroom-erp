"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { CircleAlert, CircleCheck } from "lucide-react";
import { errorMessage } from "@/lib/api-client";

type Tone = "success" | "error";

/** Transient message shown bottom-right; returns the element, a trigger and an error helper. */
export function useFlash(duration = 2600) {
  const [message, setMessage] = useState<{ text: string; tone: Tone } | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const flash = useCallback(
    (msg: string, tone: Tone = "success") => {
      setMessage({ text: msg, tone });
      if (timer.current) clearTimeout(timer.current);
      timer.current = setTimeout(() => setMessage(null), tone === "error" ? duration * 2 : duration);
    },
    [duration],
  );

  const fail = useCallback((err: unknown) => flash(errorMessage(err), "error"), [flash]);

  useEffect(() => () => {
    if (timer.current) clearTimeout(timer.current);
  }, []);

  const Icon = message?.tone === "error" ? CircleAlert : CircleCheck;
  const node = message ? (
    <div
      role={message.tone === "error" ? "alert" : "status"}
      className="fixed right-6 bottom-6 z-[60] flex max-w-[480px] items-center gap-2.5 rounded-control bg-ink px-4 py-3 text-[13px] font-semibold text-white shadow-dialog print:hidden"
    >
      <Icon className={message.tone === "error" ? "size-4 shrink-0 text-danger" : "size-4 shrink-0 text-primary-strong"} strokeWidth={2} />
      {message.text}
    </div>
  ) : null;

  return { node, flash, fail };
}
