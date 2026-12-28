"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { apiGet } from "@/lib/api";

const WorkspaceContext = createContext(null);
const STORAGE_KEY = "pulsecore.division";

export default function WorkspaceProvider({ children }) {
  const [organization, setOrganization] = useState(null);
  const [divisions, setDivisions] = useState([]);
  const [storedSlug, setStoredSlug] = useState("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    try {
      setStoredSlug(localStorage.getItem(STORAGE_KEY) || "all");
    } catch {
      // Storage is unavailable; keep "all".
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const options = { signal: controller.signal };

    async function load() {
      setLoading(true);
      setError("");

      try {
        const [organizations, divisionData] = await Promise.all([
          apiGet("/api/v1/organizations", options),
          apiGet("/api/v1/divisions", options),
        ]);

        if (!Array.isArray(organizations) || organizations.length === 0) {
          throw new Error("No organization was found.");
        }
        if (!Array.isArray(divisionData)) {
          throw new Error("Invalid divisions response.");
        }

        setOrganization(organizations[0]);
        setDivisions(divisionData);
      } catch (err) {
        if (err.name !== "AbortError") setError(err.message);
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }

    load();
    return () => controller.abort();
  }, [reloadKey]);

  const selectedDivision =
    divisions.find((division) => division.slug === storedSlug) || null;

  function selectDivision(slug) {
    setStoredSlug(slug);
    try {
      localStorage.setItem(STORAGE_KEY, slug);
    } catch {
      // The selection still works for this visit.
    }
  }

  // Show a saved change everywhere without reloading the workspace.
  function applyDivision(updated) {
    setDivisions((list) =>
      list.map((division) => (division.id === updated.id ? updated : division))
    );
  }

  const value = {
    organization,
    divisions,
    selectedDivision,
    selectedSlug: selectedDivision ? selectedDivision.slug : "all",
    visibleDivisions: selectedDivision ? [selectedDivision] : divisions,
    selectDivision,
    applyOrganization: setOrganization,
    applyDivision,
    loading,
    error,
    retry: () => setReloadKey((key) => key + 1),
  };

  return (
    <WorkspaceContext.Provider value={value}>
      {children}
    </WorkspaceContext.Provider>
  );
}

export function useWorkspace() {
  const context = useContext(WorkspaceContext);
  if (!context) {
    throw new Error("useWorkspace must be used inside WorkspaceProvider");
  }
  return context;
}