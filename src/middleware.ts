import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { config as settings } from "@/lib/supabase/config";

export async function middleware(request: NextRequest) {
  const login = () => {
    if (
      request.nextUrl.pathname.startsWith("/api/") ||
      request.nextUrl.pathname === "/api"
    )
      return NextResponse.json(
        { error: "SIGN_IN_REQUIRED" },
        { status: 401, headers: { "Cache-Control": "private, no-store" } },
      );
    const response = NextResponse.redirect(
      new URL("/login/", request.url),
      303,
    );
    response.headers.set("Cache-Control", "private, no-store");
    return response;
  };
  if (!settings) return login();
  const writes: Array<(response: NextResponse) => void> = [];
  const supabase = createServerClient(settings.url, settings.key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(items, headers) {
        for (const { name, value } of items) request.cookies.set(name, value);
        writes.push((response) => {
          for (const { name, value, options } of items)
            response.cookies.set(name, value, options);
          for (const [key, value] of Object.entries(headers))
            response.headers.set(key, value);
        });
      },
    },
  });
  // Validate against Supabase Auth, never trust a client-provided session alone.
  const user = await supabase.auth
    .getUser()
    .then(({ data }) => data.user)
    .catch(() => null);
  const response = user ? NextResponse.next({ request }) : login();
  for (const write of writes) write(response);
  response.headers.set("Cache-Control", "private, no-store");
  return response;
}
export const config = {
  matcher: ["/dashboard/:path*", "/studio/:path*", "/api/:path*"],
};
