import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";
import { config } from "./config";

// Route handlers can write session cookies. Middleware handles refreshes on navigation.
export async function createClient() {
  if (!config) throw new Error("Missing Supabase configuration");
  const jar = await cookies();
  return createServerClient(config.url, config.key, {
    cookies: {
      getAll: () => jar.getAll(),
      setAll(items) {
        for (const { name, value, options } of items)
          jar.set(name, value, options);
      },
    },
  });
}
