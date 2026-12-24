"use client";

import Link from "next/link";
import { ArrowUpRight, Download, Heart, LogOut, Package, UserRound, CheckCircle2, XCircle, IndianRupee } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Order = { id: string; amount: number | string; status: string; created_at: string; order_items?: { product_name: string; quantity: number }[] };
type Wishlist = { id: string; product_id: string; products?: { name: string; category: string; price: number | string } | null };
type Request = { id: string; service: string; game: string | null; status: string; created_at: string; requirements: string; deadline: string | null; quoted_price: number | string | null; quote_message: string | null; quoted_at: string | null; responded_at: string | null };
type DownloadAsset = { id: string; name: string; file_path: string | null };

export default function Customer() {
  const supabase = useMemo(() => createClient(), []);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("Customer");
  const [orders, setOrders] = useState<Order[]>([]);
  const [wishlist, setWishlist] = useState<Wishlist[]>([]);
  const [requests, setRequests] = useState<Request[]>([]);
  const [respondingRequestId, setRespondingRequestId] = useState<string | null>(null);
  const [requestActionMessage, setRequestActionMessage] = useState("");
  const [requestActionError, setRequestActionError] = useState("");
  const [downloads, setDownloads] = useState<DownloadAsset[]>([]);
  const load = async () => {
    const { data: { session } } = await supabase.auth.getSession(); const user = session?.user;
    if (!user) { location.href = "/login"; return; }
    const { data: profile } = await supabase.from("profiles").select("full_name,role").eq("id", user.id).maybeSingle();
    if (!profile?.role) { location.replace("/"); return; }
    const role = profile.role;
    if (role !== "customer") { location.href = ["artist", "designer", "vfx_artist"].includes(role) ? "/artist" : "/admin"; return; }
    setName(profile?.full_name || user.user_metadata?.full_name || user.email?.split("@")[0] || "Customer");
    const [ordersResult, wishlistResult, requestsResult, ownedItemsResult, checkoutInventoryResult] = await Promise.all([
      supabase.from("orders").select("id,amount,status,created_at,order_items(product_name,quantity)").eq("customer_id", user.id).order("created_at", { ascending: false }),
      supabase.from("wishlists").select("id,product_id,products(name,category,price)").eq("customer_id", user.id).order("created_at", { ascending: false }),
      supabase.from("project_requests").select("id,service,game,status,created_at,requirements,deadline,quoted_price,quote_message,quoted_at,responded_at").eq("customer_id", user.id).order("created_at", { ascending: false }),
      supabase.from("order_items").select("product_id,product_name,orders!inner(customer_id,status)").eq("orders.customer_id", user.id),
      supabase.from("anyx_customer_inventory").select("product_id").eq("customer_id", user.id)
    ]);
    const ownedProductIds = [...((ownedItemsResult.data || []) as any[]).filter(item => ["paid", "delivered"].includes(item.orders?.status)).map(item => item.product_id), ...((checkoutInventoryResult.data || []) as any[]).map(item => item.product_id)];
    const { data: ownedAssets } = ownedProductIds.length ? await supabase.from("product_items").select("id,name,file_path").in("product_id", [...new Set(ownedProductIds)]) : { data: [] as any[] }; const downloadableAssets = await Promise.all(((ownedAssets || []) as DownloadAsset[]).map(async asset => { if (!asset.file_path) return asset; const { data } = await supabase.storage.from("product-downloads").createSignedUrl(asset.file_path, 300); return { ...asset, file_path: data?.signedUrl || null }; }));
    setOrders((ordersResult.data as unknown as Order[]) || []); setWishlist((wishlistResult.data as unknown as Wishlist[]) || []); setRequests((requestsResult.data as unknown as Request[]) || []); setDownloads(downloadableAssets); setLoading(false);
  };
  useEffect(() => { load().catch(() => { location.replace("/"); }); }, [supabase]);
  const respondToQuote = async (requestId: string, accept: boolean) => {
    setRespondingRequestId(requestId); setRequestActionMessage(""); setRequestActionError("");
    const { error } = await supabase.rpc("respond_to_project_quote", { target_request_id: requestId, accept_quote: accept });
    if (error) setRequestActionError(error.message || "Your response could not be saved.");
    else {
      setRequestActionMessage(accept ? "Quotation accepted. The ANYX team will follow up with payment and production details." : "Quotation declined.");
      await load();
    }
    setRespondingRequestId(null);
  };
  const removeWishlist = async (id: string) => { await supabase.from("wishlists").delete().eq("id", id); setWishlist(items => items.filter(item => item.id !== id)); };
  if (loading) return <main className="customer-shell grid place-items-center min-h-[60vh]">Loading your workspace…</main>;
  return <main className="customer-shell"><div className="container py-8"><header className="customer-head"><div><span className="section-label">Customer dashboard</span><h1>Welcome, {name}.</h1><p>Your live ANYX orders, requests, downloads and wishlist.</p></div><div className="flex gap-2"><button className="btn btn-secondary" onClick={async () => { await supabase.auth.signOut({ scope: "local" }); location.replace("/"); }}><LogOut size={15} /> Logout</button><Link href="/contact" className="btn btn-primary">Start a project <ArrowUpRight size={16} /></Link></div></header>
    <div className="customer-layout"><aside className="customer-nav"><a href="#inventory" className="is-active"><UserRound size={16} /> Inventory</a><a href="#pending-orders"><Package size={16} /> Pending orders</a><a href="#purchased-assets"><Download size={16} /> Purchased assets</a><a href="#my-products"><Heart size={16} /> My products ({wishlist.length})</a></aside><section>
      <div id="inventory" className="customer-cards"><div><span>Active requests</span><b>{requests.filter(item => !["completed", "rejected"].includes(item.status)).length}</b><small>Live project requests</small></div><div><span>Orders</span><b>{orders.length}</b><small>Linked to your account</small></div><div><span>Downloads</span><b>{downloads.length}</b><small>Paid assets</small></div></div>
      <article id="pending-orders" className="customer-project customer-custom-orders">
        <div className="flex justify-between gap-5 items-start"><div><span className="section-label">Custom order updates</span><h2>{requests.length ? "Your project requests" : "No custom orders yet"}</h2><p>{requests.length ? "Track your request and review any price offered by ANYX Studio." : "Place a custom order and the team will review it here."}</p></div><span className="project-status">{requests.length} request{requests.length === 1 ? "" : "s"}</span></div>
        {requestActionError && <p className="customer-quote-error">{requestActionError}</p>}
        {requestActionMessage && <p className="customer-quote-success"><CheckCircle2 size={16}/>{requestActionMessage}</p>}
        {requests.length ? <div className="customer-custom-order-list">{requests.slice(0, 6).map(item => <div className="customer-custom-order-card" key={item.id}>
          <div className="customer-custom-order-head"><div><b>{item.service}</b><span>{item.game || "General"} · {new Date(item.created_at).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" })}</span></div><strong className={"customer-request-status status-" + item.status}>{item.status.replace(/_/g, " ")}</strong></div>
          <p className="customer-request-brief">{item.requirements}</p>
          {item.status === "quoted" && <div className="customer-quote-offer"><div><span><IndianRupee size={15}/> Studio quotation</span><b>₹{Number(item.quoted_price || 0).toLocaleString("en-IN")}</b></div>{item.quote_message && <p>{item.quote_message}</p>}<div className="customer-quote-actions"><button type="button" disabled={respondingRequestId === item.id} onClick={() => void respondToQuote(item.id, true)}><CheckCircle2 size={15}/>{respondingRequestId === item.id ? "Saving…" : "Accept price"}</button><button type="button" className="decline" disabled={respondingRequestId === item.id} onClick={() => void respondToQuote(item.id, false)}><XCircle size={15}/>Decline</button></div></div>}
          {item.status === "accepted" && <p className="customer-quote-result"><CheckCircle2 size={15}/> You accepted this price. The ANYX team will follow up with payment and production details.</p>}
          {item.status === "declined" && <p className="customer-quote-result is-muted">You declined this quotation.</p>}
          {item.status === "rejected" && <p className="customer-quote-result is-muted">This request was declined by the studio.{item.quote_message ? " " + item.quote_message : ""}</p>}
          {["requested", "reviewing"].includes(item.status) && <p className="customer-quote-pending"><span/> Your request is being reviewed. The studio will send a price here.</p>}
        </div>)}</div> : <Link href="/contact" className="btn btn-secondary mt-6">Create custom order</Link>}
      </article>
      <div className="customer-sections"><article id="purchased-assets"><h2><Download size={18} /> Purchased assets</h2>{downloads.length ? <div className="customer-list">{downloads.slice(0, 6).map(asset => <span key={asset.id}>{asset.name} {asset.file_path ? <a href={asset.file_path} target="_blank" rel="noreferrer"><b>Download</b></a> : <b>Preparing</b>}</span>)}</div> : <p>Purchased assets unlock here after an order is marked paid or delivered.</p>}</article><article id="my-products"><h2><Heart size={18} /> My products</h2>{wishlist.length ? <div className="customer-list">{wishlist.slice(0, 4).map(item => <span key={item.id}>{item.products?.name || "Saved asset"} <button onClick={() => removeWishlist(item.id)}><b>Remove</b></button></span>)}</div> : <p>Save assets from the shop to see them here.</p>}<Link href="/shop" className="btn btn-secondary text-xs mt-5">Browse shop</Link></article></div>
    </section></div></div></main>;
}
