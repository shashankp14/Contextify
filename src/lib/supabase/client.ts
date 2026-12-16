import { createBrowserClient } from "@supabase/ssr";
import { config } from "./config";

export function createClient() {
  if (!config) throw new Error("Missing Supabase configuration");
  return createBrowserClient(config.url, config.key, {
    auth: { detectSessionInUrl: false },
  });
}
