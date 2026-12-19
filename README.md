# Portafolio

Portafolio de desarrollo web y sistemas a la medida, hecho con [Astro](https://astro.build).

## Comandos

| Comando           | Qué hace                                         |
| ----------------- | ------------------------------------------------ |
| `npm install`     | Instala las dependencias                         |
| `npm run dev`     | Servidor local en `http://localhost:4321/Drer-Portfolio/` |
| `npm run build`   | Genera el sitio en `dist/`                       |
| `npm run preview` | Sirve la versión generada                        |

## Dónde editar

- **Tus datos** (nombre, correo, redes, servicios, proceso, tecnologías): `src/config.ts`
- **Proyectos:** un archivo Markdown por proyecto en `src/content/proyectos/`. Copia uno de los ejemplos, cambia el encabezado y escribe el caso de estudio debajo.
- **Colores y tipografías:** variables al inicio de `src/styles/global.css`
- **Tu foto en la credencial:** `src/components/Credencial.astro`, dentro de `.credencial__foto`

## Publicar en GitHub Pages

1. En `astro.config.mjs`, pon tu usuario en `site` y el nombre del repo en `base`.
2. Sube el repo a GitHub.
3. En GitHub: **Settings → Pages → Source: GitHub Actions**.
4. Cada push a `main` publica el sitio automáticamente.
