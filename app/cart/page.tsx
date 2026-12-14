import { createClient } from "@supabase/supabase-js";
import { CartPage } from "@/components/cart-page";

export const revalidate = 60;

export default async function CartRoute() {
  const supabase = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { autoRefreshToken: false, persistSession: false } });
  const { data } = await supabase.from("products").select("id,name,description,category,price,cover_image_url").eq("status", "published");
  return <CartPage products={data || []} />;
}
