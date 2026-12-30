import { supabase } from "@/lib/supabase";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/$/, "");

async function request(path, { method = "GET", body, signal } = {}) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  const headers = {};

  if (token) headers.Authorization = `Bearer ${token}`;
  if (body) headers["Content-Type"] = "application/json";

  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      method,
      headers,
      signal,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Cannot reach the backend. Check that FastAPI is running.");
  }

  if (!response.ok) {
    const detail = (await response.json().catch(() => null))?.detail;

    if (typeof detail === "string") throw new Error(detail);
    if (Array.isArray(detail)) {
      // Validation errors: name the field that failed.
      throw new Error(detail.map((item) => `${item.loc.at(-1)}: ${item.msg}`).join(". "));
    }
    throw new Error(`Request to ${path} failed (${response.status}).`);
  }

  return response.json();
}

export function apiGet(path, options) {
  return request(path, options);
}

export function apiPut(path, body) {
  return request(path, { method: "PUT", body });
}

export function apiPost(path, body) {
  return request(path, { method: "POST", body });
}