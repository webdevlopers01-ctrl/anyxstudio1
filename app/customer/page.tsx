"use client";

import Link from "next/link";
import { ArrowUpRight, Download, Heart, LogOut, Package, UserRound } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Order = { id: string; amount: number | string; status: string; created_at: string; order_items?: { product_name: string; quantity: number }[] };
type Wishlist = { id: string; product_id: string; products?: { name: string; category: string; price: number | string } | null };
type Request = { id: string; service: string; game: string | null; status: string; created_at: string };
type DownloadAsset = { id: string; name: string; file_path: string | null };

export default function Customer() {
  const supabase = useMemo(() => createClient(), []);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("Customer");
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<Wishlist[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);
  const [downloads, setDownloads] = useState<DownloadAsset[]>([]);
  const load = async () => {
    const { data: { session } } = await supabase.auth.getSession(); const user = session?.user;
    if (!user) { location.href = "/login"; return; }
    const { data: profile } = await supabase.from("profiles").select("full_name,role").eq("id", user.id).maybeSingle();
    const role = profile?.role || "customer";
    if (role !== "customer") { location.href = ["artist", "designer", "vfx_artist"].includes(role) ? "/artist" : "/admin"; return; }
    setName(profile?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "Customer");
    const [ordersResult, wishlistResult, requestsResult, ownedItemsResult] = await Promise.all([
      supabase.from("orders").select("id,amount,status,created_at,order_items(product_name,quantity)").eq("customer_id", user.id).order("created_at", { ascending: false }),
      supabase.from("wishlists").select("id,product_id,products(name,category,price)").eq("customer_id", user.id).order("created_at", { ascending: false }),
      supabase.from("project_requests").select("id,service,game,status,created_at").eq("customer_id", user.id).order("created_at", { ascending: false }),
      supabase.from("order_items").select("product_id,product_name,orders!inner(customer_id,status)").eq("orders.customer_id", user.id)
    ]);
    const ownedProductIds = ((ownedItemsResult.data || []) as any[]).filter(item => ["paid", "delivered"].includes(item.orders?.status)).map(item => item.product_id);
    const { data: ownedAssets } = ownedProductIds.length ? await supabase.from("product_items").select("id,name,file_path").in("product_id", [...new Set(ownedProductIds)]) : { data: [] as any[] };
    setOrders((ordersResult.data as unknown as Order[]) || []); setWishlist((wishlistResult.data as unknown as Wishlist[]) || []); setRequests((requestsResult.data as unknown as Request[]) || []); setDownloads((ownedAssets as DownloadAsset[]) || []); setLoading(false);
  };
  useEffect(() => {
    const fallback = window.setTimeout(() => setLoading(false), 4500);
    load().catch(() => setLoading(false)).finally(() => window.clearTimeout(fallback));
    return () => window.clearTimeout(fallback);
  }, [supabase]);
  const removeWishlist = async (id: string) => { await supabase.from("wishlists").delete().eq("id", id); setWishlist(items => items.filter(item => item.id !== id)); };
  if (loading) return <main className="customer-shell grid place-items-center min-h-[60vh]">Loading your workspace…</main>;
  return <main className="customer-shell"><div className="container py-8"><header className="customer-head"><div><span className="section-label">Customer dashboard</span><h1>Welcome, {name}.</h1><p>Your live ANYX orders, requests, downloads and wishlist.</p></div><div className="flex gap-2"><button className="btn btn-secondary" onClick={async () => { await supabase.auth.signOut(); location.href = "/"; }}><LogOut size={15} /> Logout</button><Link href="/contact" className="btn btn-primary">Start a project <ArrowUpRight size={16} /></Link></div></header>
    <div className="customer-layout"><aside className="customer-nav"><a href="#inventory" className="is-active"><UserRound size={16} /> Inventory</a><a href="#pending-orders"><Package size={16} /> Pending orders</a><a href="#purchased-assets"><Download size={16} /> Purchased assets</a><a href="#my-products"><Heart size={16} /> My products ({wishlist.length})</a></aside><section>
      <div id="inventory" className="customer-cards"><div><span>Active requests</span><b>{requests.filter(item => !["completed", "rejected"].includes(item.status)).length}</b><small>Live project requests</small></div><div><span>Orders</span><b>{orders.length}</b><small>Linked to your account</small></div><div><span>Downloads</span><b>{downloads.length}</b><small>Paid assets</small></div></div>
      <article id="pending-orders" className="customer-project"><div className="flex justify-between gap-5 items-start"><div><span className="section-label">Pending orders</span><h2>{requests.length ? "Your latest requests" : "No custom orders yet"}</h2><p>{requests.length ? `${requests[0].service} · ${requests[0].game || "General"}` : "Place a custom order and the team will review it here."}</p></div><span className="project-status">{requests[0]?.status || "ready"}</span></div>{requests.length ? <div className="customer-list mt-6">{requests.slice(0, 4).map(item => <span key={item.id}>{item.service} <b>{item.status}</b></span>)}</div> : <Link href="/contact" className="btn btn-secondary mt-6">Create custom order</Link>}</article>
      <div className="customer-sections"><article id="purchased-assets"><h2><Download size={18} /> Purchased assets</h2>{downloads.length ? <div className="customer-list">{downloads.slice(0, 6).map(asset => <span key={asset.id}>{asset.name} {asset.file_path ? <a href={asset.file_path} target="_blank" rel="noreferrer"><b>Download</b></a> : <b>Preparing</b>}</span>)}</div> : <p>Purchased assets unlock here after an order is marked paid or delivered.</p>}</article><article id="my-products"><h2><Heart size={18} /> My products</h2>{wishlist.length ? <div className="customer-list">{wishlist.slice(0, 4).map(item => <span key={item.id}>{item.products?.name || "Saved asset"} <button onClick={() => removeWishlist(item.id)}><b>Remove</b></button></span>)}</div> : <p>Save assets from the shop to see them here.</p>}<Link href="/shop" className="btn btn-secondary text-xs mt-5">Browse shop</Link></article></div>
    </section></div></div></main>;
}
