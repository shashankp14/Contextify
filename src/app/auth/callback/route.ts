import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
export async function GET(request: Request) {
  const code = new URL(request.url).searchParams.get("code");
  let success = false;
  if (code) {
    try {
      const client = await createClient();
      const { data, error } = await client.auth.exchangeCodeForSession(code);
      success = !error && !!data.session;
    } catch {
      // Return a fixed message without forwarding identity provider details.
    }
  }
  // A fixed relative path keeps the PKCE session on the original browser host.
  return new NextResponse(null, {
    status: 303,
    headers: {
      Location: success ? "/dashboard/" : "/login/?error=callback",
      "Cache-Control": "private, no-store",
    },
  });
}
