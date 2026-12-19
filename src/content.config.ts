import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

const proyectos = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/proyectos' }),
  schema: z.object({
    titulo: z.string(),
    resumen: z.string(),
    tipo: z.string(),
    anio: z.number(),
    tecnologias: z.array(z.string()),
    imagen: z.string(),
    alt: z.string(),
    url: z.string().url().optional(),
    repo: z.string().url().optional(),
    orden: z.number().default(99),
  }),
});

export const collections = { proyectos };
