"use client";

import { useEffect } from "react";
import { RotateCcw, TriangleAlert } from "lucide-react";
import { StatusPage } from "@/components/layout/status-page";
import { Button } from "@/components/ui/button";

/** Shown inside the app layout when a page crashes while loading, instead of a blank or broken screen. */
export default function AppError({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <StatusPage
      icon={TriangleAlert}
      code={error.digest ? `Error reference: ${error.digest}` : "Error"}
      title="Something went wrong"
      message="This page couldn't be loaded. Please try again, or go back to the dashboard."
    >
      <Button variant="primary" icon={RotateCcw} onClick={() => reset()}>
        Try again
      </Button>
      <Button href="/dashboard">Go to dashboard</Button>
    </StatusPage>
  );
}