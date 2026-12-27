const hidden = ["id", "organization_id", "created_at", "updated_at"];

export default function DetailList({ record }) {
  return (
    <dl className="divide-y divide-line rounded-xl border border-line bg-white">
      {Object.entries(record || {})
        .filter(([key]) => !hidden.includes(key))
        .map(([key, value]) => (
          <div key={key} className="grid gap-1 p-4 sm:grid-cols-3">
            <dt className="capitalize text-muted">{key.replaceAll("_", " ")}</dt>
            <dd className="break-words font-medium sm:col-span-2">
              {typeof value === "boolean" ? (value ? "Yes" : "No") : String(value ?? "—")}
            </dd>
          </div>
        ))}
    </dl>
  );
}