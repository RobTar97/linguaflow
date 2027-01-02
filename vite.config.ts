import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";
import { seoStaticPages } from "./scripts/seo-static-pages";
import packageJson from "./package.json";
import { VitePWA } from "vite-plugin-pwa";

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, ".", "");
  // Cloudflare builds publish, so they fall back to the real address, not the placeholder.
  const publicSiteUrl =
    env.PUBLIC_SITE_URL ||
    (env.WORKERS_CI ? packageJson.homepage : "https://linguaflow.example");

  return {
    plugins: [
      react(),
      seoStaticPages(publicSiteUrl),
      VitePWA({
        registerType: "prompt",
        injectRegister: null,
        filename: "app/sw.js",
        scope: "/app/",
        manifest: false,
        workbox: {
          cleanupOutdatedCaches: true,
          // sw.js lives under /app/, while Vite emits files at the site root.
          modifyURLPrefix: { "": "/" },
          // Only the learning workspace needs an offline install. Public topic
          // pages and their social artwork otherwise add hundreds of requests
          // to the first app visit without being reachable in this SW's scope.
          // Topic pictures were 1 MB of this. They are kept as people see them.
          globPatterns: [
            "app/index.html",
            "assets/**/*.{js,css,woff2,lfpack,json}",
            "fonts/*.woff2",
            "images/picnic/prop-*.webp",
            "images/sections/mint-cheer.webp",
            "audio/*.{mp3,ogg,opus,wav,m4a}",
            "{favicon.svg,icon-192.png,icon-512.png,apple-touch-icon.png}",
          ],
          navigateFallback: "/app/index.html",
          navigateFallbackAllowlist: [/^\/app(?:\/|$)/],
          runtimeCaching: [
            { urlPattern: /\/api\//, handler: "NetworkOnly", method: "GET" },
            { urlPattern: /\.(?:png|jpg|jpeg|webp|svg|woff2)$/i, handler: "CacheFirst", options: { cacheName: `linguaflow-media-${packageJson.version}`, expiration: { maxEntries: 80, maxAgeSeconds: 60 * 60 * 24 * 30 } } },
          ],
        },
      }),
    ],
    define: { __APP_VERSION__: JSON.stringify(packageJson.version) },
  };
});
