import { cache } from "react";
import starter from "./starter.json";
import { makeClient } from "./supabase";
import { safeUrl } from "./urls";
import { translateDocument } from "./translations";

const readPortfolio = cache(async () => {
  const client = makeClient(true);
  if (!client) return starter;
  const { data, error } = await client.from("portfolio").select("content").eq("stage", "published").single();
  if (error) throw new Error("Published portfolio is unavailable", { cause: error });
  return data.content;
});

export async function getPortfolio(language) {
  return translateDocument(await readPortfolio(), language);
}

export async function portfolioMetadata(language) {
  const { settings } = await getPortfolio(language);
  const origin = process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "https://karunia-portfolio.vercel.app";
  return {
    metadataBase: new URL(origin),
    title: settings.title,
    description: settings.description,
    icons: safeUrl(settings.favicon, true),
    alternates: { canonical: language === "en" ? "/en" : "/", languages: { id: "/", en: "/en", "x-default": "/" } },
  };
}
