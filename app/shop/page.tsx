import { ShoppingBag } from "lucide-react";
import { createClient } from "@supabase/supabase-js";
import { ShopCatalog } from "@/components/shop-catalog";

export const revalidate = 60;

export default async function Shop() {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: products } = await supabase.from("products").select("id,name,description,category,game,price,product_type").eq("status", "published").order("created_at", { ascending: false });
  return <main className="anyx-shop-page"><section className="anyx-shop-hero"><div className="container"><span><ShoppingBag size={14} /> THE ANYX DROP</span><h1>Pick your next<br /><em>creative upgrade.</em></h1><p>Ready-to-use GFX, VFX and stream assets built to make the next post hit harder.</p></div></section><section className="anyx-shop-catalog"><div className="container"><ShopCatalog products={products || []} /></div></section></main>;
}
