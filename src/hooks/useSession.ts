"use client";

import { useQuery } from "@tanstack/react-query";
import { useHydrated } from "./useHydrated";

export type SessionUser = { login: string; name: string | null; avatarUrl: string; htmlUrl: string };

export const SESSION_QUERY_KEY = ["session"] as const;

async function fetchSession(): Promise<SessionUser | null> {
  const r = await fetch("/api/auth/me");
  if (r.status === 401) return null;
  if (!r.ok) throw new Error("session_error");
  return r.json();
}

/** Shared session query. `isGuest` is only true once we know for sure there is no session. */
export function useSession() {
  const hydrated = useHydrated();
  const query = useQuery<SessionUser | null>({
    queryKey: SESSION_QUERY_KEY,
    queryFn: fetchSession,
    staleTime: 0, // Always re-validate session with the server — never serve from cache
  });
  return {
    user: query.data ?? null,
    isLoading: query.isLoading,
    isGuest: hydrated && !query.isLoading && query.data === null,
    hydrated,
  };
}
