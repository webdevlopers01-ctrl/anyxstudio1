"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type AnyxRole = "owner" | "admin" | "manager" | "store_manager" | "support" | "artist" | "designer" | "vfx_artist" | "customer" | null;
type AuthRoleState = { role: AnyxRole; ready: boolean; userId: string | null };
const AuthRoleContext = createContext<AuthRoleState>({ role: null, ready: false, userId: null });

export const staffRoles = new Set<Exclude<AnyxRole, null | "customer">>(["owner", "admin", "manager", "store_manager", "support", "artist", "designer", "vfx_artist"]);
export const adminRoles = new Set<Exclude<AnyxRole, null | "customer">>(["owner", "admin", "manager", "store_manager", "support"]);
export const creativeRoles = new Set<Exclude<AnyxRole, null | "customer">>(["artist", "designer", "vfx_artist"]);

export function AuthRoleProvider({ children }: { children: React.ReactNode }) {
  const client = useMemo(() => createClient(), []);
  const [state, setState] = useState<AuthRoleState>({ role: null, ready: false, userId: null });

  useEffect(() => {
    let active = true;
    const withTimeout = <T,>(promise: PromiseLike<T>, ms: number): Promise<T> =>
      Promise.race<T>([
        Promise.resolve(promise),
        new Promise<T>((_, reject) => window.setTimeout(() => reject(new Error("Authentication check timed out")), ms)),
      ]);
    const load = async (knownUserId?: string) => {
      const id = knownUserId || (await withTimeout(client.auth.getSession(), 7000)).data.session?.user?.id || null;
      if (!id) { if (active) setState({ role: null, ready: true, userId: null }); return; }
      const { data } = await withTimeout(client.from("profiles").select("role").eq("id", id).maybeSingle(), 5000);
      if (active) setState({ role: (data?.role as AnyxRole) || "customer", ready: true, userId: id });
    };
    load().catch(() => active && setState({ role: null, ready: true, userId: null }));
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => load(session?.user?.id));
    return () => { active = false; subscription.unsubscribe(); };
  }, [client]);

  return <AuthRoleContext.Provider value={state}>{children}</AuthRoleContext.Provider>;
}

export function useAuthRole() { return useContext(AuthRoleContext); }
