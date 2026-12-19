import { defineCollection } from 'astro:content';
import { glob } from 'astro/loaders';
import { z } from 'astro/zod';

// Cada libro del estante es un archivo en src/content/libros/.
// El cuerpo en Markdown son sus páginas: se separan con una línea `***`.
// Una página que solo tiene una imagen se muestra como captura con su pie
// (el texto alternativo). Las imágenes viven en public/img/ y se escriben
// como /img/archivo.webp.
//
// Orden de un proyecto: el resumen se lee en la pared antes de abrir el libro;
// adentro van la problemática (si la hay), la solución, lo que hace y una sola
// captura pública (landing o inicio de sesión, nunca paneles internos).
// La página de tecnologías se arma sola a partir de `stack`.
// El color del libro (lomo.fondo / lomo.tinta) es el color de cada proyecto.
const libros = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/libros' }),
  schema: z.object({
    orden: z.number(),
    titulo: z.string(),
    // nombre corto bajo el estante al asomarse; si falta se usa el título
    nombreCorto: z.string().optional(),
    etiqueta: z.string(),
    // línea sobre el título en la pared; los proyectos no la llevan
    meta: z.string().default(''),
    subtitulo: z.string().optional(),
    resumen: z.string(),
    contraportada: z.string(),
    // tecnologías agrupadas por área; se muestran en la pared y en una página del libro
    stack: z.array(z.object({ area: z.string(), items: z.array(z.string()) })).default([]),
    // true para la libreta de contacto: páginas a mano y botones de contacto
    libreta: z.boolean().default(false),
    lomo: z.object({
      texto: z.string().default(''),
      fondo: z.string(),
      tinta: z.string(),
      ancho: z.number(),
      alto: z.number(),
      grosor: z.number(),
    }),
    portada: z.object({
      estilo: z.enum(['proyecto', 'libreta']),
      titulo: z.string(),
      lineas: z.array(z.string()).default([]),
      pie: z.string().default(''),
    }),
  }),
});

export const collections = { libros };
