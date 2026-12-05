// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import { lifecyclePageIntegration } from "./src/lib/lifecycle-page.ts";

// https://astro.build/config
export default defineConfig({
  site: "https://26-w.com",
  integrations: [mdx(), lifecyclePageIntegration()],
  redirects: {
    "/tab": {
      status: 301,
      destination: "/notes/the-tab",
    },
  },
});
