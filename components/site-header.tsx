"use client";
import Link from "next/link";
import { BriefcaseBusiness, Home, Images, MessageCircle, ShoppingBag, Sparkles } from "lucide-react";
import { usePathname } from "next/navigation";
import { whatsapp } from "@/lib/utils";

const navigation = [
  ["/", "Home", Home],
  ["/services", "Services", Sparkles],
  ["/portfolio", "Display", Images],
  ["/shop", "Shop", ShoppingBag],
  ["/about", "About", BriefcaseBusiness],
] as const;

export function SiteHeader(){
  const pathname = usePathname();
  const supportHref = whatsapp("Hello ANYX Studio, I need support.");
  return <nav className="anyx-bottom-dock" aria-label="ANYX primary navigation">
    <div className="anyx-dock-links">{navigation.map(([href,label,Icon]) => {
      const active = pathname === href;
      return <Link key={href} href={href} prefetch aria-label={label} title={label} className={active ? "is-active" : ""}><Icon size={19}/><span>{label}</span></Link>;
    })}</div>
    <Link className="anyx-dock-support" href={supportHref} target="_blank" rel="noreferrer"><MessageCircle size={18}/><span>WhatsApp support</span></Link>
  </nav>;
}
