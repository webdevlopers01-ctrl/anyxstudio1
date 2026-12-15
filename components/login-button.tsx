"use client";

import { createClient } from "@/lib/supabase/client";
import { LogOut } from "lucide-react";

export function LoginButton({ next = "/customer", className = "anyx-google-login", label = "Continue with Google", switchAccount = false }: { next?: "/customer" | "/admin" | "/contact"; className?: string; label?: string; switchAccount?: boolean }) {
  const signIn = async () => {
    const client = createClient();
    if (switchAccount) await client.auth.signOut({ scope: "local" });
    // OAuth must always return to the live ANYX callback.  A stale Supabase
    // Site URL otherwise sends users to the legacy Client Studio deployment.
    const isLocal = ["localhost", "127.0.0.1"].includes(location.hostname);
    const authOrigin = isLocal ? location.origin : "https://anyxstudio1.vercel.app";
    await client.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${authOrigin}/auth/callback?next=${next}`,
        queryParams: { prompt: "select_account" },
      },
    });
  };
  return <button type="button" className={className} onClick={signIn}><span>G</span> {label}</button>;
}

export function LogoutButton() {
  return <button className="btn btn-secondary text-sm" onClick={async () => { await createClient().auth.signOut({ scope: "local" }); location.replace("/"); }}><LogOut size={15} /> Logout</button>;
}
