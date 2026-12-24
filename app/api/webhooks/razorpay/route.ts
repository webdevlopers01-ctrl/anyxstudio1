import { NextResponse } from "next/server";
import { createHmac, timingSafeEqual } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const rawBody = await request.text();
  const signature = request.headers.get("x-razorpay-signature") || "";
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret || !signature) return NextResponse.json({ error: "Webhook is not configured." }, { status: 400 });
  const expected = createHmac("sha256", secret).update(rawBody).digest("hex");
  if (!/^[a-f0-9]{64}$/i.test(signature) || !timingSafeEqual(Buffer.from(expected, "hex"), Buffer.from(signature, "hex"))) {
    return NextResponse.json({ error: "Invalid webhook signature." }, { status: 401 });
  }

  try {
    const event = JSON.parse(rawBody);
    if (event.event !== "order.paid") return NextResponse.json({ received: true });
    const payment = event.payload?.payment?.entity;
    const gatewayOrder = event.payload?.order?.entity;
    const checkoutOrderId = gatewayOrder?.notes?.anyx_checkout_order_id;
    if (!payment?.id || !gatewayOrder?.id || !checkoutOrderId || payment.status !== "captured" || payment.order_id !== gatewayOrder.id || gatewayOrder.status !== "paid") {
      return NextResponse.json({ error: "Payment event is incomplete or not captured." }, { status: 400 });
    }
    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
    if (!url || !serviceKey) return NextResponse.json({ error: "Inventory service is not configured." }, { status: 503 });
    const admin = createClient(url, serviceKey, { auth: { persistSession: false, autoRefreshToken: false } });
    const { data: order, error: lookupError } = await admin.from("anyx_checkout_orders")
      .select("id,amount_paise,currency,razorpay_order_id").eq("id", checkoutOrderId).single();
    if (lookupError || !order || order.razorpay_order_id !== gatewayOrder.id || Number(order.amount_paise) !== Number(payment.amount) || order.currency !== payment.currency) {
      return NextResponse.json({ error: "Payment does not match the stored checkout order." }, { status: 400 });
    }
    const { error } = await admin.rpc("mark_anyx_checkout_paid", {
      target_checkout_order_id: checkoutOrderId,
      target_razorpay_order_id: gatewayOrder.id,
      target_payment_id: payment.id
    });
    if (error) return NextResponse.json({ error: "Could not grant inventory." }, { status: 500 });
    return NextResponse.json({ received: true });
  } catch {
    return NextResponse.json({ error: "Invalid webhook payload." }, { status: 400 });
  }
}
