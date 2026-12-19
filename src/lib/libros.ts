import { getCollection } from 'astro:content';
import * as simpleIcons from 'simple-icons';

// Arma, desde src/content/libros/, los datos que usa src/scripts/estante.js
// para dibujar los libros, su descripción y sus páginas.

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const CLASE = { proyecto: 'c-proj', libreta: 'c-note' } as const;

type Portada = { estilo: keyof typeof CLASE; titulo: string; lineas: string[]; pie: string };
function portadaHTML(p: Portada) {
  const deco = p.estilo === 'libreta' ? '<div class="elastic"></div>' : '';
  const orn = p.estilo === 'libreta' ? '' : '<div class="orn"></div>';
  const lineas = p.lineas.length ? `<p>${p.lineas.map(esc).join('<br>')}</p>` : '';
  // los títulos largos se achican para caber dentro del marco de la portada
  const k = p.estilo === 'libreta' ? null : Math.min(0.26, 1.05 / p.titulo.length).toFixed(3);
  const h3 = k ? `<h3 style="font-size:calc(var(--cw) * ${k})">` : '<h3>';
  return `${deco}${h3}${esc(p.titulo)}</h3>${orn}${lineas}${p.pie ? `<small>${esc(p.pie)}</small>` : ''}`;
}

// Íconos de las tecnologías: logos de marca de simple-icons (CC0) y, para las que no tienen
// logo ahí, un dibujo genérico de línea. Una tecnología nueva sin entrada aquí lleva el genérico «codigo».
const MARCA: Record<string, string> = {
  'React': 'react', 'TypeScript': 'typescript', 'JavaScript': 'javascript', 'HTML': 'html5', 'CSS': 'css',
  'Vite': 'vite', 'Tailwind CSS': 'tailwindcss', 'Ant Design': 'antdesign', 'Radix UI': 'radixui', 'Chart.js': 'chartdotjs',
  'Node.js': 'nodedotjs', 'Express': 'express', 'JWT': 'jsonwebtokens', 'Zod': 'zod', 'Python': 'python', 'FastAPI': 'fastapi',
  'Supabase': 'supabase', 'Edge Functions': 'supabase', 'Storage': 'supabase', 'PostgreSQL': 'postgresql',
  'MongoDB': 'mongodb', 'Mongoose': 'mongoose', 'Sharp': 'sharp', 'Google OAuth': 'google', 'Claude API': 'claude',
  'Docker': 'docker', 'Nginx': 'nginx', 'Monorepo con pnpm': 'pnpm', 'Git y GitHub': 'github',
};
const GENERICO: Record<string, string> = {
  nube: 'M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 17.9 9a4.25 4.25 0 0 1-.4 9.5Z',
  documento: 'M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8ZM14 3v5h5M9 13h6M9 17h4',
  tabla: 'M4 5h16v14H4ZM4 10h16M4 15h16M10 5v14',
  escudo: 'M12 3l7 3v6c0 4.4-3 7.6-7 9-4-1.4-7-4.6-7-9V6ZM9 12l2 2 4-4',
  logica: 'M9 5c-2 0-2.5 1-2.5 3s-.5 3-2.5 4c2 1 2.5 2 2.5 4s.5 3 2.5 3M15 5c2 0 2.5 1 2.5 3s.5 3 2.5 4c-2 1-2.5 2-2.5 4s-.5 3-2.5 3',
  codigo: 'M8 7l-5 5 5 5M16 7l5 5-5 5',
};
const SIN_MARCA: Record<string, keyof typeof GENERICO> = {
  'AWS S3': 'nube', 'AWS Lambda': 'nube', 'AWS Rekognition': 'nube', 'jsPDF': 'documento', 'CSV': 'tabla', 'reCAPTCHA': 'escudo', 'SWI-Prolog': 'logica',
};
const porSlug = new Map(Object.values(simpleIcons).filter((i): i is simpleIcons.SimpleIcon => !!i && typeof i === 'object' && 'slug' in i).map(i => [i.slug, i]));
// el color de marca se oscurece lo necesario para leerse sobre el papel claro (contraste de 3:1)
function legible(hex: string) {
  let [r, g, b] = [0, 2, 4].map(i => parseInt(hex.slice(i, i + 2), 16));
  const lum = (c: number[]) => c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : ((v + .055) / 1.055) ** 2.4; }).reduce((a, v, i) => a + v * [.2126, .7152, .0722][i], 0);
  while ((1.05 / (lum([r, g, b]) + .05)) < 3) [r, g, b] = [r, g, b].map(v => Math.round(v * .9));
  return '#' + [r, g, b].map(v => v.toString(16).padStart(2, '0')).join('');
}
function tecnologia(nombre: string) {
  const marca = porSlug.get(MARCA[nombre]);
  const svg = marca
    ? `<svg class="ti" viewBox="0 0 24 24" aria-hidden="true" style="color:${legible(marca.hex)}"><path fill="currentColor" d="${marca.path}"/></svg>`
    : `<svg class="ti gen" viewBox="0 0 24 24" aria-hidden="true"><path d="${GENERICO[SIN_MARCA[nombre] ?? 'codigo']}"/></svg>`;
  return `<li class="tec">${svg}${esc(nombre)}</li>`;
}

// El cuerpo en Markdown se parte en páginas por cada `***`.
// Una página que solo trae una imagen es una captura con pie.
function paginas(html: string, libreta: boolean, base: string) {
  return html
    .split(/<hr\s*\/?>/)
    .map(h => h.trim().replace(/<(h\d) id="[^"]*">/g, '<$1>')
      // el botón de la libreta va suelto, no dentro de un párrafo
      .replace(/<p>(<a class="pbtn"[^>]*>[^<]*<\/a>)<\/p>/g, '$1'))
    .filter(Boolean)
    .map(h => {
      const img = h.match(/^<p><img src="([^"]+)" alt="([^"]*)"[^>]*><\/p>$/);
      if (img) return ['pic', img[1].startsWith('/') ? base + img[1].slice(1) : img[1], img[2]];
      return [libreta ? 'hand' : 'text', h];
    });
}

export async function datosLibros(base: string, email: string) {
  const libros = (await getCollection('libros')).sort((a, b) => a.data.orden - b.data.orden);
  const books: Record<string, unknown> = {};
  for (const { id, data: d, rendered } of libros) {
    books[id] = {
      w: d.lomo.ancho, h: d.lomo.alto, d: d.lomo.grosor,
      cls: CLASE[d.portada.estilo], colors: `--cb:${d.lomo.fondo};--ci:${d.lomo.tinta}`, spineBg: d.lomo.fondo, spineFg: d.lomo.tinta, spine: d.lomo.texto,
      tag: d.etiqueta, cover: portadaHTML(d.portada), blurb: d.contraportada,
      meta: d.meta, title: d.titulo, short: d.nombreCorto ?? d.titulo, subtitle: d.subtitulo ?? '', lead: d.resumen,
      stack: d.stack.map(g => ({ area: esc(g.area), items: g.items.map(tecnologia) })),
      note: d.libreta, pages: paginas(rendered?.html ?? '', d.libreta, base),
    };
  }
  return {
    books, order: libros.map(l => l.id),
    mail: `mailto:${email}?subject=${encodeURIComponent('Cotización')}`,
  };
}
