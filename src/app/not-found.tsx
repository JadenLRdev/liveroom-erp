import { SearchX } from "lucide-react";
import { StatusPage } from "@/components/layout/status-page";
import { Button } from "@/components/ui/button";

/** Shown for any address that doesn't exist. Sets its own background and text colour so it stays readable when the OS is in dark mode. */
export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col bg-canvas text-ink">
      <StatusPage icon={SearchX} code="404" title="Page not found" message="The page you're looking for doesn't exist or has been moved.">
        <Button variant="primary" href="/dashboard">
          Go to dashboard
        </Button>
      </StatusPage>
    </main>
  );
}