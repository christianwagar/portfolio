// @ts-check
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";

// https://astro.build/config
export default defineConfig({
  site: "https://26-w.com",
  integrations: [mdx()],
  redirects: {
    "/tab": {
      status: 301,
      destination: "/notes/the-tab",
    },
  },
});
