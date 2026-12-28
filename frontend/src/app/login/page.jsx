"use client";

import { useState } from "react";
import Image from "next/image";
import { supabase } from "@/lib/supabase";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);

    const { error: signInError } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password,
    });

    if (signInError) {
      setError(signInError.message);
      setSubmitting(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-navy-900 p-4">
      <div className="w-full max-w-sm">
        <Image
          src="/pulsecore_logo.webp"
          alt="PulseCore Technologies"
          width={240}
          height={72}
          priority
          className="mx-auto h-18 w-60 object-contain"
        />
        <p className="mb-6 mt-2 text-center text-xs font-semibold tracking-[0.3em] text-accent">
          ERP
        </p>

        <form onSubmit={handleSubmit} className="rounded-xl bg-white p-6">
          <h1 className="mb-5 text-xl font-bold">Sign in</h1>

          <label className="mb-4 block">
            <span className="mb-1 block font-medium">Email</span>
            <input
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="h-10 w-full rounded-lg border border-line px-3"
            />
          </label>

          <label className="mb-4 block">
            <span className="mb-1 block font-medium">Password</span>
            <input
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="h-10 w-full rounded-lg border border-line px-3"
            />
          </label>

          {error && (
            <p role="alert" className="mb-4 text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="h-10 w-full rounded-lg bg-accent-strong font-semibold text-white disabled:opacity-60"
          >
            {submitting ? "Signing in..." : "Sign in"}
          </button>
        </form>
      </div>
    </main>
  );
}