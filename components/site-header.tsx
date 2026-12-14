"use client";
import Link from "next/link";
import { BriefcaseBusiness, Home, Images, MessageCircle, ShoppingBag, Sparkles } from "lucide-react";
import { usePathname } from "next/navigation";
import { whatsapp } from "@/lib/utils";
import { useEffect, useState } from "react";

const navigation = [
  ["/", "Home", Home],
  ["/services", "Services", Sparkles],
  ["/portfolio", "Display", Images],
  ["/shop", "Shop", ShoppingBag],
  ["/about", "About", BriefcaseBusiness],
  ["/cart", "Cart", ShoppingBag],
] as const;

export function SiteHeader(){
  const pathname = usePathname();
  const [cartCount, setCartCount] = useState(0);
  useEffect(() => {
    const syncCart = () => { try { setCartCount(JSON.parse(window.localStorage.getItem("anyx-cart") || "[]").length); } catch { setCartCount(0); } };
    syncCart();
    window.addEventListener("storage", syncCart);
    window.addEventListener("anyx-cart-updated", syncCart);
    return () => { window.removeEventListener("storage", syncCart); window.removeEventListener("anyx-cart-updated", syncCart); };
  }, []);
  const number = process.env.NEXT_PUBLIC_WHATSAPP_NUMBER;
  const supportHref = number ? whatsapp("Hello ANYX Studio, I need support.") : "/contact";
  return <nav className="anyx-bottom-dock" aria-label="ANYX primary navigation">
    <div className="anyx-dock-links">{navigation.map(([href,label,Icon]) => {
      const active = pathname === href || (href === "/cart" && pathname.startsWith("/cart"));
      return <Link key={href} href={href} prefetch aria-label={label} title={label} className={active ? "is-active" : ""}><Icon size={19}/><span>{label}{href === "/cart" && cartCount > 0 ? ` (${cartCount})` : ""}</span></Link>;
    })}</div>
    <Link className="anyx-dock-support" href={supportHref} target={number ? "_blank" : undefined} rel={number ? "noreferrer" : undefined}><MessageCircle size={18}/><span>WhatsApp support</span></Link>
  </nav>;
}
