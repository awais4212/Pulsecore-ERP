"use client";

import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import EditableRecord from "@/components/ui/EditableRecord";
import PageHeader from "@/components/ui/PageHeader";
import WorkspaceGate from "@/components/ui/WorkspaceGate";
import { apiPut } from "@/lib/api";

const fields = [
  { name: "name", label: "Name", required: true, minLength: 2, maxLength: 180 },
  { name: "legal_name", label: "Legal name", maxLength: 220 },
];

export default function OrganizationPage() {
  const { organization, applyOrganization } = useWorkspace();

  async function save(values) {
    applyOrganization(await apiPut(`/api/v1/organizations/${organization.id}`, values));
  }

  return (
    <>
      <PageHeader title="Organization" description="Company details" />
      <WorkspaceGate>
        {organization && (
          <EditableRecord record={organization} fields={fields} onSave={save} />
        )}
      </WorkspaceGate>
    </>
  );
}