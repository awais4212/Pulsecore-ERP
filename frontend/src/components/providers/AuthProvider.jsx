"use client";

import { createContext, useContext, useEffect, useState } from "react";
import { apiGet } from "@/lib/api";
import { supabase } from "@/lib/supabase";

const AuthContext = createContext(null);

export default function AuthProvider({ children }) {
  // undefined = still checking, null = signed out
  const [session, setSession] = useState(undefined);
  const [user, setUser] = useState(null);
  const [error, setError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const userId = session?.user?.id;

  useEffect(() => {
    setUser(null);
    setError("");
    if (!userId) return;

    const controller = new AbortController();
    apiGet("/api/v1/me", { signal: controller.signal })
      .then(setUser)
      .catch((err) => {
        if (err.name !== "AbortError") setError(err.message);
      });

    return () => controller.abort();
  }, [userId, reloadKey]);

  const value = {
    session,
    user,
    error,
    retry: () => setReloadKey((key) => key + 1),
    signOut: () => supabase.auth.signOut({ scope: "local" }),
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider");
  return context;
}