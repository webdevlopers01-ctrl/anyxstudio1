"use client";
import Link from "next/link";
import { BriefcaseBusiness, Home, Images, LogIn, Menu, MessageCircle, ShoppingBag, Sparkles, X } from "lucide-react";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { whatsapp } from "@/lib/utils";

const navigation = [
  ["/", "Home", Home],
  ["/services", "Services", Sparkles],
  ["/portfolio", "Work", Images],
  ["/shop", "Shop", ShoppingBag],
  ["/about", "About", BriefcaseBusiness],
] as const;

export function SiteHeader(){
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  const supportHref = number ? whatsapp("Hello ANYX Studio, I need support.") : "/contact";
  return <><nav className="anyx-bottom-dock" aria-label="ANYX primary navigation">
    <div className="anyx-dock-links">{navigation.map(([href,label,Icon]) => {
      const active = pathname === href;
      return <Link key={href} href={href} prefetch aria-label={label} title={label} onClick={() => setOpen(false)} className={active ? "is-active" : ""}><Icon size={19}/><span>{label}</span></Link>;
    })}</div>
    <button type="button" className="anyx-mobile-menu" aria-label="Open menu" aria-expanded={open} onClick={() => setOpen(value => !value)}>{open ? <X size={21}/> : <Menu size={21}/>}<span>Menu</span></button>
    <Link className="anyx-dock-support" href={supportHref} target={number ? "_blank" : undefined} rel={number ? "noreferrer" : undefined}><MessageCircle size={18}/><span>WhatsApp support</span></Link>
  </nav>{open && <div className="anyx-mobile-menu-panel" role="dialog" aria-label="Site menu">{navigation.map(([href,label,Icon]) => <Link key={href} href={href} onClick={() => setOpen(false)}><Icon size={18}/>{label}</Link>)}<Link href="/login" onClick={() => setOpen(false)}><LogIn size={18}/>Customer login</Link></div>}</>;
}
