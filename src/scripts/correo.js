/* =========================================================
   Correo que se copia: cualquier enlace mailto copia la dirección y avisa
   ========================================================= */
const toast = document.getElementById('toast');
let toastTimer = null;
function say(html) {
  toast.querySelector('span').innerHTML = html;
  toast.classList.remove('on'); void toast.offsetWidth; toast.classList.add('on');
  clearTimeout(toastTimer); toastTimer = setTimeout(() => toast.classList.remove('on'), 2600);
}
async function copyText(t) {
  try { await navigator.clipboard.writeText(t); return true; } catch (e) {}
  const ta = document.createElement('textarea'); ta.value = t; ta.setAttribute('readonly', ''); ta.style.cssText = 'position:fixed;left:-9999px;opacity:0';
  document.body.appendChild(ta); ta.select(); let ok = false; try { ok = document.execCommand('copy'); } catch (e) {} ta.remove(); return ok;
}
// cualquier enlace de correo también lo copia: si no hay programa de correo configurado, igual queda a la mano
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="mailto:"]'); if (!a) return;
  const mail = decodeURIComponent(a.getAttribute('href').slice(7).split('?')[0]);
  copyText(mail).then(ok => { if (ok) say(`Correo copiado <b>${mail}</b>`); });
}, true);
