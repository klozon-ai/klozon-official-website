import { defineConfig } from "astro/config";
import node from "@astrojs/node";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";

export default defineConfig({
  site: process.env.PUBLIC_SITE_URL || "http://localhost:4321",
  output: "server",
  integrations: [react()],
  vite: {
    ssr: {
      noExternal: ["@klozon-ai/core", "@klozon-ai/astro"],
    },
    plugins: [tailwindcss()],
  },
  adapter: node({
    mode: "standalone",
  }),
});
