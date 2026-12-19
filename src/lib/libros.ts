import { getCollection } from 'astro:content';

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
  return `${deco}${h3}${esc(p.titulo)}</h3>${orn}${lineas}<small>${esc(p.pie)}</small>`;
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
      year: d.meta.match(/\d{4}/)?.[0] ?? '',
      stack: d.stack.map(g => ({ area: esc(g.area), items: g.items.map(esc) })),
      note: d.libreta, pages: paginas(rendered?.html ?? '', d.libreta, base),
    };
  }
  return {
    books, order: libros.map(l => l.id),
    mail: `mailto:${email}?subject=${encodeURIComponent('Cotización')}`,
  };
}
