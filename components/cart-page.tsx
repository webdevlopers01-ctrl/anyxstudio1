"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2 } from "lucide-react";

type Product = { id: string; name: string; description: string | null; category: string; price: number | string; cover_image_url?: string | null };

export function CartPage({ products }: { products: Product[] }) {
  const [ids, setIds] = useState<string[]>([]);
  const [ready, setReady] = useState(false);
  const [notice, setNotice] = useState("");

  useEffect(() => {
    try { setIds(JSON.parse(window.localStorage.getItem("anyx-cart") || "[]")); }
    catch { window.localStorage.removeItem("anyx-cart"); }
    setReady(true);
    const sync = () => {
      try { setIds(JSON.parse(window.localStorage.getItem("anyx-cart") || "[]")); }
      catch { setIds([]); }
    };
    window.addEventListener("storage", sync);
    window.addEventListener("anyx-cart-updated", sync);
    return () => { window.removeEventListener("storage", sync); window.removeEventListener("anyx-cart-updated", sync); };
  }, []);

  const items = useMemo(() => ids.map(id => products.find(p => p.id === id)).filter((p): p is Product => Boolean(p)), [ids, products]);
  const total = items.reduce((sum, p) => sum + Number(p.price), 0);
  const save = (next: string[]) => {
    setIds(next);
    window.localStorage.setItem("anyx-cart", JSON.stringify(next));
    window.dispatchEvent(new Event("anyx-cart-updated"));
  };
  const checkout = async () => {
    setNotice("");
    try {
      const client = (await import("@/lib/supabase/client")).createClient();
      const { data: { user } } = await client.auth.getUser();
      if (!user) { window.location.href = "/login?redirectTo=%2Fcart"; return; }
      const { error } = await client.rpc("create_anyx_order_with_items", { items: items.map(p => ({ product_id: p.id, quantity: 1 })) });
      if (error) setNotice(error.message);
      else { save([]); setNotice("Order request created. The ANYX team will confirm delivery shortly."); }
    } catch { setNotice("Unable to place the order right now. Please try again."); }
  };

  return <main className="anyx-cart-page"><div className="container">
    <div className="anyx-cart-page-head"><span>YOUR SELECTION</span><h1>Shopping Cart</h1><p>Review your selected ANYX products before checkout.</p></div>
    {!ready ? <p>Loading your cart…</p> : items.length ? <>
      <div className="anyx-cart-page-layout"><section className="anyx-cart-page-list">{items.map(p => <article className="anyx-cart-page-item" key={p.id}>
        <div className="anyx-cart-page-image">{p.cover_image_url ? <img src={p.cover_image_url} alt={p.name}/> : <b>ANYX</b>}</div>
        <div className="anyx-cart-page-copy"><span>{p.category}</span><h2>{p.name}</h2><p>{p.description || "Gaming creative asset pack."}</p><strong>₹{Number(p.price).toLocaleString("en-IN")}</strong></div>
        <button type="button" className="anyx-cart-remove" onClick={() => save(ids.filter(id => id !== p.id))} aria-label={`Remove ${p.name}`}><Trash2 size={18}/><span>Remove</span></button>
      </article>)}</section>
      <aside className="anyx-cart-summary"><span>ORDER SUMMARY</span><div><span>Items ({items.length})</span><b>₹{total.toLocaleString("en-IN")}</b></div><div className="anyx-cart-total"><span>Total</span><b>₹{total.toLocaleString("en-IN")}</b></div><button type="button" onClick={() => void checkout()}>Continue to checkout <ArrowRight size={17}/></button><small>Our team will contact you to confirm digital delivery.</small></aside></div>
    </> : <div className="anyx-cart-page-empty"><ShoppingBag size={36}/><h2>Your cart is empty</h2><p>Add a product from the shop and it will appear here.</p><Link href="/shop">Explore Shop <ArrowRight size={16}/></Link></div>}
    {notice && <p className="anyx-cart-page-notice" role="status">{notice}</p>}
  </div></main>;
}
