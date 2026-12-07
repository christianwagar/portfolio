import { createReadStream, cpSync, existsSync, mkdirSync, renameSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";
import type { ServerResponse } from "node:http";
import type { Connect } from "vite";

/**
 * Drop-in folder for the Customer Life Cycle page.
 * Replace index.html, previews/, and sketches/ here when a new export arrives.
 * The route, Field notes card, and link rewrite stay put.
 *
 * Resolved from the project root. The page endpoint is bundled for prerender,
 * so a path next to this file would point at dist/ instead of the source folder.
 */
export const lifecyclePageDir = path.resolve(process.cwd(), "src/lifecycle-page");

const PAGE_PATH = "/notes/lifecycle";
const ASSET_DIRS = ["previews", "sketches", "thumbs", "stages"] as const;

const MIME: Record<string, string> = {
  ".gif": "image/gif",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".svg": "image/svg+xml",
};

const SITE_ORIGINS = [
  "https://www.26-w.com",
  "http://www.26-w.com",
  "https://26-w.com",
  "http://26-w.com",
];

/** Point this host at itself, keep noindex, and make relative assets work with or without a trailing slash. */
export function prepareLifecycleHtml(html: string): string {
  let out = html;
  for (const origin of SITE_ORIGINS) {
    out = out.replaceAll(origin, "");
  }
  if (!/name=["']robots["']/i.test(out)) {
    out = out.replace(/<\/head>/i, '<meta name="robots" content="noindex">\n</head>');
  }
  if (!/<base\s/i.test(out)) {
    out = out.replace(/<head[^>]*>/i, (match) => `${match}\n<base href="${PAGE_PATH}/">`);
  }
  if (!/name=["']robots["'][^>]*content=["'][^"']*noindex/i.test(out) && !/content=["'][^"']*noindex[^"']*["'][^>]*name=["']robots["']/i.test(out)) {
    throw new Error("Customer Life Cycle page is missing <meta name=\"robots\" content=\"noindex\">");
  }
  return out;
}

function serveLifecycleAsset(req: Connect.IncomingMessage, res: ServerResponse, next: Connect.NextFunction) {
  const url = (req.url ?? "").split("?")[0] ?? "";
  const match = url.match(/^\/notes\/lifecycle\/(previews|sketches|thumbs|stages)\/([^?#]+)$/);
  if (!match) return next();

  const dir = match[1];
  const rest = match[2];
  if (!dir || !rest || rest.includes("..") || rest.includes("\0")) return next();

  const root = path.join(lifecyclePageDir, dir);
  const file = path.normalize(path.join(root, rest));
  if (!file.startsWith(root + path.sep)) return next();
  if (!existsSync(file) || !statSync(file).isFile()) return next();

  const ext = path.extname(file).toLowerCase();
  res.statusCode = 200;
  res.setHeader("Content-Type", MIME[ext] ?? "application/octet-stream");
  createReadStream(file).pipe(res);
}

export function lifecyclePageIntegration(): AstroIntegration {
  return {
    name: "lifecycle-page",
    hooks: {
      "astro:server:setup": ({ server }) => {
        // Run before Astro's own routing so preview and sketch files are found in dev.
        server.middlewares.stack.unshift({ route: "", handle: serveLifecycleAsset });
      },
      "astro:build:done": ({ dir }) => {
        // The endpoint is emitted as a single file, dist/notes/lifecycle.
        // Other notes are directories with index.html, which is what static hosts
        // serve for both /notes/lifecycle and /notes/lifecycle/.
        const notesDir = path.join(fileURLToPath(dir), "notes");
        const emitted = path.join(notesDir, "lifecycle");
        const outRoot = path.join(notesDir, "lifecycle");
        if (existsSync(emitted) && statSync(emitted).isFile()) {
          const tmp = path.join(notesDir, "lifecycle.html.tmp");
          renameSync(emitted, tmp);
          mkdirSync(outRoot, { recursive: true });
          renameSync(tmp, path.join(outRoot, "index.html"));
        }
        for (const sub of ASSET_DIRS) {
          const from = path.join(lifecyclePageDir, sub);
          if (!existsSync(from)) continue;
          cpSync(from, path.join(outRoot, sub), { recursive: true });
        }
      },
    },
  };
}
