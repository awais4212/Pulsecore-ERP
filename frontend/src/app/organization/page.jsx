"use client";

import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import DetailList from "@/components/ui/DetailList";
import PageHeader from "@/components/ui/PageHeader";
import WorkspaceGate from "@/components/ui/WorkspaceGate";

export default function OrganizationPage() {
  const { organization } = useWorkspace();

  return (
    <>
      <PageHeader title="Organization" description="Company details" />
      <WorkspaceGate>
        <DetailList record={organization} />
      </WorkspaceGate>
    </>
  );
}