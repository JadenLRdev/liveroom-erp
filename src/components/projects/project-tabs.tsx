import { Tabs } from "@/components/ui/interactive";
import { workspaceCounts } from "@/lib/mock/projects";

type TabKey = "Overview" | "Tasks" | "Timesheets" | "Milestones" | "Resources";

export function ProjectTabs({ active, projectId = "prj-031" }: { active: TabKey; projectId?: string }) {
  return (
    <Tabs
      value={active}
      items={[
        { label: "Overview", href: "/projects" },
        { label: "Tasks", count: workspaceCounts.tasks, href: `/projects/${projectId}` },
        { label: "Timesheets", href: "/projects/timesheets" },
        { label: "Milestones", count: workspaceCounts.milestones, href: "/projects/milestones" },
        { label: "Resources", count: workspaceCounts.resources, href: "/projects/resources" },
      ]}
    />
  );
}
