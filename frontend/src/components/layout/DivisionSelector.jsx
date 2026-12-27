"use client";

import { useWorkspace } from "@/components/providers/WorkspaceProvider";

export default function DivisionSelector() {
  const { divisions, selectedSlug, selectDivision, loading } = useWorkspace();

  return (
    <select
      aria-label="Division"
      value={selectedSlug}
      onChange={(event) => selectDivision(event.target.value)}
      disabled={loading}
      className="h-10 max-w-56 rounded-lg border border-line bg-white px-3 text-sm"
    >
      <option value="all">All divisions</option>
      {divisions.map((division) => (
        <option key={division.id} value={division.slug}>
          {division.name}
        </option>
      ))}
    </select>
  );
}