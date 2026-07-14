import { createClient } from "@supabase/supabase-js";
import { env } from "@/lib/env";

/**
 * Service-role Supabase client. Bypasses RLS — the professional's commission
 * and enquiry rows live in tables locked to the service role, so all portal
 * data reads use this AFTER the caller's professional identity is resolved from
 * their session. Server-only; never expose downstream of a user boundary.
 */
export function createServiceClient() {
  return createClient(env.NEXT_PUBLIC_SUPABASE_URL, env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
