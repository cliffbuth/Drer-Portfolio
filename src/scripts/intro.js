import { BOOKS, ORDER, items, reduce, route, curS, state } from './estante.js';

/* =========================================================
   Intro: "Drer" se escribe a mano, contador, portadas que
   flotan y los libros bajan a su lugar en el estante
   ========================================================= */
const intro = document.getElementById('intro'), room = document.getElementById('room'), telon = document.getElementById('telon');
const sig = document.getElementById('sig'), lemaEl = document.getElementById('lema'), countEl = document.getElementById('count'), carga = document.getElementById('carga'), orbit = document.getElementById('orbit');
let introTimers = [], orbitRun = null;
const later = (ms, f) => introTimers.push(setTimeout(f, ms));
function typeText(t, ms) { let i = 0; const step = () => { lemaEl.textContent = t.slice(0, ++i); if (i < t.length) later(ms, step); }; step(); }
function ease(t) { return 1 - Math.pow(1 - t, 3); }
function playIntro() {
  if (reduce) { finishIntro(true); return; }
  state.introOver = false;
  intro.style.display = ''; intro.style.opacity = 1; intro.classList.remove('done');
  document.body.classList.add('hide-ui');
  items.querySelectorAll('.book').forEach(b => b.style.opacity = 0);
  telon.getAnimations().forEach(a => a.cancel()); sig.getAnimations().forEach(a => a.cancel());
  lemaEl.textContent = ''; orbit.innerHTML = ''; sig.classList.remove('write', 'ink'); sig.style.cssText = '';
  [lemaEl, carga, document.getElementById('skip')].forEach(e => e.style.opacity = '');
  void sig.offsetWidth; sig.classList.add('write');
  // carga 0 → 100, línea fina y número
  const t0 = performance.now();
  (function cnt(now) { const p = Math.min(1, (now - t0) / 5000), e = p * p * (3 - 2 * p); countEl.textContent = Math.round(e * 100); carga.style.setProperty('--p', e); if (p < 1 && !state.introOver) requestAnimationFrame(cnt); })(t0);
  // la firma se encoge y se vuelve el logo del encabezado
  later(2500, dockSig);
  // portadas girando alrededor del centro
  later(2500, () => {
    ORDER.forEach(id => {
      const b = BOOKS[id], c = document.createElement('div');
      c.className = `ocover cover cloth ${b.cls}`; c.innerHTML = b.cover; c.style.cssText += b.colors; c.dataset.id = id; orbit.appendChild(c);
    });
    const covers = [...orbit.children], s = curS();
    const R = 300 * s, t1 = performance.now();
    (function spin(now) {
      const t = (now - t1) / 1000;
      covers.forEach((c, i) => {
        const a = t * .9 + i * Math.PI * 2 / covers.length;
        c.style.opacity = Math.min(1, t * 1.5);
        c.style.transform = `translate3d(${Math.sin(a) * R}px, ${Math.sin(a * 1.3 + i) * 18 * s}px, ${Math.cos(a) * R - R}px) rotateY(${a * 57.3 * .35}deg)`;
        c.style.filter = `brightness(${.78 + .22 * (Math.cos(a) * .5 + .5)})`;
      });
      if (!state.introOver) orbitRun = requestAnimationFrame(spin);
    })(t1);
  });
  later(2900, () => typeText('Webs y sistemas\na la medida.', 42));
  // sube el telón y las portadas bajan a su lugar en el estante
  later(5000, landBooks);
}
// lleva el punto medio de la línea base de la firma al del logo, a la misma escala
function dockSig() {
  const logo = document.getElementById('logo'), text = sig.querySelector('text');
  const probe = document.createElement('span'); probe.style.cssText = 'display:inline-block;width:0;height:0;vertical-align:baseline';
  logo.appendChild(probe); const base = probe.getBoundingClientRect().top; probe.remove();
  const lr = logo.getBoundingClientRect(), sr = sig.getBoundingClientRect(), u = sr.width / 640;
  const k = parseFloat(getComputedStyle(logo).fontSize) / (220 * u);
  const dx = lr.left + lr.width / 2 - (sr.left + 320 * u), dy = base - (sr.top + 210 * u);
  sig.style.transformOrigin = `${320 * u}px ${210 * u}px`;
  sig.animate([{ transform: 'translate(-50%, -50%)' }, { transform: `translate(-50%, -50%) translate(${dx}px, ${dy}px) scale(${k})` }],
    { duration: 950, easing: 'cubic-bezier(.65,0,.2,1)', fill: 'forwards' });
}
// cada portada gira de canto y cae en el lugar de su libro, mientras el telón azul sube
function landBooks() {
  cancelAnimationFrame(orbitRun);
  [lemaEl, carga, document.getElementById('skip')].forEach(e => e.style.opacity = 0);
  telon.animate([{ clipPath: 'inset(0 0 0 0)' }, { clipPath: 'inset(0 0 100% 0)' }], { duration: 1150, delay: 120, easing: 'cubic-bezier(.7,0,.2,1)', fill: 'forwards' });
  later(900, () => sig.classList.add('ink'));
  const covers = [...orbit.children], s = curS();
  covers.forEach((c, i) => {
    const book = items.querySelector(`.book[data-id="${c.dataset.id}"]`), r = book.getBoundingClientRect(), o = orbit.getBoundingClientRect();
    const tx = r.left + r.width / 2 - o.left, ty = r.top + r.height / 2 - o.top;
    c.animate([{ transform: c.style.transform, filter: c.style.filter }, { transform: `translate3d(${tx}px, ${ty}px, 0) scale(${r.height / 245 / s}) rotateY(90deg)`, filter: 'brightness(1)' }],
      { duration: 1100, delay: i * 140, easing: 'cubic-bezier(.6,0,.2,1)', fill: 'forwards' })
      .onfinish = () => { c.style.opacity = 0; c.style.visibility = 'hidden'; };
    // el libro del estante aparece mientras la portada termina de girar de canto
    later(i * 140 + 760, () => book.animate([{ opacity: 0, transform: 'translate3d(0,0,60px) rotateY(-70deg)' }, { opacity: 1, transform: 'translate3d(0,0,0) rotateY(0)' }], { duration: 700, easing: 'cubic-bezier(.16,1,.3,1)', fill: 'forwards' }).onfinish = () => { book.style.opacity = 1; book.getAnimations().forEach(a => a.cancel()); });
  });
  later(1100 + covers.length * 140 + 200, () => finishIntro());
}
function finishIntro(instant) {
  state.introOver = true; introTimers.forEach(clearTimeout); introTimers = []; cancelAnimationFrame(orbitRun);
  items.querySelectorAll('.book').forEach(b => { b.style.opacity = 1; });
  intro.classList.add('done'); intro.style.transition = instant ? '' : 'opacity .6s'; intro.style.opacity = 0;
  setTimeout(() => { intro.style.display = 'none'; }, instant ? 0 : 600);
  document.body.classList.remove('hide-ui');
  try { sessionStorage.setItem('introVista', '1'); } catch (e) {}
  if (location.hash) setTimeout(route, instant ? 0 : 650);
}
document.getElementById('skip').onclick = () => finishIntro();

let seen = false; try { seen = sessionStorage.getItem('introVista') === '1'; } catch (e) {}
if (seen && !location.search.includes('intro')) finishIntro(true); else playIntro();
