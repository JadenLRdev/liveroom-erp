"use client";

import { Check, Download, FileText, Plus, RefreshCw, Send } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "./toast";

const icons = { download: Download, file: FileText, plus: Plus, refresh: RefreshCw, send: Send, check: Check };

/** Button for mock actions that only confirm with a toast; usable from server pages (icon by name). */
export function ToastButton({
  message,
  icon,
  variant,
  size,
  className,
  children,
}: {
  message: string;
  icon?: keyof typeof icons;
  variant?: "primary" | "secondary" | "soft" | "ghost" | "link";
  size?: "md" | "sm" | "lg" | "icon";
  className?: string;
  children?: React.ReactNode;
}) {
  return (
    <Button variant={variant} size={size} icon={icon ? icons[icon] : undefined} className={className} onClick={() => toast(message)}>
      {children}
    </Button>
  );
}
