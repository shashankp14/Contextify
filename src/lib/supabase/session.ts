"use client";
import { useEffect, useState } from "react";
import { createClient } from "./client";
import { config } from "./config";

// Presentation only. Middleware verifies identity on the server.
export function useSession() {
  const [email, setEmail] = useState<string | null>();
  useEffect(() => {
    if (!config) {
      setEmail(null);
      return;
    }
    const { data } = createClient().auth.onAuthStateChange((_, session) => {
      setEmail(session?.user.email ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);
  return email;
}
