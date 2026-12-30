"use client";

import { useEffect, useState } from "react";
import { Plus, Search } from "lucide-react";
import ContactForm from "@/components/contacts/ContactForm";
import { useAuth } from "@/components/providers/AuthProvider";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import PageHeader from "@/components/ui/PageHeader";
import WorkspaceGate from "@/components/ui/WorkspaceGate";
import { apiGet, apiPost, apiPut } from "@/lib/api";

// The backend enforces this too; here it only hides buttons.
const WRITE_ROLES = ["Organization Admin", "Division Manager", "Employee"];

export default function ContactsPage({ type, title }) {
  const { user } = useAuth();
  const { divisions, selectedDivision } = useWorkspace();
  const [contacts, setContacts] = useState(null);
  const [editing, setEditing] = useState(null); // null, "new" or a record
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setError("");

    apiGet(`/api/v1/contacts?type=${type}`, { signal: controller.signal })
      .then(setContacts)
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      });

    return () => controller.abort();
  }, [type, reloadKey]);

  const writableIds = (user?.divisions || [])
    .filter((d) => WRITE_ROLES.includes(d.role))
    .map((d) => d.id);
  const writable = divisions.filter((d) => writableIds.includes(d.id));
  const canAdd = selectedDivision
    ? writableIds.includes(selectedDivision.id)
    : writable.length > 0;

  async function save(data) {
    if (editing === "new") await apiPost("/api/v1/contacts", data);
    else await apiPut(`/api/v1/contacts/${editing.id}`, data);
    setEditing(null);
    setReloadKey((key) => key + 1);
  }

  const term = query.trim().toLowerCase();
  const results = (contacts || []).filter(
    (contact) =>
      (!selectedDivision || contact.division_id === selectedDivision.id) &&
      [contact.name, contact.contact_person, contact.email, contact.phone, contact.city]
        .join(" ")
        .toLowerCase()
        .includes(term)
  );

  return (
    <>
      <PageHeader title={title} description={selectedDivision?.name || "All divisions"} />
      <WorkspaceGate>
        {error && (
          <div role="alert" className="mb-4 rounded-xl border border-red-200 bg-red-50 p-4 text-red-800">
            {error}{" "}
            <button onClick={() => setReloadKey((key) => key + 1)} className="underline">
              Retry
            </button>
          </div>
        )}

        {editing ? (
          <ContactForm
            key={editing === "new" ? "new" : editing.id}
            contact={editing === "new" ? null : editing}
            type={type}
            divisions={writable}
            defaultDivisionId={selectedDivision?.id}
            onSave={save}
            onCancel={() => setEditing(null)}
          />
        ) : (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
            <label className="flex h-10 w-full max-w-sm items-center gap-2 rounded-lg border border-line bg-white px-3">
              <Search size={16} className="text-muted" />
              <input
                type="search"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={`Search ${title.toLowerCase()}`}
                aria-label={`Search ${title.toLowerCase()}`}
                className="w-full bg-transparent outline-none"
              />
            </label>
            {canAdd && (
              <button
                onClick={() => setEditing("new")}
                className="flex items-center gap-2 rounded-lg bg-accent-strong px-4 py-2 font-medium text-white"
              >
                <Plus size={16} />
                Add {type}
              </button>
            )}
          </div>
        )}

        {!contacts ? (
          !error && <p role="status" className="text-muted">Loading {title.toLowerCase()}...</p>
        ) : results.length === 0 ? (
          <p className="rounded-xl border border-line bg-white p-5 text-muted">
            {term ? "Nothing matches your search." : `No ${title.toLowerCase()} yet.`}
          </p>
        ) : (
          <ul className="divide-y divide-line rounded-xl border border-line bg-white">
            {results.map((contact) => (
              <li key={contact.id} className="flex flex-wrap items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{contact.name}</p>
                  <p className="break-words text-xs text-muted">
                    {[contact.contact_person, contact.phone, contact.email, contact.city]
                      .filter(Boolean)
                      .join(" · ") || "No contact details"}
                  </p>
                  <p className="mt-1 text-xs">
                    {divisions.find((d) => d.id === contact.division_id)?.name}
                  </p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    contact.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {contact.is_active ? "Active" : "Inactive"}
                </span>
                {writableIds.includes(contact.division_id) && (
                  <button
                    onClick={() => setEditing(contact)}
                    className="rounded-lg border border-line px-3 py-1.5 hover:bg-canvas"
                  >
                    Edit
                  </button>
                )}
              </li>
            ))}
          </ul>
        )}
      </WorkspaceGate>
    </>
  );
}
