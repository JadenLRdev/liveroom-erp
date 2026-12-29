"use client";

import { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/form";
import { aiSections } from "@/lib/mock/admin";
import { cn } from "@/lib/utils";
import { toast } from "./toast";

export function RegenerateButton() {
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!busy) return;
    const t = setTimeout(() => {
      setBusy(false);
      toast("Report regenerated from aggregated KPIs - output passed schema validation");
    }, 1600);
    return () => clearTimeout(t);
  }, [busy]);

  return (
    <Button onClick={() => setBusy(true)} disabled={busy}>
      <RefreshCw className={cn("size-4 text-primary", busy && "animate-spin")} strokeWidth={1.9} />
      {busy ? "Generating..." : "Regenerate"}
    </Button>
  );
}

export function ReportSectionToggles() {
  const [state, setState] = useState<Record<string, boolean>>(() => Object.fromEntries(aiSections.map((s) => [s.key, s.on])));
  return (
    <div className="flex flex-col gap-3">
      {aiSections.map((s) => (
        <div key={s.key} className="flex items-center justify-between gap-3">
          <span className="text-[13px] font-medium text-ink-2">{s.label}</span>
          <Switch
            checked={state[s.key] ?? false}
            onChange={(v) => {
              setState((cur) => ({ ...cur, [s.key]: v }));
              toast(`${s.label} ${v ? "included in" : "removed from"} next month's report`);
            }}
          />
        </div>
      ))}
    </div>
  );
}
