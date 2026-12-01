"use client";
import Link from "next/link";
import { BriefcaseBusiness, Home, Images, MessageCircle, ShoppingBag, Sparkles } from "lucide-react";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { whatsapp } from "@/lib/utils";

const navigation = [
  ["/", "Home", Home],
  ["/services", "Services", Sparkles],
  ["/portfolio", "Work", Images],
  ["/#drops", "Shop", ShoppingBag],
  ["/about", "About", BriefcaseBusiness],
] as const;

export function SiteHeader(){
  const pathname = usePathname();
  const [hash, setHash] = useState("");
  useEffect(() => {
    const syncHash = () => setHash(window.location.hash);
    syncHash();
    window.addEventListener("hashchange", syncHash);
    return () => window.removeEventListener("hashchange", syncHash);
  }, []);
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  const supportHref = number ? whatsapp("Hello ANYX Studio, I need support.") : "/contact";
  return <nav className="anyx-bottom-dock" aria-label="ANYX primary navigation">
    <div className="anyx-dock-links">{navigation.map(([href,label,Icon]) => {
      const active = href === "/#drops" ? pathname === "/" && hash === "#drops" : href === "/" ? pathname === "/" && hash !== "#drops" : pathname === href;
      return <Link key={href} href={href} prefetch aria-label={label} title={label} className={active ? "is-active" : ""}><Icon size={19}/><span>{label}</span></Link>;
    })}</div>
    <Link className="anyx-dock-support" href={supportHref} target={number ? "_blank" : undefined} rel={number ? "noreferrer" : undefined}><MessageCircle size={18}/><span>WhatsApp support</span></Link>
  </nav>;
}
