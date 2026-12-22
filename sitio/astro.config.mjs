// @ts-check
import { defineConfig, fontProviders } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";

// https://astro.build/config
export default defineConfig({
  site: "https://jonathan-bello.github.io",
  base: "/Noched-de-animas-arte",
  // Genera juego.html en vez de juego/index.html para conservar las direcciones ya publicadas.
  build: { format: "file" },
  trailingSlash: "ignore",
  // Un salto de línea entre texto y enlace cuenta como espacio, igual que en HTML.
  // Con el valor por defecto de Astro 7 («jsx») las palabras quedarían pegadas al formatear.
  compressHTML: true,
  integrations: [sitemap()],
  fonts: [
    {
      provider: fontProviders.local(),
      name: "DejaVu Serif Condensed",
      cssVariable: "--font-dejavu",
      fallbacks: ["Georgia", "serif"],
      options: {
        variants: [
          {
            weight: 700,
            style: "normal",
            src: ["./src/assets/fonts/DejaVuSerifCondensed-Bold.woff2"],
          },
        ],
      },
    },
    {
      provider: fontProviders.local(),
      name: "Liberation Serif",
      cssVariable: "--font-liberation",
      fallbacks: ["Georgia", "serif"],
      options: {
        variants: [
          {
            weight: 400,
            style: "normal",
            src: ["./src/assets/fonts/LiberationSerif-Regular.woff2"],
          },
          {
            weight: 400,
            style: "italic",
            src: ["./src/assets/fonts/LiberationSerif-Italic.woff2"],
          },
        ],
      },
    },
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
