"use client";

import Link from "next/link";
import { useState } from "react";
import Script from "next/script";
import { CheckCircle2, Download, X } from "lucide-react";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => { open: () => void; on: (event: string, callback: (response: any) => void) => void };
  }
}

export function RazorpayCheckout({ productIds, onSuccess }: { productIds: string[]; onSuccess?: () => void }) {
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");
  const [scriptReady, setScriptReady] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [inventoryPending, setInventoryPending] = useState(false);

  const closeSuccess = () => {
    onSuccess?.();
    setShowSuccess(false);
  };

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
            setInventoryPending(Boolean(verification.pendingWebhook));
            setShowSuccess(true);
            setMessage("");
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
    {showSuccess && <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/70 p-4" role="presentation">
      <section className="anyx-purchase-success-dialog relative w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 text-center text-slate-900 shadow-2xl" role="dialog" aria-modal="true" aria-labelledby="anyx-purchase-success-title">
        <button type="button" onClick={closeSuccess} className="anyx-purchase-success-close absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full border border-slate-200 bg-white p-0 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900" aria-label="Close success message"><X size={18}/></button>
        <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-emerald-100 text-emerald-600"><CheckCircle2 size={36}/></div>
        <h2 id="anyx-purchase-success-title" className="text-2xl font-semibold">Purchase Successful!</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600">{inventoryPending ? "Your payment has been verified. Your purchased files may take a moment to appear in your inventory." : "Your payment is confirmed. Your purchased files are available in your ANYX inventory."}</p>
        <Link href="/customer#purchased-assets" onClick={closeSuccess} className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-violet-500 px-5 py-3 font-semibold text-white transition hover:bg-violet-400">
          <Download size={18}/> See Inventory
        </Link>
        <button type="button" onClick={closeSuccess} className="anyx-purchase-success-continue mt-3 w-full rounded-xl border border-slate-200 bg-white px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 hover:text-slate-900">Continue browsing</button>
      </section>
    </div>}
  </div>;
}
