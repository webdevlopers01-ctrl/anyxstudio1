"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ShoppingBag } from "lucide-react";

type Product = { id: string; name: string; description: string | null; category: string; game: string | null; price: number | string; product_type?: "product" | "package"; cover_image_url?: string | null };
type ProductItem = { name: string; sort_order?: number | null };

export function ProductDetail({ product, related, included }: { product: Product; related: Product[]; included: ProductItem[] }) {
  const [cart, setCart] = useState<string[]>([]);
  const [buying, setBuying] = useState(false);
  const [message, setMessage] = useState("");
  useEffect(() => {
    try { const value = localStorage.getItem("anyx-cart"); if (value) setCart(JSON.parse(value)); } catch { localStorage.removeItem("anyx-cart"); }
  }, []);
  const updateCart = (next: string[]) => { setCart(next); localStorage.setItem("anyx-cart", JSON.stringify(next)); };
  const addToCart = () => { if (!cart.includes(product.id)) updateCart([...cart, product.id]); setMessage("Added to your cart."); };
  const buyNow = async () => {
    if (buying) return;
    setBuying(true); setMessage("");
    try {
      const client = (await import("@/lib/supabase/client")).createClient();
      const { data: { user } } = await client.auth.getUser();
      if (!user) { window.location.assign("/login?next=" + encodeURIComponent(window.location.pathname)); return; }
      const { error } = await client.rpc("create_anyx_order_with_items", { items: [{ product_id: product.id, quantity: 1 }] });
      if (error) throw error;
      setMessage("Order request created. The ANYX team will contact you to confirm delivery.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to create order. Please try again."); }
    finally { setBuying(false); }
  };
  return <main className="anyx-product-page">
    <div className="container">
      <Link href="/shop" className="anyx-product-back"><ArrowLeft size={17}/> Back to Shop</Link>
      <section className="anyx-product-page-main">
        <div className="anyx-product-page-visual">
          {product.cover_image_url ? <img src={product.cover_image_url} alt={product.name}/> : <div className="anyx-product-placeholder"><span>ANYX STUDIO</span><b>{product.product_type === "package" ? "CREATIVE PACKAGE" : "DIGITAL ASSET"}</b></div>}
        </div>
        <div className="anyx-product-page-info">
          <div className="anyx-product-eyebrow">{product.category}{product.game ? ` · ${product.game}` : ""}</div>
          <h1>{product.name}</h1>
          <div className="anyx-product-price">₹{Number(product.price).toLocaleString("en-IN")}</div>
          <p className="anyx-product-description">{product.description || "Gaming creative asset pack from ANYX STUDIO."}</p>
          <div className="anyx-product-meta"><span>{product.product_type === "package" ? "Package / Bundle" : "Digital Product"}</span><span><Check size={14}/> Digital delivery</span></div>
          <div className="anyx-product-includes"><h2>What's included</h2>
            {included.length ? <ul>{included.map((item, i) => <li key={item.name + i}>{item.name}</li>)}</ul> : <p>Product details and included features will be shared by the ANYX team.</p>}
          </div>
          <div className="anyx-product-actions">
            <button type="button" className="anyx-product-buy" onClick={() => void buyNow()} disabled={buying}>{buying ? "Processing..." : "Buy Now"} <ArrowRight size={17}/></button>
            <button type="button" className="anyx-product-add" onClick={addToCart}><ShoppingBag size={17}/> {cart.includes(product.id) ? "Added to Cart" : "Add to Cart"}</button>
          </div>
          {message && <p className="anyx-product-feedback" role="status">{message}</p>}
          <small className="anyx-product-note">Secure order request · Our team will contact you to confirm delivery.</small>
        </div>
      </section>
      <section className="anyx-related-products">
        <div className="anyx-related-heading"><div><span>MORE FROM THIS CATEGORY</span><h2>Related Products</h2></div><span>{product.category}</span></div>
        {related.length ? <div className="shop-grid">{related.map(item => <Link href={`/shop/${encodeURIComponent(item.id)}`} className="shop-card" key={item.id}>
          <div className={`shop-cover${item.cover_image_url ? " has-cover-image" : ""}`}>{item.cover_image_url ? <img className="shop-cover-image" src={item.cover_image_url} alt={item.name}/> : <div className="anyx-product-placeholder"><span>ANYX STUDIO</span><b>ASSET DROP</b></div>}</div>
          <div className="p-5"><div className="flex justify-between gap-3"><h3>{item.name}</h3><span className="shop-rating">4.9</span></div><p>{item.description || "Gaming creative asset pack."}</p><div className="flex items-center justify-between mt-5"><b>₹{Number(item.price).toLocaleString("en-IN")}</b><span className="btn btn-secondary text-xs">View details</span></div></div>
        </Link>)}</div> : <p className="anyx-related-empty">More products in this category are coming soon.</p>}
      </section>
    </div>
  </main>;
}
