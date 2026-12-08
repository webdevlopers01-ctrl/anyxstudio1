"use client";

import { createClient } from "@/lib/supabase/client";
import { LogOut } from "lucide-react";

export function LoginButton({ next = "/customer", className = "anyx-google-login", label = "Continue with Google", switchAccount = false }: { next?: "/customer" | "/admin"; className?: string; label?: string; switchAccount?: boolean }) {
  const signIn = async () => {
    const client = createClient();
    if (switchAccount) await client.auth.signOut({ scope: "local" });
    await client.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${location.origin}/auth/callback?next=${next}`,
        queryParams: { prompt: "select_account" },
      },
    });
  };
  return <button type="button" className={className} onClick={signIn}><span>G</span> {label}</button>;
}

export function LogoutButton() {
  return <button className="btn btn-secondary text-sm" onClick={async () => { await createClient().auth.signOut(); location.href = "/"; }}><LogOut size={15} /> Logout</button>;
}
