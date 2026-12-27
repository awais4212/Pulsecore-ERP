"use client";

import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import DivisionList from "@/components/ui/DivisionList";
import PageHeader from "@/components/ui/PageHeader";
import WorkspaceGate from "@/components/ui/WorkspaceGate";

export default function DivisionsPage() {
  const { visibleDivisions } = useWorkspace();

  return (
    <>
      <PageHeader title="Divisions" description="Business divisions of the organization" />
      <WorkspaceGate>
        <DivisionList divisions={visibleDivisions} />
      </WorkspaceGate>
    </>
  );
}