export default function StatCard({ label, value, hint, icon: Icon }) {
  return (
    <article className="rounded-xl border border-line bg-white p-5">
      <div className="flex items-center justify-between text-muted">
        <span>{label}</span>
        <Icon size={18} className="text-accent-strong" />
      </div>
      <p className="mt-3 text-2xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-muted">{hint}</p>
    </article>
  );
}