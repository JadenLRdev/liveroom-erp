import { SearchX } from "lucide-react";
import { StatusPage } from "@/components/layout/status-page";
import { Button } from "@/components/ui/button";

/** Shown inside the app layout when a page calls notFound(), for example an unknown deal or client. */
export default function AppNotFound() {
  return (
    <StatusPage icon={SearchX} code="404" title="Record not found" message="This record doesn't exist, or it may have been removed.">
      <Button variant="primary" href="/dashboard">
        Go to dashboard
      </Button>
    </StatusPage>
  );
}