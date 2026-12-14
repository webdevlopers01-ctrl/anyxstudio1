"use client";

import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { usePathname } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const adminRoles = new Set(["owner", "admin", "manager", "store_manager", "support"]);
const creativeRoles = new Set(["artist", "designer", "vfx_artist"]);

export function PanelShortcut() {
  const supabase = useMemo(() => createClient(), []);
  const pathname = usePathname();
  const [href, setHref] = useState<string | null>(null);

  useEffect(() => {
    const load = async (user?: { id: string } | null) => {
      const currentUser = user === undefined ? (await supabase.auth.getSession()).data.session?.user : user;
      if (!currentUser) { setHref(null); return; }
      // Show a safe admin shortcut immediately for a signed-in studio account.
      // The profile lookup below refines it for creative roles or hides it for customers.
      setHref("/admin");
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", currentUser.id).maybeSingle();
      if (adminRoles.has(profile?.role || "")) setHref("/admin");
      else if (creativeRoles.has(profile?.role || "")) setHref("/artist");
      else if (profile?.role === "customer") setHref(null);
    };
    load();
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => load(session?.user || null));
    return () => subscription.unsubscribe();
  }, [supabase]);

  if (!href || pathname === href) return null;
  return <Link className="panel-shortcut" href={href}><LayoutDashboard size={18}/><span>Panel</span></Link>;
}
