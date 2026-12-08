"use client";

import Link from "next/link";
import { ArrowRight, ShieldCheck, ShoppingBag, Sparkles } from "lucide-react";
import { useEffect, useState } from "react";
import { LoginButton } from "@/components/login-button";
import { createClient } from "@/lib/supabase/client";

export default function Login() {
  const [checking, setChecking] = useState(true);
  useEffect(() => { createClient().auth.getUser().then(({ data: { user } }) => { if (user) window.location.replace("/customer"); else setChecking(false); }); }, []);
  if (checking) return <main className="customer-login-shell"><span className="customer-login-loading">Checking your customer account…</span></main>;
  return <main className="customer-login-shell"><div className="customer-login-grid" aria-hidden="true"/><section className="customer-login-card"><Link href="/" className="customer-login-brand">ANYX <span>STUDIO</span></Link><span className="section-label">CUSTOMER ACCESS</span><h1>Your creative<br/><em>workspace.</em></h1><p>Sign in to track custom projects, orders, downloads and saved assets—all in one place.</p><LoginButton next="/customer" label="Continue with Google"/><small><ShieldCheck size={14}/> Secure sign-in for ANYX customers.</small><div className="customer-login-links"><Link href="/shop"><ShoppingBag size={15}/> Visit shop</Link><Link href="/contact"><Sparkles size={15}/> Start a project <ArrowRight size={15}/></Link></div></section></main>;
}
