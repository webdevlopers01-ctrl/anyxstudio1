"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, Check, ShoppingBag, LoaderCircle } from "lucide-react";

type Product = { id: string; name: string; description: string | null; category: string; game: string | null; price: number | string; product_type?: "product" | "package"; cover_image_url?: string | null };
type ProductItem = { name: string; sort_order?: number | null };

export function ShopProductPage({ product, related }: { product: Product; related: Product[] }) {
  const [items, setItems] = useState<ProductItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(true);
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [inCart, setInCart] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      try {
        const client = (await import("@/lib/supabase/client")).createClient();
        const { data } = await client.from("product_items_public").select("name,sort_order").eq("product_id", product.id).order("sort_order", { ascending: true });
        if (active) setItems((data || []) as ProductItem[]);
      } finally {
        if (active) setLoadingItems(false);
      }
    })();
    try {
      const cart: string[] = JSON.parse(window.localStorage.getItem("anyx-cart") || "[]");
      setInCart(cart.includes(product.id));
    } catch { /* Ignore an invalid local cart; it will be replaced on next add. */ }
    return () => { active = false; };
  }, [product.id]);

  const addToCart = () => {
    try {
      const cart: string[] = JSON.parse(window.localStorage.getItem("anyx-cart") || "[]");
      if (!cart.includes(product.id)) cart.push(product.id);
      window.localStorage.setItem("anyx-cart", JSON.stringify(cart));
      window.dispatchEvent(new Event("anyx-cart-updated"));
      setInCart(true);
      setNotice("Added to your cart.");
    } catch {
      setNotice("Could not update your cart. Please try again.");
    }
  };

  const buyNow = async () => {
    if (busy) return;
    setBusy(true);
    try {
      const client = (await import("@/lib/supabase/client")).createClient();
      const { data: { user } } = await client.auth.getUser();
      if (!user) {
        window.location.href = "/login?redirectTo=" + encodeURIComponent("/shop/" + product.id);
        return;
      }
      const { error } = await client.rpc("create_anyx_order_with_items", { items: [{ product_id: product.id, quantity: 1 }] });
      if (error) setNotice(error.message);
      else setNotice("Order request created. The ANYX team will confirm delivery shortly.");
    } catch {
      setNotice("Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return <main className="anyx-product-page">
    <div className="container">
      <div className="anyx-product-toplinks"><Link href="/shop" className="anyx-product-back"><ArrowLeft size={16}/> Back to Shop</Link><Link href="/cart" className="anyx-product-cart-link"><ShoppingBag size={16}/> View Cart</Link></div>
      <section className="anyx-product-detail">
        <div className="anyx-product-detail-visual">
          {product.cover_image_url ? <img src={product.cover_image_url} alt={product.name}/> : <div className="anyx-product-placeholder"><span>ANYX STUDIO</span><b>{product.product_type === "package" ? "CREATIVE PACKAGE" : "DIGITAL ASSET"}</b></div>}
        </div>
        <div className="anyx-product-detail-info">
          <div className="anyx-product-eyebrow">{product.category}{product.game ? " · " + product.game : ""}</div>
          <h1>{product.name}</h1>
          <div className="anyx-product-price">₹{Number(product.price).toLocaleString("en-IN")}</div>
          <p className="anyx-product-description">{product.description || "Gaming creative asset pack from ANYX STUDIO."}</p>
          <div className="anyx-product-meta"><span>{product.product_type === "package" ? "Package / Bundle" : "Digital Product"}</span><span><Check size={14}/> Digital delivery</span></div>
          <div className="anyx-product-includes">
            <h2>What's included</h2>
            {loadingItems ? <p className="anyx-product-loading"><LoaderCircle size={16}/> Loading product details...</p> : items.length ? <ul>{items.map((item, i) => <li key={item.name + i}>{item.name}</li>)}</ul> : <p>Product details and included features will be shared by the ANYX team.</p>}
          </div>
          {notice && <p className="anyx-product-notice" role="status">{notice}</p>}
          <div className="anyx-product-actions">
            <button type="button" className="anyx-product-buy" onClick={() => void buyNow()} disabled={busy}>{busy ? "Processing..." : "Buy Now"} <ArrowRight size={17}/></button>
            <button type="button" className="anyx-product-add" onClick={addToCart}><ShoppingBag size={17}/> {inCart ? "Added to Cart" : "Add to Cart"}</button>
          </div>
          <small className="anyx-product-note">Secure order request · Our team will contact you to confirm delivery.</small>
        </div>
      </section>

      {related.length > 0 && <section className="anyx-related-products">
        <div className="anyx-related-heading"><div><span>KEEP EXPLORING</span><h2>More in {product.category}</h2></div><Link href="/shop">View all products <ArrowRight size={15}/></Link></div>
        <div className="anyx-related-grid">{related.map(item => <Link href={"/shop/" + encodeURIComponent(item.id)} className="anyx-related-card" key={item.id}>
          <div className="anyx-related-image">{item.cover_image_url ? <img src={item.cover_image_url} alt={item.name}/> : <span>ANYX<br/>ASSET DROP</span>}</div>
          <div className="anyx-related-copy"><span>{item.category}</span><h3>{item.name}</h3><b>₹{Number(item.price).toLocaleString("en-IN")}</b></div>
        </Link>)}</div>
      </section>}
    </div>
  </main>;
}
