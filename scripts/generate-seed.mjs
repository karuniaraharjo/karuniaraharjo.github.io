import { readdirSync, readFileSync, writeFileSync } from "node:fs";

const migrations = new URL("../supabase/migrations/", import.meta.url);
const seedFile = readdirSync(migrations).find((file) => file.endsWith("_seed.sql"));
if (!seedFile) throw new Error("Seed migration is missing");

const content = JSON.parse(readFileSync(new URL("../lib/starter.json", import.meta.url)));
const json = JSON.stringify(content);
writeFileSync(new URL(seedFile, migrations),
  `insert into public.portfolio (stage, content) values ('draft', $portfolio$${json}$portfolio$::jsonb), ('published', $portfolio$${json}$portfolio$::jsonb) on conflict (stage) do nothing;\n`);
