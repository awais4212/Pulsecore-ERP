"use client";

import { useState } from "react";
import { Search } from "lucide-react";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import DivisionList from "@/components/ui/DivisionList";
import PageHeader from "@/components/ui/PageHeader";
import WorkspaceGate from "@/components/ui/WorkspaceGate";

export default function DivisionsPage() {
  const { visibleDivisions } = useWorkspace();
  const [query, setQuery] = useState("");

  const term = query.trim().toLowerCase();
  const results = visibleDivisions.filter((division) =>
    `${division.name} ${division.description || ""}`.toLowerCase().includes(term)
  );

  return (
    <>
      <PageHeader title="Divisions" description="Business divisions of the organization" />
      <WorkspaceGate>
        <label className="mb-4 flex h-10 max-w-sm items-center gap-2 rounded-lg border border-line bg-white px-3">
          <Search size={16} className="text-muted" />
          <input
            type="search"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search divisions"
            aria-label="Search divisions"
            className="w-full bg-transparent outline-none"
          />
        </label>
        <DivisionList
          divisions={results}
          emptyMessage={term ? `No divisions match "${query.trim()}".` : undefined}
        />
      </WorkspaceGate>
    </>
  );
}