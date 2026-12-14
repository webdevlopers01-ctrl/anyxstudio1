"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck, ShoppingBag, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { LoginButton } from "@/components/login-button";
import { createClient } from "@/lib/supabase/client";

export default function Login() {
  const [checking, setChecking] = useState(true);
  const [email, setEmail] = useState<string | null>(null);
  useEffect(() => {
    let active = true;
    const withTimeout = <T,>(promise: PromiseLike<T>, ms: number): Promise<T> =>
      Promise.race<T>([
        Promise.resolve(promise),
        new Promise<T>((_, reject) => window.setTimeout(() => reject(new Error("Authentication check timed out")), ms)),
      ]);
    (async () => {
      try {
        const client = createClient();
        const { data: { session } } = await withTimeout(client.auth.getSession(), 7000);
        const user = session?.user;
        if (user) {
          const { data: profile } = await withTimeout(
            client.from("profiles").select("role").eq("id", user.id).maybeSingle(),
            5000,
          );
          if (!active) return;
          if (["owner", "admin", "manager", "store_manager", "support"].includes(profile?.role || "")) {
            window.location.replace("/admin");
            return;
          }
          if (["artist", "designer", "vfx_artist"].includes(profile?.role || "")) {
            window.location.replace("/artist");
            return;
          }
        }
        if (active) setEmail(user?.email || null);
      } catch (error) {
        console.warn("Customer sign-in check could not complete; showing sign-in options.", error);
        if (active) setEmail(null);
      } finally {
        if (active) setChecking(false);
      }
    })();
    return () => { active = false; };
  }, []);
  if (checking) return <main className="customer-login-shell"><span className="customer-login-loading">Checking your customer account…</span></main>;
  if (email) return <main className="customer-login-shell"><div className="customer-login-grid" aria-hidden="true"/><section className="customer-login-card"><Link href="/" className="customer-login-brand">ANYX <span>STUDIO</span></Link><span className="section-label">CUSTOMER ACCESS</span><h1>You&apos;re already<br/><em>signed in.</em></h1><p>Signed in as <strong>{email}</strong>. Continue to your workspace or choose another Google account.</p><Link href="/customer" className="anyx-google-login">Open my workspace <ArrowRight size={16}/></Link><LoginButton next="/customer" label="Use a different Google account" switchAccount/><small><ShieldCheck size={14}/> Your customer data stays linked to the selected Google account.</small></section></main>;
  return <main className="customer-login-shell"><div className="customer-login-grid" aria-hidden="true"/><section className="customer-login-card"><Link href="/" className="customer-login-brand">ANYX <span>STUDIO</span></Link><span className="section-label">CUSTOMER ACCESS</span><h1>Your creative<br/><em>workspace.</em></h1><p>Sign in to track custom projects, orders, downloads and saved assets—all in one place.</p><LoginButton next="/customer" label="Continue with Google"/><small><ShieldCheck size={14}/> Secure sign-in for ANYX customers.</small><div className="customer-login-links"><Link href="/shop"><ShoppingBag size={15}/> Visit shop</Link><Link href="/contact"><Sparkles size={15}/> Start a project <ArrowRight size={15}/></Link></div></section></main>;
}
