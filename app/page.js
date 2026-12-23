import { cache } from "react";
import starter from "../lib/starter.json";
import { makeClient } from "../lib/supabase";
import { safeUrl } from "../lib/urls";
import Portfolio from "./portfolio";

export const revalidate = 30;

const readPortfolio = cache(async () => {
  const client = makeClient(true);
  if (!client) return starter;
  const { data, error } = await client.from("portfolio").select("content").eq("stage", "published").single();
  if (error) throw new Error("Published portfolio is unavailable", { cause: error });
  return data.content;
});

export async function generateMetadata() {
  const { settings } = await readPortfolio();
  return { title: settings.title, description: settings.description, icons: safeUrl(settings.favicon, true) };
}

export default async function Home() {
  return <Portfolio document={await readPortfolio()} />;
}
