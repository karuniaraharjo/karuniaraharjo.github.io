import { revalidatePath } from "next/cache";
import { makeClient } from "../../../lib/supabase";

export async function POST(request) {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return Response.json({ code: "42501" }, { status: 401 });
  }
  const client = makeClient(true, authorization);
  if (!client) return Response.json({ code: "unavailable" }, { status: 503 });

  const { document, revision } = await request.json().catch(() => ({}));
  if (!document || typeof document !== "object" || !Number.isInteger(revision)) {
    return Response.json({ code: "invalid" }, { status: 400 });
  }
  const { data, error } = await client.rpc("save_portfolio", { document, expected_revision: revision, publish: true });
  if (error) {
    const status = error.code === "40001" ? 409 : error.code === "42501" ? 403 : 502;
    return Response.json({ code: error.code }, { status });
  }
  revalidatePath("/");
  revalidatePath("/en");
  return Response.json({ revision: data });
}
