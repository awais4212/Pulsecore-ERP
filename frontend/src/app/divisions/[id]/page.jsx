"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { apiGet } from "@/lib/api";
import DetailList from "@/components/ui/DetailList";
import PageHeader from "@/components/ui/PageHeader";

export default function DivisionDetailsPage() {
  const { id } = useParams();
  const [division, setDivision] = useState(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setDivision(null);
    setError("");

    apiGet(`/api/v1/divisions/${encodeURIComponent(id)}`, { signal: controller.signal })
      .then(setDivision)
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      });

    return () => controller.abort();
  }, [id, reloadKey]);

  return (
    <>
      <Link href="/divisions" className="mb-4 inline-flex items-center gap-2 text-accent-strong hover:underline">
        <ArrowLeft size={16} />
        All divisions
      </Link>

      <PageHeader title={division?.name || "Division"} description="Division details" />

      {error ? (
        <div role="alert" className="rounded-xl border border-red-200 bg-red-50 p-5 text-red-800">
          <p>{error}</p>
          <button
            onClick={() => setReloadKey((key) => key + 1)}
            className="mt-3 rounded-lg bg-red-700 px-4 py-2 text-white"
          >
            Retry
          </button>
        </div>
      ) : division ? (
        <DetailList record={division} />
      ) : (
        <p role="status" className="text-muted">Loading division...</p>
      )}
    </>
  );
}