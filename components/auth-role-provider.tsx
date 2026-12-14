"use client";

import { createContext, useContext, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export type AnyxRole = "owner" | "admin" | "manager" | "store_manager" | "support" | "artist" | "designer" | "vfx_artist" | "customer" | null;
type AuthRoleState = { role: AnyxRole; ready: boolean };
const AuthRoleContext = createContext<AuthRoleState>({ role: null, ready: false });

export const staffRoles = new Set<Exclude<AnyxRole, null | "customer">>(["owner", "admin", "manager", "store_manager", "support", "artist", "designer", "vfx_artist"]);
export const adminRoles = new Set<Exclude<AnyxRole, null | "customer">>(["owner", "admin", "manager", "store_manager", "support"]);
export const creativeRoles = new Set<Exclude<AnyxRole, null | "customer">>(["artist", "designer", "vfx_artist"]);

export function AuthRoleProvider({ children }: { children: React.ReactNode }) {
  const client = useMemo(() => createClient(), []);
  const [state, setState] = useState<AuthRoleState>({ role: null, ready: false });

  useEffect(() => {
    let active = true;
    const load = async (userId?: string) => {
      const id = userId || (await client.auth.getSession()).data.session?.user?.id;
      if (!id) { if (active) setState({ role: null, ready: true }); return; }
      const { data } = await client.from("profiles").select("role").eq("id", id).maybeSingle();
      if (active) setState({ role: (data?.role as AnyxRole) || "customer", ready: true });
    };
    load().catch(() => active && setState({ role: null, ready: true }));
    const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => load(session?.user?.id));
    return () => { active = false; subscription.unsubscribe(); };
  }, [client]);

  return <AuthRoleContext.Provider value={state}>{children}</AuthRoleContext.Provider>;
}

export function useAuthRole() { return useContext(AuthRoleContext); }
