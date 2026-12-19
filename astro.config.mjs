// @ts-check
import { defineConfig } from 'astro/config';

// Publicación en GitHub Pages:
// - site: https://<tu-usuario>.github.io
// - base: '/<nombre-del-repo>/'. Si el repo se llama <tu-usuario>.github.io, usa base: '/'.
// https://docs.astro.build/en/guides/deploy/github/
export default defineConfig({
  site: 'https://cliffbuth.github.io',
  base: '/Drer-Portfolio/',
});
