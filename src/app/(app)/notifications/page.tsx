import type { Metadata } from "next";
import Link from "next/link";
import { Settings2 } from "lucide-react";
import { moduleIcons } from "@/components/notifications/module-icons";
import { DeliveryCard, MarkAllReadButton, NotificationFeed, NotificationsProvider } from "@/components/notifications/notification-center";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { IconTile, PageHeader, Progress } from "@/components/ui/misc";
import { notificationModules, notifications } from "@/lib/mock/notifications";

export const metadata: Metadata = { title: "Notifications" };

const moduleHrefs: Record<(typeof notificationModules)[number], string> = {
  Finance: "/finance",
  CRM: "/crm",
  Projects: "/projects",
  Inventory: "/inventory",
  Admin: "/admin/audit-log",
};

export default function NotificationsPage() {
  const byModule = notificationModules.map((m) => ({ module: m, count: notifications.filter((n) => n.module === m).length }));
  const max = Math.max(...byModule.map((m) => m.count));

  return (
    <NotificationsProvider>
      <PageHeader
        breadcrumb="Workspace / Notifications"
        title="Notifications"
        actions={
          <>
            <MarkAllReadButton />
            <Button variant="soft" icon={Settings2} href="/admin/settings">
              Preferences
            </Button>
          </>
        }
      />

      <NotificationFeed
        aside={
          <>
            <Card className="gap-3.5">
              <CardHeader title="By Module" subtitle="Unread items" />
              {byModule.map(({ module, count }) => (
                <Link key={module} href={moduleHrefs[module]} className="group flex items-center justify-between gap-3">
                  <span className="flex items-center gap-2.5 text-[13px] font-semibold text-ink group-hover:text-primary">
                    <IconTile icon={moduleIcons[module]} size={28} />
                    {module}
                  </span>
                  <span className="flex items-center gap-2.5">
                    <Progress value={(count / max) * 90} className="w-[90px]" />
                    <span className="w-2.5 text-right text-[13px] font-bold text-ink tabular-nums">{count}</span>
                  </span>
                </Link>
              ))}
            </Card>
            <DeliveryCard />
          </>
        }
      />
    </NotificationsProvider>
  );
}
