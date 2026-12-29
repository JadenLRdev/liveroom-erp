import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function MissingRecord() {
  return (
    <Card className="items-start">
      <h1 className="text-xl font-bold text-ink">Inventory record not found</h1>
      <Button href="/inventory">Return to inventory</Button>
    </Card>
  );
}
