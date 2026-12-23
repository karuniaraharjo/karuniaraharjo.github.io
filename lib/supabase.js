import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

export const configured = Boolean(url && key);
export const mediaBucket = "portfolio-media";

export function makeClient(server = false, authorization) {
  if (!configured) return null;
  return createClient(url, key, server ? {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
    global: { headers: authorization ? { Authorization: authorization } : undefined, fetch: (request, options) => fetch(request, { ...options, signal: AbortSignal.timeout(8000) }) },
  } : undefined);
}
