import type { LucideIcon } from "lucide-react";
import { Package, Shield, SquareKanban, Users, Wallet } from "lucide-react";
import type { NotificationModule } from "@/lib/mock/notifications";

export const moduleIcons: Record<NotificationModule, LucideIcon> = {
  Finance: Wallet,
  CRM: Users,
  Projects: SquareKanban,
  Inventory: Package,
  Admin: Shield,
};
