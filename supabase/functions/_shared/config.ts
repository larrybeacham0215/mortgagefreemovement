import { db } from "./http.ts";

// Settings come from Edge Function secrets first. Anything not set there is read
// from the private app_config table (service role only, RLS on, no browser access).
let cache: Record<string, string> | null = null;
let loadedAt = 0;

export async function cfg(name: string): Promise<string> {
  const env = Deno.env.get(name);
  if (env) return env;
  if (!cache || Date.now() - loadedAt > 60_000) {
    const { data, error } = await db().from("app_config").select("key, value");
    if (error) console.error("app_config read failed");
    cache = Object.fromEntries((data ?? []).map((r: { key: string; value: string }) => [r.key, r.value]));
    loadedAt = Date.now();
  }
  return cache[name] || "";
}
