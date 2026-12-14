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
    const load = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      if (!user) return;
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
      if (adminRoles.has(profile?.role || "")) setHref("/admin");
      else if (creativeRoles.has(profile?.role || "")) setHref("/artist");
    };
    load();
  }, [supabase]);

  if (!href || pathname === href) return null;
  return <Link className="panel-shortcut" href={href}><LayoutDashboard size={18}/><span>Panel</span></Link>;
}
