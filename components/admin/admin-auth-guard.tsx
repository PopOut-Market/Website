"use client";

import {
  getAdminAuthBrowserClient,
  isAdminAuthConfigured,
} from "@/lib/supabase/admin-auth-browser-client";

import { useRouter } from "next/navigation";
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

type AdminAuthCtx = {
  identity: string;
  logout: () => Promise<void>;
};

const Ctx = createContext<AdminAuthCtx | null>(null);

export function useAdminAuth(): AdminAuthCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useAdminAuth must be used inside AdminAuthGuard");
  return ctx;
}

export function AdminAuthGuard({ children }: { children: ReactNode }) {
  const router = useRouter();
  const configured = useMemo(() => isAdminAuthConfigured(), []);
  const [identity, setIdentity] = useState<string | null>(null);
  const [checking, setChecking] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    if (!configured) {
      setChecking(false);
      return;
    }

    const sb = getAdminAuthBrowserClient();
    let currentToken: string | undefined;
    let pending: AbortController | undefined;
    let verifiedId: string | undefined;

    // Bind the probe to this exact session. A late response from a previous
    // account must neither restore its dashboard nor sign out the next account.
    const { data: sub } = sb.auth.onAuthStateChange((_, session) => {
      if (session && currentToken === session.access_token) return;
      pending?.abort();
      currentToken = session?.access_token;
      if (!session || verifiedId !== session.user.id) {
        verifiedId = undefined;
        setIdentity(null);
        setChecking(true);
      }
      if (!session) {
        router.replace("/admin-super/admin-login");
        return;
      }

      const controller = new AbortController();
      pending = controller;
      const { signal } = controller;
      const verify = async () => {
        const request = new AbortController();
        const timeout = window.setTimeout(() => request.abort(), 15000);
        signal.addEventListener("abort", () => request.abort(), { once: true });
        try {
          const res = await fetch("/api/admin/me", {
            headers: { Authorization: `Bearer ${session.access_token}` },
            cache: "no-store",
            signal: request.signal,
          });
          if (signal.aborted) return;
          if (res.status === 401 || res.status === 403) {
            setIdentity(null);
            setChecking(true);
            await sb.auth.signOut({ scope: "local" }).catch(() => {});
            if (!signal.aborted) router.replace("/admin-super/admin-login");
            return;
          }
          if (!res.ok) throw new Error();
          const me = await res.json();
          if (signal.aborted) return;
          if (me.userId !== session.user.id) {
            verifiedId = undefined;
            throw new Error();
          }
          verifiedId = me.userId;
          setIdentity(me.phone ?? session.user.email ?? me.userId);
          setAuthError(null);
        } catch {
          // Keep same-user drafts through transient refresh failures. Every API
          // request still revalidates access. Explicit denials always close it.
          if (signal.aborted || verifiedId === session.user.id) return;
          verifiedId = undefined;
          currentToken = undefined;
          setIdentity(null);
          setAuthError("Could not verify access. Please try again.");
        } finally {
          window.clearTimeout(timeout);
        }
        setChecking(false);
      };
      void verify();
    });

    return () => {
      pending?.abort();
      sub.subscription.unsubscribe();
    };
  }, [configured, router]);

  const logout = useCallback(async () => {
    if (!configured) return;
    // scope: "local" clears only this browser's session/storage. The default
    // (scope: "global") would delete every session on the account server-side,
    // logging the admin out of the PopOut mobile app on their phone too.
    await getAdminAuthBrowserClient().auth.signOut({ scope: "local" });
    router.replace("/admin-super/admin-login");
    router.refresh();
  }, [configured, router]);

  if (checking) {
    return (
      <div className="flex min-h-dvh items-center justify-center bg-slate-50">
        <p className="text-sm text-slate-500">Verifying session...</p>
      </div>
    );
  }

  // Verification could not complete, but the session was NOT thrown away.
  if (authError && !identity) {
    return (
      <div className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-slate-50 px-6 text-center">
        <p className="max-w-sm text-sm text-slate-600">{authError}</p>
        <button
          type="button"
          onClick={() => window.location.reload()}
          className="rounded-xl bg-pop-selected px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-slate-700"
        >
          Try again
        </button>
      </div>
    );
  }

  if (!identity) return null;

  return <Ctx.Provider value={{ identity, logout }}>{children}</Ctx.Provider>;
}
