"use client";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function InventoryError({ retry }: { retry: () => void }) {
  return (
    <Card className="items-start">
      <h1 role="alert" className="text-xl font-bold text-ink">Could not load inventory</h1>
      <Button onClick={retry}>Try again</Button>
    </Card>
  );
}
