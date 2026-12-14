"use client";

import Link from "next/link";
import { LayoutDashboard } from "lucide-react";
import { usePathname } from "next/navigation";
import { adminRoles, creativeRoles, useAuthRole } from "@/components/auth-role-provider";

export function PanelShortcut() {
  const { role, ready } = useAuthRole();
  const pathname = usePathname();
  const href = role && role !== "customer" && adminRoles.has(role) ? "/admin" : role && role !== "customer" && creativeRoles.has(role) ? "/artist" : null;
  if (!ready || !href || pathname === href) return null;
  return <Link className="panel-shortcut" href={href}><LayoutDashboard size={18}/><span>Panel</span></Link>;
}
