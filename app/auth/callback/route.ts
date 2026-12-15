import { createServerClient } from "@supabase/ssr";
import { NextResponse } from "next/server";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const nextParam = url.searchParams.get("next");
  const requestedNext = nextParam === "/admin" ? "/admin" : nextParam === "/contact" ? "/contact" : "/customer";
  const response = NextResponse.redirect(new URL(requestedNext, url.origin));
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
    {
      cookies: {
        getAll() {
          return request.headers.get("cookie")?.split(/;\s*/).filter(Boolean).map((cookie) => {
            const index = cookie.indexOf("=");
            return { name: cookie.slice(0, index), value: cookie.slice(index + 1) };
          }) || [];
        },
        setAll(cookies) {
          cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    },
  );

  const code = url.searchParams.get("code");
  if (code) {
    await supabase.auth.exchangeCodeForSession(code);
    const { data: { user } } = await supabase.auth.getUser();
    if (user && requestedNext !== "/admin") {
      const { data: profile } = await supabase.from("profiles").select("role").eq("id", user.id).maybeSingle();
      if (profile?.role && profile.role !== "customer") response.headers.set("Location", new URL("/admin", url.origin).toString());
    }
  }
  return response;
}
