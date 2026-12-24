import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in before checkout." }, { status: 401 });

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) return NextResponse.json({ error: "Payment gateway is not configured yet." }, { status: 503 });

    const body = await request.json();
    const productIds = Array.isArray(body.productIds) ? [...new Set(body.productIds.filter((id: unknown) => typeof id === "string"))] : [];
    if (!productIds.length || productIds.length > 30) return NextResponse.json({ error: "Your cart is empty or invalid." }, { status: 400 });

    const { data: created, error: createError } = await supabase.rpc("create_anyx_checkout_order", { product_ids: productIds });
    if (createError || !created?.id || !created?.amount_paise) {
      return NextResponse.json({ error: createError?.message || "Could not create your order." }, { status: 400 });
    }

    const auth = Buffer.from(keyId + ":" + keySecret).toString("base64");
    const gatewayResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: "Basic " + auth, "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: Number(created.amount_paise),
        currency: "INR",
        receipt: String(created.id).replace(/-/g, "").slice(0, 40),
        notes: { anyx_checkout_order_id: created.id, customer_id: user.id }
      }),
      cache: "no-store"
    });
    const gatewayOrder = await gatewayResponse.json();
    if (!gatewayResponse.ok || !gatewayOrder.id) {
      await supabase.from("anyx_checkout_orders").update({ status: "failed" }).eq("id", created.id).eq("customer_id", user.id);
      return NextResponse.json({ error: gatewayOrder.error?.description || "Razorpay could not create the payment order." }, { status: 502 });
    }

    const { error: saveError } = await supabase.rpc("attach_anyx_razorpay_order", {
      target_checkout_order_id: created.id,
      target_razorpay_order_id: gatewayOrder.id
    });
    if (saveError) return NextResponse.json({ error: "Payment order was created but could not be linked. Contact ANYX support before retrying." }, { status: 500 });

    return NextResponse.json({
      checkoutOrderId: created.id,
      razorpayOrderId: gatewayOrder.id,
      amount: Number(gatewayOrder.amount),
      currency: gatewayOrder.currency,
      keyId
    });
  } catch {
    return NextResponse.json({ error: "Unable to start checkout. Please try again." }, { status: 500 });
  }
}
