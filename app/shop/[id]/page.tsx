import { createClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import { ShopProductPage } from "@/components/shop-product-page";

export const revalidate = 60;

const fields = "id,name,description,category,game,price,product_type,cover_image_url";

export default async function ShopProductRoute({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    { auth: { autoRefreshToken: false, persistSession: false } }
  );

  const { data: product, error } = await supabase
    .from("products")
    .select(fields)
    .eq("id", id)
    .eq("status", "published")
    .maybeSingle();

  if (error || !product) notFound();

  const { data: related } = await supabase
    .from("products")
    .select(fields)
    .eq("status", "published")
    .eq("category", product.category)
    .neq("id", product.id)
    .order("created_at", { ascending: false })
    .limit(4);

  return <ShopProductPage product={product} related={related || []} />;
}
