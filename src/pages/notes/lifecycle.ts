import { readFileSync } from "node:fs";
import path from "node:path";
import type { APIRoute } from "astro";
import { lifecyclePageDir, prepareLifecycleHtml } from "../../lib/lifecycle-page";

/** Serves the self-contained page in src/lifecycle-page. Swap that folder to update the page. */
export const GET: APIRoute = () => {
  const raw = readFileSync(path.join(lifecyclePageDir, "index.html"), "utf8");
  const html = prepareLifecycleHtml(raw);
  return new Response(html, {
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
};
