import { supabase } from "@/lib/supabase";

const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/$/, "");

export async function apiGet(path, { signal } = {}) {
  const { data } = await supabase.auth.getSession();
  const token = data.session?.access_token;
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, {
      signal,
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Cannot reach the backend. Check that FastAPI is running.");
  }

  if (!response.ok) {
    const body = await response.json().catch(() => null);
    throw new Error(
      typeof body?.detail === "string"
        ? body.detail
        : `Request to ${path} failed (${response.status}).`
    );
  }

  return response.json();
}