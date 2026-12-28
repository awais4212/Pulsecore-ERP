"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import AppShell from "@/components/layout/AppShell";
import { useAuth } from "@/components/providers/AuthProvider";
import WorkspaceProvider from "@/components/providers/WorkspaceProvider";

function Status({ children }) {
  return (
    <div className="grid min-h-screen place-items-center p-6 text-center text-muted">
      <div role="status">{children}</div>
    </div>
  );
}

export default function AuthGate({ children }) {
  const { session, user, error, retry, signOut } = useAuth();
  const pathname = usePathname();
  const router = useRouter();
  const isLogin = pathname === "/login";

  useEffect(() => {
    if (session === null && !isLogin) router.replace("/login");
    if (session && isLogin) router.replace("/");
  }, [session, isLogin, router]);

  if (session === undefined) return <Status>Checking your sign-in...</Status>;
  if (!session) return isLogin ? children : <Status>Opening sign-in...</Status>;
  if (isLogin) return <Status>Signing you in...</Status>;

  if (error) {
    return (
      <Status>
        <p className="text-red-700">{error}</p>
        <div className="mt-4 flex justify-center gap-3">
          <button onClick={retry} className="rounded-lg bg-accent-strong px-4 py-2 text-white">
            Retry
          </button>
          <button onClick={signOut} className="rounded-lg border border-line bg-white px-4 py-2">
            Sign out
          </button>
        </div>
      </Status>
    );
  }

  if (!user) return <Status>Loading your workspace...</Status>;

  return (
    <WorkspaceProvider key={user.id}>
      <AppShell>{children}</AppShell>
    </WorkspaceProvider>
  );
}