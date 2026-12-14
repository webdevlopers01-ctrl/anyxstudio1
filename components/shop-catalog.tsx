"use client";

import { ArrowRight, Heart, Search, ShoppingBag, SlidersHorizontal, Star, X, Check, LoaderCircle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { games, shopCategories } from "@/lib/data";

type Product = { id: string; name: string; description: string | null; category: string; game: string | null; price: number | string; product_type?: "product" | "package"; cover_image_url?: string | null };
type ProductItem = { name: string; sort_order?: number | null };

export function ShopCatalog({ products }: { products: Product[] }) {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [game, setGame] = useState("All games");
  const [sort, setSort] = useState("newest");
  const [saved, setSaved] = useState<string[]>([]);
  const [cart, setCart] = useState<string[]>([]);
  const [cartOpen, setCartOpen] = useState(false);
  const [wishlistReady, setWishlistReady] = useState(false);
  const [cartReady, setCartReady] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [productItems, setProductItems] = useState<ProductItem[]>([]);
  const [detailsLoading, setDetailsLoading] = useState(false);
  const [buying, setBuying] = useState(false);

  useEffect(() => {
    (async () => {
      const client = (await import("@/lib/supabase/client")).createClient();
      const { data: { user } } = await client.auth.getUser();
      if (!user) { setWishlistReady(true); return; }
      const { data } = await client.from("wishlists").select("product_id").eq("customer_id", user.id);
      setSaved((data || []).map(item => item.product_id));
      setWishlistReady(true);
    })();
  }, []);
  useEffect(() => {
    try {
      const storedCart = window.localStorage.getItem("anyx-cart");
      if (storedCart) setCart(JSON.parse(storedCart));
    } catch { window.localStorage.removeItem("anyx-cart"); }
    finally { setCartReady(true); }
  }, []);
  useEffect(() => { if (cartReady) window.localStorage.setItem("anyx-cart", JSON.stringify(cart)); }, [cart, cartReady]);

  const filtered = useMemo(() => products
    .filter(p => (category === "All" || p.category.toLowerCase().includes(category.toLowerCase()))
      && (game === "All games" || p.game === game)
      && `${p.name} ${p.description || ""}`.toLowerCase().includes(query.toLowerCase()))
    .sort((a, b) => sort === "low" ? Number(a.price) - Number(b.price) : sort === "high" ? Number(b.price) - Number(a.price) : 0),
    [products, category, game, query, sort]);

  const toggle = (id: string, list: string[], update: (items: string[]) => void) =>
    update(list.includes(id) ? list.filter(x => x !== id) : [...list, id]);

  const openProduct = async (product: Product) => {
    setSelectedProduct(product);
    setProductItems([]);
    setDetailsLoading(true);
    const client = (await import("@/lib/supabase/client")).createClient();
    const { data, error } = await client.from("product_items_public").select("name,sort_order").eq("product_id", product.id).order("sort_order", { ascending: true });
    if (!error && data) setProductItems(data as ProductItem[]);
    setDetailsLoading(false);
  };

  const toggleWishlist = async (id: string) => {
    const client = (await import("@/lib/supabase/client")).createClient();
    const { data: { user } } = await client.auth.getUser();
    if (!user) { setMessage({ type: "error", text: "Please sign in to save wishlist items." }); return; }
    if (saved.includes(id)) {
      await client.from("wishlists").delete().eq("customer_id", user.id).eq("product_id", id);
      setSaved(items => items.filter(item => item !== id));
      setMessage({ type: "success", text: "Removed from wishlist." });
    } else {
      const { error } = await client.from("wishlists").insert({ customer_id: user.id, product_id: id });
      if (error) setMessage({ type: "error", text: error.message });
      else { setSaved(items => [...items, id]); setMessage({ type: "success", text: "Saved to wishlist." }); }
    }
  };

  const checkout = async (items: Product[]) => {
    const client = (await import("@/lib/supabase/client")).createClient();
    const { data: { user } } = await client.auth.getUser();
    if (!user) { setMessage({ type: "error", text: "Please sign in before checkout." }); return false; }
    const { error } = await client.rpc("create_anyx_order_with_items", {
      items: items.map(product => ({ product_id: product.id, quantity: 1 }))
    });
    if (error) { setMessage({ type: "error", text: error.message }); return false; }
    setMessage({ type: "success", text: "Order request created. The ANYX team will confirm delivery shortly." });
    return true;
  };

  const buyNow = async () => {
    if (!selectedProduct || buying) return;
    setBuying(true);
    const success = await checkout([selectedProduct]);
    if (success) setSelectedProduct(null);
    setBuying(false);
  };

  const cartProducts = products.filter(p => cart.includes(p.id));
  const cartTotal = cartProducts.reduce((sum, p) => sum + Number(p.price), 0);

  return <div className="anyx-catalog-shell">
    {message && <div className={`shop-message ${message.type}`} role="status">{message.text}<button type="button" onClick={() => setMessage(null)} aria-label="Dismiss message">×</button></div>}
    <div className="shop-tools">
      <div className="shop-search"><Search size={18}/><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search packs, overlays, effects..."/></div>
      <button className="cart-chip" onClick={() => setCartOpen(true)}><ShoppingBag size={16}/><span>Cart ({cart.length})</span></button>
    </div>
    <div className="shop-filter-row">
      <div className="filter-label"><SlidersHorizontal size={15}/> Filters</div>
      <label className="shop-select-control"><span>Category</span><select aria-label="Filter by category" value={category} onChange={e => setCategory(e.target.value)}><option value="All">All categories</option>{shopCategories.map(x => <option key={x} value={x}>{x}</option>)}</select></label>
      <label className="shop-select-control"><span>Game</span><select aria-label="Filter by game" value={game} onChange={e => setGame(e.target.value)}><option>All games</option>{games.map(x => <option key={x}>{x}</option>)}</select></label>
      <label className="shop-select-control"><span>Sort</span><select aria-label="Sort products" value={sort} onChange={e => setSort(e.target.value)}><option value="newest">Newest</option><option value="low">Price: Low to high</option><option value="high">Price: High to low</option></select></label>
    </div>
    <div className="shop-result-line"><span>{filtered.length} assets found</span>{game !== "All games" && <span>Game: {game}</span>}</div>

    <div className="shop-grid">
      {filtered.map((p, index) => <article className="shop-card shop-card-clickable" key={p.id} onClick={() => void openProduct(p)} onKeyDown={e => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); void openProduct(p); } }} role="button" tabIndex={0} aria-label={`View ${p.name} details`}>
        <div className={`shop-cover shop-cover-${index % 4}${p.cover_image_url ? " has-cover-image" : ""}`}>
          {p.cover_image_url && <img className="shop-cover-image" src={p.cover_image_url} alt={p.name}/>}
          {!p.cover_image_url && <span>{p.product_type === "package" ? "PACKAGE" : p.category}</span>}
          <button aria-label={`Save ${p.name}`} className={saved.includes(p.id) ? "shop-icon saved" : "shop-icon"} onClick={e => { e.stopPropagation(); void toggleWishlist(p.id); }} disabled={!wishlistReady}><Heart size={17} fill={saved.includes(p.id) ? "currentColor" : "none"}/></button>
          {!p.cover_image_url && <><div className="shop-cover-graphic"><i/><i/><i/></div><div className="shop-cover-label">ANYX<br/>{p.product_type === "package" ? "CREATIVE PACKAGE" : "ASSET DROP"}</div></>}
        </div>
        <div className="p-5">
          <div className="flex justify-between gap-3"><h2>{p.name}</h2><span className="shop-rating"><Star size={13} fill="currentColor"/> 4.9</span></div>
          <p>{p.description || "Gaming creative asset pack."}</p>
          <div className="flex items-center justify-between mt-5"><b>₹{Number(p.price).toLocaleString("en-IN")}</b><div className="flex gap-2">
            <button aria-label={`Add ${p.name} to cart`} className={cart.includes(p.id) ? "mini-cart added" : "mini-cart"} onClick={e => { e.stopPropagation(); toggle(p.id, cart, setCart); }}><ShoppingBag size={15}/></button>
            <button type="button" className="btn btn-secondary text-xs" onClick={e => { e.stopPropagation(); void openProduct(p); }}>View details</button>
          </div></div>
        </div>
      </article>)}
    </div>
    {!filtered.length && <div className="empty-state"><h2>No assets found.</h2><p>Try another category, search term or game.</p></div>}

    {selectedProduct && <div className="anyx-product-backdrop" onClick={() => setSelectedProduct(null)}>
      <section className="anyx-product-modal" role="dialog" aria-modal="true" aria-labelledby="anyx-product-title" onClick={e => e.stopPropagation()}>
        <button className="anyx-product-close" type="button" aria-label="Close product details" onClick={() => setSelectedProduct(null)}><X size={21}/></button>
        <div className="anyx-product-modal-grid">
          <div className="anyx-product-modal-visual">
            {selectedProduct.cover_image_url ? <img src={selectedProduct.cover_image_url} alt={selectedProduct.name}/> : <div className="anyx-product-placeholder"><span>ANYX STUDIO</span><b>{selectedProduct.product_type === "package" ? "CREATIVE PACKAGE" : "DIGITAL ASSET"}</b></div>}
          </div>
          <div className="anyx-product-modal-info">
            <div className="anyx-product-eyebrow">{selectedProduct.category}{selectedProduct.game ? ` · ${selectedProduct.game}` : ""}</div>
            <h2 id="anyx-product-title">{selectedProduct.name}</h2>
            <div className="anyx-product-price">₹{Number(selectedProduct.price).toLocaleString("en-IN")}</div>
            <p className="anyx-product-description">{selectedProduct.description || "Gaming creative asset pack from ANYX STUDIO."}</p>
            <div className="anyx-product-meta"><span>{selectedProduct.product_type === "package" ? "Package / Bundle" : "Digital Product"}</span><span><Check size={14}/> Digital delivery</span></div>
            <div className="anyx-product-includes"><h3>What's included</h3>
              {detailsLoading ? <p className="anyx-product-loading"><LoaderCircle size={16}/> Loading product details...</p> : productItems.length ? <ul>{productItems.map((item, i) => <li key={`${item.name}-${i}`}>{item.name}</li>)}</ul> : <p>Product details and included features will be shared by the ANYX team.</p>}
            </div>
            <div className="anyx-product-actions">
              <button type="button" className="anyx-product-buy" onClick={() => void buyNow()} disabled={buying}>{buying ? "Processing..." : "Buy Now"} <ArrowRight size={17}/></button>
              <button type="button" className="anyx-product-add" onClick={() => { toggle(selectedProduct.id, cart, setCart); setMessage({ type: "success", text: "Added to your cart." }); }}><ShoppingBag size={17}/> Add to Cart</button>
            </div>
            <small className="anyx-product-note">Secure order request · Our team will contact you to confirm delivery.</small>
          </div>
        </div>
      </section>
    </div>}

    {cartOpen && <div className="anyx-cart-backdrop" onClick={() => setCartOpen(false)}><aside className="anyx-cart-drawer" onClick={e => e.stopPropagation()}>
      <div className="anyx-cart-top"><div><span>YOUR SELECTION</span><h2>Cart ({cart.length})</h2></div><button aria-label="Close cart" onClick={() => setCartOpen(false)}><X size={20}/></button></div>
      {cartProducts.length ? <div className="anyx-cart-items">{cartProducts.map(p => <div className="anyx-cart-item" key={p.id}><div className="cart-item-image">{p.cover_image_url ? <img src={p.cover_image_url} alt=""/> : "ANYX"}</div><div><b>{p.name}</b><span>{p.category}</span><strong>₹{Number(p.price).toLocaleString("en-IN")}</strong></div><button aria-label={`Remove ${p.name}`} onClick={() => toggle(p.id, cart, setCart)}><X size={16}/></button></div>)}</div> : <div className="anyx-cart-empty"><ShoppingBag size={30}/><h3>Your cart is clear.</h3><p>Add a pack to start your next creative drop.</p></div>}
      <div className="anyx-cart-bottom"><div><span>SUBTOTAL</span><b>₹{cartTotal.toLocaleString("en-IN")}</b></div><button className="anyx-checkout" disabled={!cart.length} onClick={async () => { const success = await checkout(cartProducts); if (success) { setCart([]); setCartOpen(false); } }}>Continue to checkout <ArrowRight size={17}/></button><small>Order request is linked to your customer workspace.</small></div>
    </aside></div>}
  </div>;
}
