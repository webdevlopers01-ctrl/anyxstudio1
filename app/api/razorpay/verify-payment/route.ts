import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

function safeEqualHex(a: string, b: string) {
  if (!/^[a-f0-9]{64}$/i.test(a) || !/^[a-f0-9]{64}$/i.test(b)) return false;
  return timingSafeEqual(Buffer.from(a, "hex"), Buffer.from(b, "hex"));
}

export async function POST(request: Request) {
  try {
    const supabase = await createClient();
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) return NextResponse.json({ error: "Sign in to verify this payment." }, { status: 401 });
    const { checkoutOrderId, razorpay_order_id, razorpay_payment_id, razorpay_signature } = await request.json();
    if (![checkoutOrderId, razorpay_order_id, razorpay_payment_id, razorpay_signature].every((v) => typeof v === "string" && v.length > 0)) {
      return NextResponse.json({ error: "Payment response is incomplete." }, { status: 400 });
    }
    const { data: order, error } = await supabase.from("anyx_checkout_orders")
      .select("id,amount_paise,currency,status,razorpay_order_id").eq("id", checkoutOrderId).eq("customer_id", user.id).single();
    if (error || !order || order.razorpay_order_id !== razorpay_order_id) return NextResponse.json({ error: "This payment order could not be matched." }, { status: 404 });
    const secret = process.env.RAZORPAY_KEY_SECRET;
    const keyId = process.env.RAZORPAY_KEY_ID;
    if (!secret || !keyId) return NextResponse.json({ error: "Payment gateway is not configured." }, { status: 503 });
    const expected = createHmac("sha256", secret).update(razorpay_order_id + "|" + razorpay_payment_id).digest("hex");
    if (!safeEqualHex(expected, razorpay_signature)) return NextResponse.json({ error: "Payment signature verification failed. No product was delivered." }, { status: 400 });

    const auth = Buffer.from(keyId + ":" + secret).toString("base64");
    const paymentResponse = await fetch("https://api.razorpay.com/v1/payments/" + encodeURIComponent(razorpay_payment_id), {
      headers: { Authorization: "Basic " + auth }, cache: "no-store"
    });
    const payment = await paymentResponse.json();
    if (!paymentResponse.ok || payment.order_id !== razorpay_order_id || payment.amount !== Number(order.amount_paise) || payment.currency !== order.currency || payment.status !== "captured") {
      return NextResponse.json({ error: "Payment is not captured yet. Your inventory will update after Razorpay confirms capture." }, { status: 409 });
    }
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!serviceKey) return NextResponse.json({ verified: true, pendingWebhook: true, message: "Payment verified. Inventory will appear when the secure payment notification is processed." });
    const admin = createAdminClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { error: grantError } = await admin.rpc("mark_anyx_checkout_paid", {
      target_checkout_order_id: checkoutOrderId,
      target_razorpay_order_id: razorpay_order_id,
      target_payment_id: razorpay_payment_id
    });
    if (grantError) return NextResponse.json({ verified: true, pendingWebhook: true, message: "Payment verified. Inventory will appear when the secure payment notification is processed." });
    return NextResponse.json({ verified: true });
  } catch {
    return NextResponse.json({ error: "Payment verification could not be completed." }, { status: 500 });
  }
}
