import { defineCollection } from "astro:content";
import { glob } from "astro/loaders";
import { z } from "astro/zod";

// Leyenda, origen y fuentes de cada ánima: un archivo por ánima en src/content/animas/.
// Evidencias, Espanto y leyenda impresa salen del catálogo del juego, no de aquí.
const animaCollection = defineCollection({
  loader: glob({ pattern: "*.json", base: "./src/content/animas" }),
  schema: z.object({
    region: z.string(),
    raiz: z.string(),
    entrada: z.string(),
    origen: z.array(z.string()),
    aspecto: z.string(),
    fuentes: z.array(
      z.object({
        titulo: z.string(),
        autor: z.string(),
        medio: z.string().optional(),
        anio: z.string().optional(),
        tipo: z.string(),
        url: z.url(),
      }),
    ),
    variantes: z.array(
      z.object({ titulo: z.string(), texto: z.string(), fuentes: z.array(z.number().int()) }),
    ),
    juego: z.object({ identidad: z.string(), espanto: z.string() }),
    relacionadas: z.array(z.string()),
  }),
});

export const collections = {
  animas: animaCollection,
};
