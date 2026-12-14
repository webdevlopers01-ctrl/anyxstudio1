"use client";

import Link from "next/link";
import { ArrowUpRight, ChevronDown, ChevronUp, Download, LayoutDashboard, LogIn, PackageCheck, ShoppingBag } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

export function CustomerHomeActions() {
  const client = useMemo(() => createClient(), []);
  const [customer, setCustomer] = useState<boolean | null>(null);

  useEffect(() => {
    const load = async (user?: { id: string } | null) => { const currentUser = user === undefined ? (await client.auth.getSession()).data.session?.user : user; if (!currentUser) { setCustomer(false); return; } setCustomer(true); const { data } = await client.from("profiles").select("role").eq("id", currentUser.id).maybeSingle(); if (data?.role && data.role !== "customer") setCustomer(false); };
    load(); const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => load(session?.user || null)); return () => subscription.unsubscribe();
  }, [client]);

  if (customer === null) return <div className="anyx-ref-hero-actions" aria-hidden="true" />;
  if (!customer) return <div className="anyx-ref-hero-actions"><Link href="/contact" className="anyx-ref-primary">Start a project <ArrowUpRight size={17}/></Link><Link href="/login" className="anyx-ref-text-link"><LogIn size={16}/> Customer login</Link></div>;

  return <div className="anyx-ref-hero-actions"><Link href="/contact" className="anyx-ref-primary">Custom order <ArrowUpRight size={17}/></Link><Link href="/customer" className="anyx-ref-text-link"><LayoutDashboard size={16}/> My workspace</Link></div>;
}

export function CustomerQuickControls() {
  const client = useMemo(() => createClient(), []);
  const [customer, setCustomer] = useState(false);
  const [open, setOpen] = useState(false);
  useEffect(() => {
    const load = async (user?: { id: string } | null) => { const currentUser = user === undefined ? (await client.auth.getSession()).data.session?.user : user; if (!currentUser) { setCustomer(false); return; } setCustomer(true); const { data } = await client.from("profiles").select("role").eq("id", currentUser.id).maybeSingle(); if (data?.role && data.role !== "customer") setCustomer(false); };
    load(); const { data: { subscription } } = client.auth.onAuthStateChange((_event, session) => load(session?.user || null)); return () => subscription.unsubscribe();
  }, [client]);
  if (!customer) return null;
  return <aside className={`customer-home-controls ${open ? "mobile-open" : ""}`} aria-label="Customer shortcuts"><button type="button" className="customer-controls-trigger" aria-expanded={open} onClick={() => setOpen(value => !value)}><LayoutDashboard size={16}/><span>Your ANYX</span>{open ? <ChevronDown size={16}/> : <ChevronUp size={16}/>}</button><span>YOUR ANYX</span><Link href="/customer#inventory"><ShoppingBag size={15}/> Inventory</Link><Link href="/customer#pending-orders"><PackageCheck size={15}/> Pending orders</Link><Link href="/customer#purchased-assets"><Download size={15}/> Purchased assets</Link><Link href="/customer#my-products"><LayoutDashboard size={15}/> My products</Link></aside>;
}
