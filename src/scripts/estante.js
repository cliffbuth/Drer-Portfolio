import { PageFlip } from 'page-flip/dist/js/page-flip.module.js';

const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
// estado compartido con la intro: las rutas esperan a que termine
export const state = { introOver: false };

/* =========================================================
   Datos: los libros del estante, desde src/content/libros/
   ========================================================= */
const DATA = JSON.parse(document.getElementById('datos-libros').textContent);
export const BOOKS = DATA.books, ORDER = DATA.order;
const MAIL = DATA.mail;
export function curS() { return parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--s')) || 1; }

/* =========================================================
   Escala de la escena
   ========================================================= */
function layout() {
  const W = innerWidth, H = innerHeight;
  const s = Math.max(.42, Math.min(1, W / 1180, H / 880));
  const root = document.documentElement.style;
  root.setProperty('--s', s);
  root.setProperty('--shelf-y', Math.round(H * .1 + 470 * s) + 'px');
}
layout(); addEventListener('resize', layout);

/* =========================================================
   Libros en el estante
   ========================================================= */
const items = document.getElementById('items');
function bookEl(id) {
  const b = BOOKS[id];
  const el = document.createElement('div');
  el.className = 'book'; el.dataset.id = id;
  el.style.cssText = `--w:${b.w}px;--h:${b.h}px;--d:${b.d}px;--fg:${b.spineFg};--bg:${b.spineBg}`;
  el.innerHTML = `
    <div class="spine cloth" style="background-color:${b.spineBg}">${b.note
      ? `<span class="mark" style="margin-top:auto;margin-bottom:auto">D</span>`
      : `<span class="band"></span><span class="t" style="font-size:calc(var(--s) * ${b.w * .42}px)">${b.spine}</span><span class="mark">DE</span>`}</div>
    <div class="side front"><div class="cover cloth ${b.cls}" style="--cw:calc(var(--s) * ${b.d}px);${b.colors}">${b.cover}</div><div class="glare"></div></div>
    <div class="side reverso cloth" style="background-color:${b.spineBg}"></div>
    <div class="top"></div>
    <div class="fore"></div>`;
  return el;
}
const roomEl = document.getElementById('room'), capEl = document.getElementById('cap');
let peekTimer = null;
function peek(id) {
  if (cur) return;
  clearTimeout(peekTimer);
  items.querySelectorAll('.slot.peek').forEach(sl => sl.dataset.id !== id && sl.classList.remove('peek'));
  const slot = items.querySelector(`.slot[data-id="${id}"]`);
  slot.classList.add('peek'); lean(slot);
  const b = BOOKS[id], h = capEl.querySelector('h2'), p = capEl.querySelector('p');
  const title = b.short;
  if (h.textContent !== title) {
    h.textContent = title; p.textContent = b.tag.split(' · ')[1];
    // el título cambia con un desenfoque breve; la segunda línea llega un poco después
    if (!reduce) [h, p].forEach((el, i) => el.animate([{ opacity: 0, filter: 'blur(6px)', transform: 'translateY(5px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 420, delay: i * 70, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'backwards' }));
  }
  roomEl.classList.add('peeking');
  preload(id);
}
// al salir de un libro se espera un instante: si el mouse pasa al vecino no se cierra y abre de golpe
function unpeek() { clearTimeout(peekTimer); peekTimer = setTimeout(endPeek, 120); }
function endPeek() { clearTimeout(peekTimer); items.querySelectorAll('.slot.peek').forEach(sl => sl.classList.remove('peek')); lean(null); roomEl.classList.remove('peeking'); }
// los libros de al lado se recargan hacia afuera, como en un estante de verdad
function lean(slot) {
  items.querySelectorAll('.slot').forEach(sl => {
    const l = slot && sl.nextElementSibling === slot, r = slot && sl.previousElementSibling === slot;
    sl.classList.toggle('lean-l', !!l); sl.classList.toggle('lean-r', !!r);
  });
}
function preload(id) { BOOKS[id].pages.forEach(p => { if (p[0] === 'pic') new Image().src = p[1]; }); }
// la libreta va a la izquierda del bonsái y los proyectos a la derecha; cada grupo lleva su rótulo en la repisa
const bonsaiEl = document.getElementById('bonsai');
const grupo = (cls, rotulo) => { const g = document.createElement('div'); g.className = 'grupo ' + cls; g.innerHTML = `<span class="rotulo">${rotulo}</span>`; return g; };
const gSobre = grupo('g-sobre', 'Sobre mí'), gProy = grupo('g-proy', 'Proyectos');
items.insertBefore(gSobre, bonsaiEl); items.appendChild(gProy);
ORDER.forEach(id => {
  const b = BOOKS[id], slot = document.createElement('div'); slot.className = 'slot'; slot.dataset.id = id;
  slot.style.cssText = `--w:${b.w}px;--h:${b.h}px;--d:${b.d}px`;
  const el = bookEl(id);
  el.tabIndex = 0; el.setAttribute('role', 'button'); el.setAttribute('aria-label', `Abrir ${b.tag}`);
  // en el estante lo saca a la pared; ya en la pared, el mismo clic lo abre
  const open = () => { if (!cur) location.hash = 'libro/' + id; else if (cur === id && !reading && stage.classList.contains('text-in')) go(`#libro/${id}/leer`); };
  el.addEventListener('click', open);
  el.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); open(); } });
  slot.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') peek(id); });
  slot.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') unpeek(); });
  el.addEventListener('focus', () => { if (el.matches(':focus-visible')) peek(id); });
  el.addEventListener('blur', unpeek);
  slot.appendChild(el);
  slot.insertAdjacentHTML('afterbegin', '<div class="shadow-w"></div>');
  slot.insertAdjacentHTML('beforeend', '<div class="shadow-b"></div>');
  (b.note ? gSobre : gProy).insertBefore(slot, (b.note ? gSobre : gProy).querySelector('.rotulo'));
});
gProy.insertBefore(Object.assign(document.createElement('div'), { className: 'bookend', ariaHidden: 'true' }), gProy.querySelector('.rotulo'));
if (matchMedia('(hover: none)').matches) document.querySelector('.hint').textContent = 'Toca un libro para abrirlo';

/* =========================================================
   Clic en un libro: sale del estante y se planta en la pared
   con una descripción corta. "Ver detalles" lo abre como un
   libro de verdad: la tapa gira y las hojas se pasan.
   ========================================================= */
const stage = document.getElementById('stage'), ptxt = document.getElementById('ptxt'), area = document.getElementById('area');
const mount = document.getElementById('mount'), flywrap = document.getElementById('flywrap'), backLink = document.getElementById('back');
const reader = document.getElementById('reader'), rctl = document.getElementById('rctl'), rcount = document.getElementById('rcount');
const rprev = document.getElementById('rprev'), rnext = document.getElementById('rnext'), zoom = document.getElementById('zoom');
zoom.appendChild(new Image());
const PROJECTS = ORDER.filter(k => !BOOKS[k].note);
let cur = null, geo = null, pf = null, rgeo = null, reading = false, flipWaiter = null;

const T = (x, y, z, sc, ry) => `translate3d(${x}px, ${y}px, ${z}px) scale(${sc}) rotateY(${ry}deg)`;
const wait = ms => new Promise(r => setTimeout(r, ms));
const isMobile = () => innerWidth <= 760;
// anima con WAAPI y deja el estado final escrito en el elemento
async function play(el, frames, opts) {
  const a = el.animate(frames, { ...opts, fill: 'forwards' });
  try { await a.finished; } catch (e) { return; }
  el.style.transform = frames[frames.length - 1].transform; a.cancel();
}

/* ---------- descripción corta ---------- */
function fillStage(id) {
  const b = BOOKS[id], note = !!b.note;
  ptxt.innerHTML = (b.meta ? `<p class="meta">${b.meta}</p>` : '') + `<h2 id="ptitle" tabindex="-1">${b.title}</h2><p class="lead">${b.lead}</p>` +
    (b.stack.length ? `<ul class="stack" aria-label="Tecnologías">${b.stack.flatMap(g => g.items).filter((t, i, a) => a.indexOf(t) === i).join('')}</ul>` : '') +
    (note ? `<ul class="contact"><li><a href="mailto:cliffbuth@gmail.com">cliffbuth@gmail.com</a></li><li><a href="https://www.instagram.com/_drer_/" target="_blank" rel="noopener">Instagram · @_drer_</a></li><li><a href="https://github.com/cliffbuth" target="_blank" rel="noopener">GitHub · cliffbuth</a></li></ul>` : '') +
    `<div class="acts"><a class="btn solid" href="#libro/${id}/leer">${note ? 'Abrir la libreta' : 'Ver detalles'}<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path class="shaft" d="M3 8h9"/><path class="head" d="M8.5 4l4 4-4 4"/></svg></a>` +
    `<a class="btn" href="${MAIL}">${note ? 'Escribirme un correo' : 'Pedir cotización'}<svg class="arr" viewBox="0 0 16 16" aria-hidden="true"><path class="shaft" d="M3 8h9"/><path class="head" d="M8.5 4l4 4-4 4"/></svg></a></div>`;
  [...ptxt.children].forEach((c, i) => c.style.transitionDelay = (i * .09) + 's');
}

/* ---------- dónde queda el libro en la pared ---------- */
function geometry(id) {
  const b = BOOKS[id], s = curS(), r = b.d / b.h;
  const W = area.getBoundingClientRect().width;
  let ch;
  if (isMobile()) {
    ch = Math.min(innerHeight * .4, W * .62 / r);
    area.style.setProperty('--area-h', (ch + 24) + 'px');
  } else {
    area.style.removeProperty('--area-h');
    ch = Math.min(area.getBoundingClientRect().height * .8, 600, W * .9 / r);
  }
  const cw = ch * r, H = area.getBoundingClientRect().height, k = ch / (b.h * s);
  // la portada queda en el plano de la pantalla: sin deformación ni cambio de tamaño por la perspectiva
  return { id, s, ch, cw, k, mx: (W - cw) / 2, my: isMobile() ? 6 : (H - ch) / 2,
    zf: s / 2 * (b.d - k * b.w), bw: b.w * s, bh: b.h * s, oz: -b.d * s / 2 };
}
function applyGeo(g) { Object.assign(mount.style, { left: g.mx + 'px', top: g.my + 'px', width: g.cw + 'px', height: g.ch + 'px' }); }
const finalT = g => T(0, 0, g.zf, g.k, -90);
function placeBook(book, g) {
  Object.assign(book.style, { position: 'absolute', left: (g.cw - g.bw) / 2 + 'px', top: (g.ch - g.bh) / 2 + 'px', transformOrigin: `50% 50% ${g.oz}px` });
}
function wrapAtMount() {
  const m = mount.getBoundingClientRect();
  Object.assign(flywrap.style, { left: m.left + 'px', top: m.top + 'px', width: m.width + 'px', height: m.height + 'px' });
  return m;
}

/* ---------- abrir: del estante a la pared ---------- */
async function openBook(id) {
  cur = id; endPeek();
  const book = items.querySelector(`.book[data-id="${id}"]`), slot = book.parentElement;
  const peeked = slot.classList.contains('peek');
  fillStage(id);
  stage.hidden = false; stage.scrollTop = 0; stage.classList.remove('text-in', 'text-out');
  document.body.classList.add('presenting');
  const g = geo = geometry(id); applyGeo(g);

  // el hueco se queda en el estante
  slot.style.width = slot.getBoundingClientRect().width + 'px';
  const face = book.querySelector(peeked ? '.side.front' : '.spine'), from = face.getBoundingClientRect();
  wrapAtMount(); book.classList.add('loose'); placeBook(book, g);

  if (reduce) { book.style.transform = finalT(g); mount.appendChild(book); return landed(); }

  // punto de partida: el libro exactamente donde estaba en el estante
  flywrap.appendChild(book);
  const ry0 = peeked ? -90 : 0, z0 = peeked ? 34 * g.s : 0;
  let dx = 0, dy = 0, sc = 1;
  for (let i = 0; i < 3; i++) {
    book.style.transform = T(dx, dy, z0, sc, ry0);
    const r = face.getBoundingClientRect();
    sc *= from.height / r.height;
    dx += (from.left + from.width / 2) - (r.left + r.width / 2);
    dy += (from.top + from.height / 2) - (r.top + r.height / 2);
  }
  book.style.transform = T(dx, dy, z0, sc, ry0);
  setTimeout(() => stage.classList.add('text-in'), 360);
  await play(book, [
    { transform: T(dx, dy, z0, sc, ry0), easing: 'cubic-bezier(.3,0,.25,1)' },
    { transform: T(dx * .86, dy * .86 - g.bh * .1, 180 * g.s, sc, peeked ? -90 : -42), offset: .26, easing: 'cubic-bezier(.22,.7,.25,1)' },
    { transform: T(0, -4, g.zf, g.k * 1.012, -91), offset: .84, easing: 'cubic-bezier(.3,0,.3,1)' },
    { transform: finalT(g) },
  ], { duration: 860 });
  mount.appendChild(book);
  landed();
}
function landed() {
  stage.classList.add('text-in');
  ptxt.querySelector('#ptitle').focus({ preventScroll: true });
}

/* ---------- cerrar: de la pared a su hueco ---------- */
async function closeBook(opts = {}) {
  untilt();
  const id = cur, g = geo, book = mount.querySelector('.book'), slot = items.querySelector(`.slot[data-id="${id}"]`);
  stage.classList.remove('text-in'); stage.classList.add('text-out');
  const m = wrapAtMount();
  book.style.transform = finalT(g); flywrap.appendChild(book);
  stage.hidden = true; document.body.classList.remove('presenting');
  slot.style.width = '';   // el hueco se cierra mientras el libro regresa
  if (!reduce) {
    const sr = slot.getBoundingClientRect(), w = book.offsetWidth;
    const tx = sr.left + sr.width / 2, ty = sr.top + sr.height / 2;
    const dx = tx - (m.left + m.width / 2), dy = ty - (m.top + m.height / 2);
    await play(book, [
      { transform: finalT(g), easing: 'cubic-bezier(.45,0,.2,1)' },
      { transform: T(dx * .85, dy * .85 - g.bh * .08, 150 * g.s, 1, -36), offset: .6, easing: 'cubic-bezier(.2,.6,.2,1)' },
      { transform: T(dx, dy, 0, 1, 0) },
    ], { duration: 640 });
  }
  ['position', 'left', 'top', 'transform', 'transform-origin'].forEach(p => book.style.removeProperty(p));
  slot.prepend(book); book.classList.remove('loose');
  stage.classList.remove('text-out'); cur = null; geo = null;
  if (opts.focus !== false) book.focus({ preventScroll: true });
}

/* ---------- páginas del libro ---------- */
const stackList = b => `<dl class="stk">${b.stack.map(g => `<dt>${g.area}</dt><dd><ul>${g.items.join('')}</ul></dd>`).join('')}</dl>`;
function pagesFor(id) {
  const b = BOOKS[id];
  const cover = `<div class="pf hard" data-density="hard"><div class="cover cloth ${b.cls}" style="--cw:var(--pw);${b.colors}">${b.cover}</div></div>`;
  const back = `<div class="pf hard back" data-density="hard"><div class="cover cloth ${b.cls}" style="--cw:var(--pw);${b.colors}"><p>${b.blurb}</p><div class="orn"></div><span class="mk">DE</span></div></div>`;
  let inner;
  if (b.note) {
    inner = b.pages.map(p => `<div class="pf hand"><div class="in">${p[1]}</div></div>`);
    // en la libreta, las tecnologías que más uso van antes de la última hoja
    if (b.stack.length) inner.splice(inner.length - 1, 0, `<div class="pf hand"><div class="in"><h3>Con qué trabajo</h3>${stackList(b)}</div></div>`);
  } else {
    const next = PROJECTS[(PROJECTS.indexOf(id) + 1) % PROJECTS.length];
    inner = [`<div class="pf title"><div class="in"><h3>${b.title}</h3><p>${b.subtitle}</p></div></div>`]
      .concat(b.pages.map(p => p[0] === 'pic'
        ? `<div class="pf"><div class="in"><figure><button type="button" data-zoom="${p[1]}" data-alt="${p[2]}" aria-label="Ampliar: ${p[2]}"><img src="${p[1]}" alt="${p[2]}"></button><figcaption>${p[2]}</figcaption></figure></div></div>`
        : `<div class="pf"><div class="in">${p[1].replace(/<(\/?)h4>/g, '<$1h3>')}</div></div>`))
      .concat(b.stack.length ? [`<div class="pf"><div class="in"><h3>Tecnologías</h3>${stackList(b)}</div></div>`] : [])
      .concat(`<div class="pf"><div class="in"><h3>¿Hablamos?</h3><p>Cuéntame qué necesitas, para quién es y para cuándo. Te respondo con una propuesta clara.</p><a class="pbtn" href="${MAIL}">Pedir cotización</a>` +
        (next !== id ? `<a class="next" href="#libro/${next}">Siguiente: ${BOOKS[next].title} →</a>` : '') + `</div></div>`);
  }
  if (inner.length % 2) inner.push(`<div class="pf"><div class="in"></div></div>`);
  // folios en las páginas interiores
  inner = inner.map((h, i) => h.replace(/<\/div><\/div>$/, `</div><span class="folio" aria-hidden="true">${i + 1}</span></div>`));
  return [cover, ...inner, back].join('');
}

/* ---------- dónde queda el libro abierto ---------- */
function readerGeometry(id) {
  const b = BOOKS[id], r = b.d / b.h, portrait = isMobile();
  const room = innerHeight - 64 - 96;   // barra de arriba y controles de abajo
  let ph = Math.min(room, 760, (innerWidth * (portrait ? .9 : .92)) / ((portrait ? 1 : 2) * r));
  const pw = Math.round(ph * r); ph = Math.round(ph);
  // en vertical StPageFlip usa todo el ancho y centra la página él mismo
  const bw = portrait ? innerWidth : pw * 2, left = portrait ? 0 : Math.round((innerWidth - bw) / 2);
  return { portrait, pw, ph, bw, left, top: Math.round(64 + (room - ph) / 2),
    // cerrado, la tapa queda en la mitad derecha: se centra corriendo el libro media página
    shift: portrait ? 0 : -pw / 2,
    coverX: portrait ? (innerWidth - pw) / 2 : left + pw - pw / 2 };
}
function buildReader(id, start = 0) {
  const g = rgeo = readerGeometry(id);
  reader.querySelector('.rbook')?.remove();
  const el = document.createElement('div'); el.className = 'rbook';
  Object.assign(el.style, { left: g.left + 'px', top: g.top + 'px', width: g.bw + 'px', height: g.ph + 'px' });
  el.style.setProperty('--pw', g.pw + 'px');
  el.style.transform = start === 0 ? `translateX(${g.shift}px)` : 'none';
  el.classList.toggle('portrait', g.portrait);
  el.innerHTML = pagesFor(id);
  el.querySelectorAll('.pf').forEach(p => p.style.setProperty('--pf', Math.max(15, Math.min(18, g.pw * .036)) + 'px'));
  reader.prepend(el);
  rctl.style.top = (g.top + g.ph + 26) + 'px';
  pf = new PageFlip(el, { width: g.pw, height: g.ph, size: 'fixed', showCover: true, usePortrait: g.portrait,
    drawShadow: true, maxShadowOpacity: .45, flippingTime: reduce ? 1 : 900, mobileScrollSupport: false, startPage: start, showPageCorners: !reduce });
  pf.loadFromHTML(el.querySelectorAll('.pf'));
  pf.on('flip', e => { if (flipWaiter) { flipWaiter(); flipWaiter = null; } syncCount(); el.style.transform = closedShift(e.data); el.dataset.vista = vista(e.data); });
  pf.on('changeState', e => { if (e.data === 'user_fold' || e.data === 'flipping') { el.style.transform = 'none'; if (!closing) el.dataset.vista = 'abierto'; } });
  el.dataset.vista = vista(start);
  syncCount();
  return el;
}
// qué mitades del libro se ven: la sombra va solo debajo de ellas
function vista(i) { const n = pf ? pf.getPageCount() : Infinity; return i === 0 ? 'tapa' : i >= n - 1 && !rgeo.portrait ? 'contra' : 'abierto'; }
// cerrado (portada o contraportada) el libro ocupa media página: se corre para quedar al centro
function closedShift(i) { const n = pf.getPageCount(); return i === 0 ? `translateX(${rgeo.shift}px)` : i === n - 1 && !rgeo.portrait ? `translateX(${-rgeo.shift}px)` : 'none'; }
function syncCount() {
  if (!pf) return;
  // se cuentan las hojas interiores, igual que los folios impresos en cada página
  const i = pf.getCurrentPageIndex(), n = pf.getPageCount(), inner = n - 2, two = !rgeo.portrait && i > 0 && i < n - 1;
  rcount.textContent = i === 0 ? 'Portada' : i === n - 1 ? 'Contraportada' : two ? `Páginas ${i}–${i + 1} de ${inner}` : `Página ${i} de ${inner}`;
  rprev.disabled = i === 0; rnext.disabled = i >= n - (two ? 2 : 1);
}
const flipDone = () => new Promise(res => { const t = setTimeout(() => { flipWaiter = null; res(); }, 1600); flipWaiter = () => { clearTimeout(t); res(); }; });

/* ---------- ver detalles: la portada de la pared se vuelve el libro que se abre ---------- */
async function openReader() {
  untilt();
  const id = cur; reading = true;
  stage.classList.remove('text-in'); stage.classList.add('text-out');
  document.body.classList.add('reading');
  backLink.textContent = '← Cerrar el libro'; backLink.href = `#libro/${id}`;
  reader.hidden = false;
  const el = buildReader(id), g = rgeo;
  el.style.visibility = 'hidden';
  // la portada de la pared viaja al lugar de la tapa cerrada
  const m = mount.getBoundingClientRect(), sc = g.ph / m.height;
  const tx = g.coverX, ty = g.top;
  if (!reduce) await play(mount, [{ transform: 'none' }, { transform: `translate(${tx - m.left}px, ${ty - m.top}px) scale(${sc})` }], { duration: 620, easing: 'cubic-bezier(.65,0,.25,1)' });
  el.style.visibility = ''; mount.style.visibility = 'hidden';
  if (!reduce) await wait(60);
  pf.flipNext();
  el.style.transform = 'none';
  await flipDone();
  rctl.classList.add('on');
  rnext.focus({ preventScroll: true });
}
let closing = false;
async function closeReader() {
  const id = cur, el = reader.querySelector('.rbook'), g = rgeo;
  closing = true;
  rctl.classList.remove('on');
  if (pf.getCurrentPageIndex() !== 0) {
    const d = flipDone();
    pf.flip(0); el.style.transform = `translateX(${g.shift}px)`; el.dataset.vista = 'tapa';
    await d;
  }
  // la tapa cerrada vuelve a ser la portada de la pared
  const m = mount.getBoundingClientRect(), base = mount.style.transform;
  closing = false;
  mount.style.visibility = ''; pf.destroy(); pf = null; reader.querySelector('.rbook')?.remove(); reader.hidden = true;
  document.body.classList.remove('reading');
  backLink.textContent = '← Volver al estante'; backLink.href = '#';
  if (!reduce && base) await play(mount, [{ transform: base }, { transform: 'none' }], { duration: 560, easing: 'cubic-bezier(.65,0,.25,1)' });
  mount.style.transform = '';
  stage.classList.remove('text-out'); stage.classList.add('text-in');
  reading = false;
  if (cur === id) ptxt.querySelector('.btn.solid')?.focus({ preventScroll: true });
}
rprev.onclick = () => pf && pf.flipPrev();
rnext.onclick = () => pf && pf.flipNext();
function openZoom(src, alt) { const im = zoom.querySelector('img'); im.src = src; im.alt = alt; zoom.hidden = false; zoom.tabIndex = -1; zoom.focus(); }
zoom.onclick = () => { zoom.hidden = true; };
reader.addEventListener('click', e => { const z = e.target.closest('[data-zoom]'); if (z) openZoom(z.dataset.zoom, z.dataset.alt); });
// un clic afuera del libro abierto lo cierra; si el clic empezó en el libro (arrastrar una hoja) no cuenta
const insideBook = t => t.closest('.rbook, .rctl, .stage-bar, .zoom');
let downOutside = false;
stage.addEventListener('pointerdown', e => { downOutside = reading && !insideBook(e.target); });
stage.addEventListener('click', e => {
  if (!reading || !pf || !downOutside || insideBook(e.target)) return;
  downOutside = false; go(`#libro/${cur}`);
});

/* ---------- rutas: #libro/sas es la pared, #libro/sas/leer el libro abierto ---------- */
let chain = Promise.resolve();
function route() { chain = chain.then(doRoute).catch(e => console.error(e)); return chain; }
async function doRoute() {
  if (!state.introOver) return;
  const m = location.hash.match(/^#libro\/(\w+)(\/leer)?/), want = m && BOOKS[m[1]] ? m[1] : null, read = !!(want && m[2]);
  if (want && want === cur) {
    if (read && !reading) await openReader();
    else if (!read && reading) await closeReader();
    return;
  }
  if (cur) { if (reading) await closeReader(); await closeBook({ focus: !want }); }
  if (want) { await openBook(want); if (read) await openReader(); }
}
addEventListener('hashchange', route);
function go(hash) { history.pushState(null, '', hash || location.pathname + location.search); route(); }
backLink.onclick = e => { e.preventDefault(); go(reading ? `#libro/${cur}` : ''); };
document.getElementById('logo').onclick = e => { e.preventDefault(); if (cur) go(''); };
addEventListener('keydown', e => {
  if (!cur) return;
  if (e.key === 'Escape') { if (!zoom.hidden) zoom.hidden = true; else go(reading ? `#libro/${cur}` : ''); return; }
  if (reading && pf && (e.key === 'ArrowRight' || e.key === 'ArrowLeft')) { e.preventDefault(); e.key === 'ArrowRight' ? pf.flipNext() : pf.flipPrev(); return; }
  if (e.key === 'Tab') {   // el foco no sale de la vista abierta
    const f = [...stage.querySelectorAll('a[href], button')].filter(el => !el.closest('[hidden]') && !el.disabled && el.getClientRects().length && getComputedStyle(el).visibility !== 'hidden');
    if (!f.length) return;
    const i = f.indexOf(document.activeElement);
    if (e.shiftKey && i <= 0) { e.preventDefault(); f[f.length - 1].focus(); }
    else if (!e.shiftKey && (i === -1 || i === f.length - 1)) { e.preventDefault(); f[0].focus(); }
  }
});
addEventListener('resize', () => {
  if (!cur || !geo) return;
  const g = geo = geometry(cur); applyGeo(g);
  const book = mount.querySelector('.book'); if (book) { placeBook(book, g); book.style.transform = finalT(g); }
  if (reading && pf) {
    const i = pf.getCurrentPageIndex(); pf.destroy(); buildReader(cur, i);
    mount.style.transform = ''; const m = mount.getBoundingClientRect(), r = rgeo;
    mount.style.transform = `translate(${r.coverX - m.left}px, ${r.top - m.top}px) scale(${r.ph / m.height})`;
  }
});


/* ---------- la portada en la pared se inclina ---------- */
// la portada en la pared se inclina hacia donde está el mouse, con un reflejo mate que la recorre
const finePointer = matchMedia('(hover: hover) and (pointer: fine)');
const tilt = { x: 0, y: 0, tx: 0, ty: 0, raf: 0 };
function tiltTarget() {
  const b = mount.querySelector('.book');
  return b && geo && !reading && stage.classList.contains('text-in') && !b.getAnimations().length ? b : null;
}
function tiltT(g, x, y) { return `translate3d(0px, 0px, ${g.zf}px) rotateX(${y * -5}deg) rotateY(${x * 7}deg) scale(${g.k}) rotateY(-90deg)`; }
function tiltStep() {
  tilt.x += (tilt.tx - tilt.x) * .14; tilt.y += (tilt.ty - tilt.y) * .14;
  const b = tiltTarget(), moving = Math.abs(tilt.tx - tilt.x) > .002 || Math.abs(tilt.ty - tilt.y) > .002;
  if (b) b.style.transform = moving || tilt.tx || tilt.ty ? tiltT(geo, tilt.x, tilt.y) : finalT(geo);
  tilt.raf = moving && b ? requestAnimationFrame(tiltStep) : 0;
}
function untilt() {
  cancelAnimationFrame(tilt.raf); Object.assign(tilt, { x: 0, y: 0, tx: 0, ty: 0, raf: 0 });
  document.querySelectorAll('.book.tilting').forEach(b => b.classList.remove('tilting'));
}
area.addEventListener('pointermove', e => {
  if (reduce || !finePointer.matches || e.pointerType !== 'mouse') return;
  const b = tiltTarget(); if (!b) return;
  const r = mount.getBoundingClientRect(), cl = v => Math.max(-1, Math.min(1, v));
  tilt.tx = cl((e.clientX - r.left - r.width / 2) / (r.width / 2));
  tilt.ty = cl((e.clientY - r.top - r.height / 2) / (r.height / 2));
  const gl = b.querySelector('.glare');
  gl.style.setProperty('--gx', (50 + tilt.tx * 45) + '%'); gl.style.setProperty('--gy', (35 + tilt.ty * 40) + '%');
  b.classList.add('tilting');
  if (!tilt.raf) tilt.raf = requestAnimationFrame(tiltStep);
});
area.addEventListener('pointerleave', () => {
  tilt.tx = tilt.ty = 0;
  const b = tiltTarget(); if (!b) return;
  b.classList.remove('tilting');
  if (!tilt.raf) tilt.raf = requestAnimationFrame(tiltStep);
});

export { items, reduce, route };
