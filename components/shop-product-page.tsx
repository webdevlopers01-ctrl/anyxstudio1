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

  const buyNow = () => {
    try {
      const cart: string[] = JSON.parse(window.localStorage.getItem("anyx-cart") || "[]");
      if (!cart.includes(product.id)) cart.push(product.id);
      window.localStorage.setItem("anyx-cart", JSON.stringify(cart));
      window.dispatchEvent(new Event("anyx-cart-updated"));
      window.location.href = "/cart";
    } catch {
      setNotice("Could not open checkout. Please add this product to your cart again.");
    }
  };
