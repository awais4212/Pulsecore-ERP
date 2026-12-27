"use client";

import { Menu } from "lucide-react";
import DivisionSelector from "@/components/layout/DivisionSelector";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";

export default function Topbar({ onMenuClick }) {
  const { organization } = useWorkspace();

  return (
    <header className="sticky top-0 z-30 flex h-16 items-center justify-between gap-3 border-b border-line bg-white px-4 sm:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          aria-label="Open menu"
          className="rounded-lg p-2 hover:bg-canvas lg:hidden"
          onClick={onMenuClick}
        >
          <Menu size={20} />
        </button>
        <span className="hidden truncate font-semibold sm:block">
          {organization?.name || "PulseCore ERP"}
        </span>
      </div>
      <DivisionSelector />
    </header>
  );
}