"use client";

import { Network, Receipt, TrendingUp, Wallet } from "lucide-react";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import DivisionList from "@/components/ui/DivisionList";
import PageHeader from "@/components/ui/PageHeader";
import StatCard from "@/components/ui/StatCard";
import WorkspaceGate from "@/components/ui/WorkspaceGate";

export default function OverviewPage() {
  const { selectedDivision, visibleDivisions } = useWorkspace();

  return (
    <>
      <PageHeader
        title="Overview"
        description={selectedDivision?.name || "All divisions"}
      />
      <WorkspaceGate>
        <div className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <StatCard
            label="Active divisions"
            value={visibleDivisions.filter((d) => d.is_active).length}
            hint="Live data"
            icon={Network}
          />
          <StatCard label="Revenue" value="—" hint="No financial data yet" icon={TrendingUp} />
          <StatCard label="Expenses" value="—" hint="No financial data yet" icon={Receipt} />
          <StatCard label="Outstanding invoices" value="—" hint="No invoice data yet" icon={Wallet} />
        </div>

        <h2 className="mb-3 text-lg font-semibold">Divisions</h2>
        <DivisionList divisions={visibleDivisions} />
      </WorkspaceGate>
    </>
  );
}