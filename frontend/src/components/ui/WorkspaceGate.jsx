"use client";

import { useWorkspace } from "@/components/providers/WorkspaceProvider";

export default function WorkspaceGate({ children }) {
  const { loading, error, retry } = useWorkspace();

  if (loading) {
    return <p role="status" className="text-muted">Loading workspace...</p>;
  }

  if (error) {
    return (
      <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">
        <p>{error}</p>
        <button onClick={retry} className="mt-3 rounded-lg bg-red-700 px-4 py-2 text-white">
          Retry
        </button>
      </div>
    );
  }

  return children;
}