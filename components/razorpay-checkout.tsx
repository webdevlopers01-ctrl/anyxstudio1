"use client";

import { useState } from "react";
import Script from "next/script";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (event: string, callback: (response: any) => void) => void };
  }
}

export function RazorpayCheckout({ productIds, onSuccess }: { productIds: string[]; onSuccess?: () => void }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [scriptReady, setScriptReady] = useState(false);

  const pay = async () => {
    if (busy || !productIds.length) return;
    if (!window.Razorpay) { setMessage("Payment window is still loading. Please try again."); return; }
    setBusy(true); setMessage("");
    try {
      const response = await fetch("/api/razorpay/create-order", {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productIds })
      });
      const order = await response.json();
      if (!response.ok) throw new Error(order.error || "Could not start payment.");
      const checkout = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        name: "ANYX STUDIO",
        description: "Digital creative assets",
        order_id: order.razorpayOrderId,
        theme: { color: "#8b5cf6" },
        handler: async (result: any) => {
          try {
            const verify = await fetch("/api/razorpay/verify-payment", {
              method: "POST", headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ checkoutOrderId: order.checkoutOrderId, ...result })
            });
            const verification = await verify.json();
            if (!verify.ok && !verification.pendingWebhook) throw new Error(verification.error || "Payment verification failed.");
            setMessage(verification.pendingWebhook ? "Payment received and verified. Your digital inventory will update shortly." : "Payment successful! Your products are now in your ANYX inventory.");
            onSuccess?.();
          } catch (error) {
            setMessage(error instanceof Error ? error.message : "Payment received. Verification is pending; do not pay again.");
          } finally { setBusy(false); }
        },
        modal: { ondismiss: () => setBusy(false) }
      });
      checkout.on("payment.failed", (failure: any) => {
        setMessage(failure?.error?.description || "Payment failed. You can try again.");
        setBusy(false);
      });
      checkout.open();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Checkout could not be started.");
      setBusy(false);
    }
  };

  return <div className="anyx-razorpay-checkout">
    <Script src="https://checkout.razorpay.com/v1/checkout.js" strategy="afterInteractive" onReady={() => setScriptReady(true)} />
    <button type="button" disabled={busy || !scriptReady || !productIds.length} onClick={() => void pay()}>
      {busy ? "Processing…" : !scriptReady ? "Loading secure checkout…" : "Pay securely with Razorpay"}
    </button>
    {message && <p role="status">{message}</p>}
  </div>;
}
