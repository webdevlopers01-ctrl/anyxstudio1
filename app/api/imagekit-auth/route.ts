import { createHmac, randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST() {
  try {
    const supabase = await createClient();
    const { data: { user }, error: authError } = await supabase.auth.getUser();
    if (authError || !user) return NextResponse.json({ error: "Sign in required." }, { status: 401 });

    const { data: profile, error: profileError } = await supabase
      .from("profiles").select("role").eq("id", user.id).maybeSingle();
    if (profileError || !profile || !["owner", "admin", "manager", "store_manager"].includes(profile.role)) {
      return NextResponse.json({ error: "You are not allowed to upload studio media." }, { status: 403 });
    }

    const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
    const publicKey = process.env.NEXT_PUBLIC_IMAGEKIT_PUBLIC_KEY;
    if (!privateKey || !publicKey) {
      return NextResponse.json({ error: "ImageKit keys are not configured for this Production deployment." }, { status: 503 });
    }

    const token = randomUUID();
    const expire = Math.floor(Date.now() / 1000) + 30 * 60;
    const signature = createHmac("sha1", privateKey).update(token + expire).digest("hex");
    return NextResponse.json({ token, expire, signature, publicKey });
  } catch {
    return NextResponse.json({ error: "Could not create a secure upload session." }, { status: 500 });
  }
}
