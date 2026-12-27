import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Select } from "@/components/ui/form";

export function Filters({ label, query, onSearch, options, status, onFilter }: {
  label: string;
  query: string;
  onSearch: (value: string) => void;
  options: string[];
  status: string;
  onFilter: (value: string) => void;
}) {
  return (
    <div className="grid items-center gap-3 md:grid-cols-[minmax(0,1fr)_auto_auto]">
      <Input type="search" icon={Search} aria-label={label} placeholder={label}
        value={query} onChange={event => onSearch(event.target.value)} />
      <Select aria-label="Filter by status" options={options} value={status}
        onChange={event => onFilter(event.target.value)} />
      <Button onClick={() => { onSearch(""); onFilter(options[0]); }}>Clear filters</Button>
    </div>
  );
}
