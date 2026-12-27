export default function DivisionList({ divisions }) {
  if (divisions.length === 0) {
    return (
      <p className="rounded-xl border border-line bg-white p-5 text-muted">
        No divisions found.
      </p>
    );
  }

  return (
    <ul className="divide-y divide-line rounded-xl border border-line bg-white">
      {divisions.map((division) => (
        <li key={division.id} className="flex items-center justify-between gap-4 p-4">
          <div>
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
        </li>
      ))}
    </ul>
  );
}