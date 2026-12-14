import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import { ProductDetail } from "@/components/product-detail";

export const revalidate = 60;

export default async function ShopProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data: product } = await supabase.from("products").select("id,name,description,category,game,price,product_type,cover_image_url").eq("id", id).eq("status", "published").maybeSingle();
  if (!product) notFound();
  const [{ data: related }, { data: included }] = await Promise.all([
    supabase.from("products").select("id,name,description,category,game,price,product_type,cover_image_url").eq("status", "published").eq("category", product.category).neq("id", product.id).order("created_at", { ascending: false }).limit(8),
    supabase.from("product_items_public").select("name,sort_order").eq("product_id", product.id).order("sort_order", { ascending: true })
  ]);
  return <ProductDetail product={product} related={related || []} included={included || []}/>;
}
