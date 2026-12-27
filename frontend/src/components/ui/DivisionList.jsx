import Link from "next/link";
import { ChevronRight } from "lucide-react";

export default function DivisionList({ divisions, emptyMessage = "No divisions found." }) {
  if (divisions.length === 0) {
    return (
      <p className="rounded-xl border border-line bg-white p-5 text-muted">
        {emptyMessage}
      </p>
    );
  }

  return (
    <ul className="divide-y divide-line overflow-hidden rounded-xl border border-line bg-white">
      {divisions.map((division) => (
        <li key={division.id}>
          <Link
            href={`/divisions/${division.id}`}
            className="flex items-center gap-4 p-4 transition-colors hover:bg-canvas"
          >
            <div className="min-w-0 flex-1">
              <p className="font-semibold">{division.name}</p>
              <p className="text-xs text-muted">
                {division.description || "Business division"}
              </p>
            </div>
            <span
              className={`rounded-full px-3 py-1 text-xs font-medium ${
                division.is_active
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-slate-100 text-slate-600"
              }`}
            >
              {division.is_active ? "Active" : "Inactive"}
            </span>
            <ChevronRight size={18} className="text-muted" />
          </Link>
        </li>
      ))}
    </ul>
  );
}