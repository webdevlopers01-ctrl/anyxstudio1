"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const pages: Record<string, [string, string]> = {
  "/": ["Gaming Creative Studio", "Gaming posters, GFX, VFX, motion and stream assets by ANYX Studio."],
  "/services": ["Creative Services", "Explore gaming posters, GFX, VFX, stream assets and esports creative services."],
  "/portfolio": ["Portfolio", "Explore recent gaming creative work by ANYX Studio."],
  "/shop": ["Asset Shop", "Browse digital GFX, VFX, overlays, templates and creative packs."],
  "/about": ["About", "Learn about the gaming creative team behind ANYX Studio."],
  "/contact": ["Start a Project", "Send ANYX Studio your brief, deadline and reference files."],
  "/login": ["Customer Login", "Sign in to access your ANYX Studio customer workspace."],
};

export function RouteMeta() {
  const path = usePathname();
  useEffect(() => {
    const [title, description] = pages[path] || ["Page not found", "The requested ANYX Studio page could not be found."];
    document.title = `${title} | ANYX Studio`;
    let tag = document.querySelector('meta[name="description"]');
    if (!tag) { tag = document.createElement("meta"); tag.setAttribute("name", "description"); document.head.appendChild(tag); }
    tag.setAttribute("content", description);
  }, [path]);
  return null;
}
