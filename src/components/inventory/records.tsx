import { Card, CardHeader } from "@/components/ui/card";
import { StatRow } from "@/components/ui/misc";

export function Facts({ title, rows }: {
  title: string;
  rows: [string, React.ReactNode][];
}) {
  return (
    <Card>
      <CardHeader title={title} />
      {rows.map(([label, value]) => value != null && value !== "" &&
        <StatRow key={label} label={label} value={value} />
      )}
    </Card>
  );
}
