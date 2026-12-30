"use client";

import { useState } from "react";

const inputClass = "w-full rounded-lg border border-line bg-white px-3 py-2";

export default function UserForm({ user, isSelf, divisions, roles, onSave, onCancel }) {
  const isNew = !user;
  const [email, setEmail] = useState(user?.email || "");
  const [fullName, setFullName] = useState(user?.full_name || "");
  const [isActive, setIsActive] = useState(user?.is_active ?? true);
  const [isOrgAdmin, setIsOrgAdmin] = useState(user?.is_org_admin ?? false);
  // { divisionId: roleId }
  const [access, setAccess] = useState(() =>
    Object.fromEntries((user?.access || []).map((a) => [a.division_id, a.role_id]))
  );
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    const data = {
      full_name: fullName,
      is_org_admin: isOrgAdmin,
      access: Object.entries(access)
        .filter(([, roleId]) => roleId)
        .map(([divisionId, roleId]) => ({ division_id: divisionId, role_id: roleId })),
    };

    try {
      await onSave(isNew ? { ...data, email } : { ...data, is_active: isActive });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 max-w-2xl rounded-xl border border-line bg-white p-5">
      <h2 className="mb-4 text-lg font-semibold">{isNew ? "Add user" : "Edit user"}</h2>

      <label className="mb-4 block">
        <span className="mb-1 block font-medium">Email</span>
        <input
          type="email"
          required
          disabled={!isNew}
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className={`${inputClass} disabled:bg-canvas disabled:text-muted`}
        />
        {isNew && (
          <span className="mt-1 block text-xs text-muted">
            Create this login in Supabase first.
          </span>
        )}
      </label>

      <label className="mb-4 block">
        <span className="mb-1 block font-medium">Full name</span>
        <input
          required
          minLength={2}
          maxLength={180}
          value={fullName}
          onChange={(event) => setFullName(event.target.value)}
          className={inputClass}
        />
      </label>

      <label className="mb-2 flex items-center gap-2 font-medium">
        <input
          type="checkbox"
          className="size-4"
          checked={isOrgAdmin}
          disabled={isSelf}
          onChange={(event) => setIsOrgAdmin(event.target.checked)}
        />
        Organization admin (all divisions)
      </label>

      {!isNew && (
        <label className="mb-2 flex items-center gap-2 font-medium">
          <input
            type="checkbox"
            className="size-4"
            checked={isActive}
            disabled={isSelf}
            onChange={(event) => setIsActive(event.target.checked)}
          />
          Active
        </label>
      )}

      {!isOrgAdmin && (
        <fieldset className="mt-4">
          <legend className="mb-2 font-medium">Division access</legend>
          {divisions.map((division) => (
            <label key={division.id} className="mb-2 flex items-center justify-between gap-3">
              <span>{division.name}</span>
              <select
                value={access[division.id] || ""}
                onChange={(event) =>
                  setAccess((current) => ({ ...current, [division.id]: event.target.value }))
                }
                className="w-48 rounded-lg border border-line bg-white px-3 py-2"
              >
                <option value="">No access</option>
                {roles.map((role) => (
                  <option key={role.id} value={role.id}>
                    {role.name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </fieldset>
      )}

      {error && (
        <p role="alert" className="mt-4 text-red-700">
          {error}
        </p>
      )}

      <div className="mt-5 flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-accent-strong px-4 py-2 font-medium text-white disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save"}
        </button>
        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
          className="rounded-lg border border-line px-4 py-2"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}