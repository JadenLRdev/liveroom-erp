"use client";

import { createContext, useContext, useState } from "react";
import { AtSign, Check } from "lucide-react";
import { ModuleTag } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Switch } from "@/components/ui/form";
import { Tabs } from "@/components/ui/interactive";
import { IconTile } from "@/components/ui/misc";
import { cn } from "@/lib/utils";
import {
  deliveryPreferences,
  notificationGroups,
  notifications as seed,
  type AppNotification,
  type NotificationKind,
} from "@/lib/mock/notifications";
import { moduleIcons } from "./module-icons";

type Ctx = {
  items: AppNotification[];
  markAllRead: () => void;
  markRead: (id: string) => void;
};

const NotificationsContext = createContext<Ctx | null>(null);

function useNotifications() {
  const ctx = useContext(NotificationsContext);
  if (!ctx) throw new Error("useNotifications must be used inside <NotificationsProvider>");
  return ctx;
}

export function NotificationsProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState(seed);
  const markAllRead = () => setItems((prev) => prev.map((n) => ({ ...n, unread: false })));
  const markRead = (id: string) => setItems((prev) => prev.map((n) => (n.id === id ? { ...n, unread: false } : n)));
  return <NotificationsContext.Provider value={{ items, markAllRead, markRead }}>{children}</NotificationsContext.Provider>;
}

export function MarkAllReadButton() {
  const { items, markAllRead } = useNotifications();
  const unread = items.filter((n) => n.unread).length;
  return (
    <Button icon={Check} onClick={markAllRead} disabled={unread === 0}>
      Mark all as read
    </Button>
  );
}

const tabs: { label: string; value: "all" | NotificationKind }[] = [
  { label: "All", value: "all" },
  { label: "Approvals", value: "approval" },
  { label: "Alerts", value: "alert" },
  { label: "Mentions", value: "mention" },
];

export function NotificationFeed({ aside }: { aside: React.ReactNode }) {
  const { items, markRead } = useNotifications();
  const [tab, setTab] = useState<string>("all");
  const visible = tab === "all" ? items : items.filter((n) => n.kind === tab);

  return (
    <>
      <Tabs
        value={tab}
        onChange={setTab}
        items={tabs.map((t) => ({
          label: t.label,
          value: t.value,
          count: t.value === "all" ? items.length : items.filter((n) => n.kind === t.value).length,
        }))}
      />

      <div className="grid grid-cols-[1fr_330px] items-start gap-5">
        <Card className="gap-0 px-[21px] pt-2 pb-1">
          {notificationGroups.map((group) => {
            const groupItems = visible.filter((n) => n.group === group);
            if (groupItems.length === 0) return null;
            return (
              <section key={group} className="flex flex-col">
                <h4 className="pt-3.5 pb-1 text-[11px] font-semibold tracking-[0.06em] text-muted uppercase">{group}</h4>
                {groupItems.map((n) => (
                  <NotificationItem key={n.id} n={n} onOpen={() => markRead(n.id)} />
                ))}
              </section>
            );
          })}
          {visible.length === 0 && <p className="py-10 text-center text-sm text-muted">No notifications here.</p>}
        </Card>

        <div className="flex flex-col gap-5">{aside}</div>
      </div>
    </>
  );
}

function NotificationItem({ n, onOpen }: { n: AppNotification; onOpen: () => void }) {
  const icon = n.kind === "mention" ? AtSign : moduleIcons[n.module];
  return (
    <div className="flex items-start gap-3.5 border-b border-line py-3.5 last:border-b-0">
      <IconTile icon={icon} size={38} />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <div className="flex items-center gap-2">
          <span className={cn("text-sm text-ink", n.unread ? "font-bold" : "font-semibold")}>{n.title}</span>
          <ModuleTag>{n.module}</ModuleTag>
          {n.unread && <span className="size-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
        </div>
        <p className="max-w-[470px] text-[13px] leading-[19px] text-ink-2">{n.description}</p>
      </div>
      <div className="flex shrink-0 flex-col items-end gap-2">
        <span className="text-xs font-medium text-muted">{n.time}</span>
        <Button size="sm" href={n.action.href} onClick={onOpen}>
          {n.action.label}
        </Button>
      </div>
    </div>
  );
}

export function DeliveryCard() {
  const [prefs, setPrefs] = useState(deliveryPreferences);
  return (
    <Card className="gap-3">
      <CardHeader title="Delivery" subtitle="How you receive alerts" className="mb-1" />
      {prefs.map((p) => (
        <div key={p.id} className="flex items-center justify-between gap-3">
          <span className="text-[13px] font-medium text-ink-2">{p.label}</span>
          <Switch
            checked={p.enabled}
            onChange={(v) => setPrefs((prev) => prev.map((x) => (x.id === p.id ? { ...x, enabled: v } : x)))}
          />
        </div>
      ))}
    </Card>
  );
}
