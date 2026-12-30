"use client";

import { useState } from "react";

const inputClass = "w-full rounded-lg border border-line bg-white px-3 py-2";

const textFields = [
  { name: "name", label: "Name", required: true, minLength: 2, maxLength: 180 },
  { name: "contact_person", label: "Contact person", maxLength: 180 },
  { name: "email", label: "Email", type: "email", maxLength: 255 },
  { name: "phone", label: "Phone", type: "tel", maxLength: 40 },
  { name: "city", label: "City", maxLength: 100 },
  { name: "address", label: "Address", maxLength: 500 },
  { name: "ntn", label: "NTN", maxLength: 30 },
  { name: "strn", label: "STRN", maxLength: 30 },
];

export default function ContactForm({ contact, type, divisions, defaultDivisionId, onSave, onCancel }) {
  const isNew = !contact;
  const [values, setValues] = useState(() => ({
    ...Object.fromEntries(textFields.map((field) => [field.name, contact?.[field.name] || ""])),
    is_client: contact?.is_client ?? type === "client",
    is_supplier: contact?.is_supplier ?? type === "supplier",
    is_active: contact?.is_active ?? true,
    division_id: defaultDivisionId || divisions[0]?.id || "",
  }));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  function set(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    // A record stays in its division, and new records start active.
    const { division_id, is_active, ...fields } = values;

    try {
      await onSave(isNew ? { ...fields, division_id } : { ...fields, is_active });
    } catch (err) {
      setError(err.message);
      setSaving(false);
    }
  }

  function checkbox(name, label) {
    return (
      <label className="flex items-center gap-2 font-medium">
        <input
          type="checkbox"
          className="size-4"
          checked={values[name]}
          onChange={(event) => set(name, event.target.checked)}
        />
        {label}
      </label>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="mb-6 max-w-3xl rounded-xl border border-line bg-white p-5">
      <h2 className="mb-4 text-lg font-semibold">
        {isNew ? `Add ${type}` : `Edit ${type}`}
      </h2>

      <div className="grid gap-4 sm:grid-cols-2">
        {isNew && (
          <label className="block sm:col-span-2">
            <span className="mb-1 block font-medium">Division</span>
            <select
              required
              value={values.division_id}
              onChange={(event) => set("division_id", event.target.value)}
              className={inputClass}
            >
              {divisions.map((division) => (
                <option key={division.id} value={division.id}>
                  {division.name}
                </option>
              ))}
            </select>
          </label>
        )}

        {textFields.map(({ name, label, ...inputProps }) => (
          <label key={name} className="block">
            <span className="mb-1 block font-medium">{label}</span>
            <input
              {...inputProps}
              value={values[name]}
              onChange={(event) => set(name, event.target.value)}
              className={inputClass}
            />
          </label>
        ))}
      </div>

      <div className="mt-4 flex flex-wrap gap-5">
        {checkbox("is_client", "Client")}
        {checkbox("is_supplier", "Supplier")}
        {!isNew && checkbox("is_active", "Active")}
      </div>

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
