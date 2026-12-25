import type { Metadata } from "next";
export const metadata: Metadata = {
  "title": "Digital Creative Asset Shop | GFX, VFX & Gaming Packs | ANYX",
  "description": "Browse ANYX Studio digital creative products, gaming GFX, VFX assets, overlays, templates and downloadable creative packs.",
  "alternates": {
    "canonical": "/shop"
  }
};

import { createClient } from "@supabase/supabase-js";
import { ShopCatalog } from "@/components/shop-catalog";

export const revalidate = 60;

export default async function Shop() {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: products } = await supabase.from("products").select("id,name,description,category,game,price,product_type,cover_image_url").eq("status", "published").order("created_at", { ascending: false });
  return <main className="anyx-shop-page"><section className="anyx-shop-catalog anyx-shop-catalog-direct"><div className="container"><ShopCatalog products={products || []} /></div></section></main>;
}
