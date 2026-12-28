"use client";

import { useState } from "react";
import { Pencil } from "lucide-react";
import { useAuth } from "@/components/providers/AuthProvider";
import DetailList from "@/components/ui/DetailList";

const inputClass = "w-full rounded-lg border border-line bg-white px-3 py-2";

export default function EditableRecord({ record, fields, onSave }) {
  const { user } = useAuth();
  const [values, setValues] = useState(null); // null = not editing
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [saved, setSaved] = useState(false);

  function startEditing() {
    setValues(
      Object.fromEntries(
        fields.map((field) => [
          field.name,
          record[field.name] ?? (field.type === "checkbox" ? false : ""),
        ])
      )
    );
    setError("");
    setSaved(false);
  }

  function setValue(name, value) {
    setValues((current) => ({ ...current, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setSaving(true);
    setError("");

    try {
      await onSave(values);
      setValues(null);
      setSaved(true);
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  if (!values) {
    return (
      <>
        <div className="mb-3 flex items-center justify-between gap-3">
          <p role="status" className="text-emerald-700">
            {saved ? "Changes saved." : ""}
          </p>
          {user?.is_org_admin && (
            <button
              onClick={startEditing}
              className="flex items-center gap-2 rounded-lg bg-accent-strong px-4 py-2 font-medium text-white"
            >
              <Pencil size={16} />
              Edit
            </button>
          )}
        </div>
        <DetailList record={record} />
      </>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-2xl rounded-xl border border-line bg-white p-5">
      {fields.map(({ name, label, type = "text", ...inputProps }) =>
        type === "checkbox" ? (
          <label key={name} className="mb-4 flex items-center gap-2 font-medium">
            <input
              type="checkbox"
              checked={values[name]}
              onChange={(event) => setValue(name, event.target.checked)}
              className="size-4"
            />
            {label}
          </label>
        ) : (
          <label key={name} className="mb-4 block">
            <span className="mb-1 block font-medium">{label}</span>
            {type === "textarea" ? (
              <textarea
                rows={3}
                value={values[name]}
                onChange={(event) => setValue(name, event.target.value)}
                className={inputClass}
                {...inputProps}
              />
            ) : (
              <input
                type={type}
                value={values[name]}
                onChange={(event) => setValue(name, event.target.value)}
                className={inputClass}
                {...inputProps}
              />
            )}
          </label>
        )
      )}

      {error && (
        <p role="alert" className="mb-4 text-red-700">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          className="rounded-lg bg-accent-strong px-4 py-2 font-medium text-white disabled:opacity-60"
        >
          {saving ? "Saving..." : "Save changes"}
        </button>
        <button
          type="button"
          onClick={() => setValues(null)}
          disabled={saving}
          className="rounded-lg border border-line px-4 py-2"
        >
          Cancel
        </button>
      </div>
    </form>
  );
}