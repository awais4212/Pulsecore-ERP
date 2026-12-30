"use client";

import { useEffect, useState } from "react";
import { Search, UserPlus } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useWorkspace } from "@/components/providers/WorkspaceProvider";
import PageHeader from "@/components/ui/PageHeader";
import WorkspaceGate from "@/components/ui/WorkspaceGate";
import UserForm from "@/components/users/UserForm";
import { apiGet, apiPost, apiPut } from "@/lib/api";

export default function UsersPage() {
  const { user: currentUser } = useAuth();
  const { divisions, selectedDivision } = useWorkspace();
  const [users, setUsers] = useState(null);
  const [roles, setRoles] = useState([]);
  const [editing, setEditing] = useState(null); // null, "new" or a user
  const [query, setQuery] = useState("");
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);
  const isAdmin = currentUser?.is_org_admin;

  useEffect(() => {
    if (!isAdmin) return;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    setError("");

    Promise.all([apiGet("/api/v1/users", options), apiGet("/api/v1/roles", options)])
      .then(([userData, roleData]) => {
        setUsers(userData);
        setRoles(roleData.filter((role) => role.name !== "Organization Admin"));
      })
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      });

    return () => controller.abort();
  }, [isAdmin, reloadKey]);

  async function save(data) {
    if (editing === "new") await apiPost("/api/v1/users", data);
    else await apiPut(`/api/v1/users/${editing.id}`, data);
    setEditing(null);
    setReloadKey((key) => key + 1);
  }

  function describeAccess(user) {
    if (user.is_org_admin) return "Organization admin";

    const parts = user.access.map((entry) => {
      const division = divisions.find((d) => d.id === entry.division_id);
      const role = roles.find((r) => r.id === entry.role_id);
      return `${division?.name || "Division"}: ${role?.name || "Role"}`;
    });
    return parts.join(" · ") || "No division access";
  }

  const term = query.trim().toLowerCase();
  const results = (users || []).filter(
    (user) =>
      `${user.full_name} ${user.email}`.toLowerCase().includes(term) &&
      (!selectedDivision ||
        user.is_org_admin ||
        user.access.some((entry) => entry.division_id === selectedDivision.id))
  );

  if (!isAdmin) {
    return (
      <>
        <PageHeader title="Users" />
        <p className="text-muted">Only organization admins can manage users.</p>
      </>
    );
  }

  return (
    <>
      <PageHeader title="Users" description="Who can use the ERP, and where" />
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
          <UserForm
            key={editing === "new" ? "new" : editing.id}
            user={editing === "new" ? null : editing}
            isSelf={editing !== "new" && editing.id === currentUser.id}
            divisions={divisions}
            roles={roles}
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
                placeholder="Search users"
                aria-label="Search users"
                className="w-full bg-transparent outline-none"
              />
            </label>
            <button
              onClick={() => setEditing("new")}
              disabled={!users}
              className="flex items-center gap-2 rounded-lg bg-accent-strong px-4 py-2 font-medium text-white disabled:opacity-60"
            >
              <UserPlus size={16} />
              Add user
            </button>
          </div>
        )}

        {!users ? (
          !error && <p role="status" className="text-muted">Loading users...</p>
        ) : results.length === 0 ? (
          <p className="rounded-xl border border-line bg-white p-5 text-muted">No users found.</p>
        ) : (
          <ul className="divide-y divide-line rounded-xl border border-line bg-white">
            {results.map((user) => (
              <li key={user.id} className="flex flex-wrap items-center gap-3 p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-semibold">{user.full_name}</p>
                  <p className="break-words text-xs text-muted">{user.email}</p>
                  <p className="mt-1 text-xs">{describeAccess(user)}</p>
                </div>
                <span
                  className={`rounded-full px-3 py-1 text-xs font-medium ${
                    user.is_active ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
                  }`}
                >
                  {user.is_active ? "Active" : "Inactive"}
                </span>
                <button
                  onClick={() => setEditing(user)}
                  className="rounded-lg border border-line px-3 py-1.5 hover:bg-canvas"
                >
                  Edit
                </button>
              </li>
            ))}
          </ul>
        )}
      </WorkspaceGate>
    </>
  );
}