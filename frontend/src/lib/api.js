const API_URL = (
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"
).replace(/\/$/, "");

export async function apiGet(path, { signal } = {}) {
  let response;

  try {
    response = await fetch(`${API_URL}${path}`, { signal });
  } catch (error) {
    if (error.name === "AbortError") throw error;
    throw new Error("Cannot reach the backend. Check that FastAPI is running.");
  }

  if (!response.ok) {
    throw new Error(`Request to ${path} failed (${response.status}).`);
  }

  return response.json();
}