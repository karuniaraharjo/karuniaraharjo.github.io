import { mediaBucket } from "../../../lib/supabase";

const contentTypes = { jpeg: "image/jpeg", png: "image/png", webp: "image/webp", avif: "image/avif" };

export async function GET(_request, { params }) {
  const { name } = await params;
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const match = /^[a-f0-9-]{36}\.(jpeg|png|webp|avif)$/.exec(name);
  if (!url || !key || !match) return new Response(null, { status: 404 });

  try {
    const upstream = await fetch(new URL(`/storage/v1/object/authenticated/${mediaBucket}/${name}`, url), {
      headers: { apikey: key },
      cache: "no-store",
      signal: AbortSignal.timeout(15000),
    });
    if (!upstream.ok) return new Response(null, { status: upstream.status >= 500 ? 502 : 404 });
    return new Response(upstream.body, {
      headers: { "Content-Type": contentTypes[match[1]], "X-Content-Type-Options": "nosniff", "Cache-Control": "public, max-age=60" },
    });
  } catch {
    return new Response(null, { status: 502 });
  }
}
