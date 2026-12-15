// Piezas de interfaz: hojas, avisos y celebraciones.
import { I } from "./art.js";

export const $ = (s, r = document) => r.querySelector(s);
export const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const MON = ["ene", "feb", "mar", "abr", "may", "jun", "jul", "ago", "sep", "oct", "nov", "dic"];
export const fmt = iso => { const p = String(iso).split("-"); return (p[2] ? +p[2] + " " : "") + (p[1] ? MON[+p[1] - 1] + " " : "") + p[0]; };
export const hm = m => { const h = Math.floor(m / 60), r = m % 60; return h ? `${h} h${r ? " " + r + " min" : ""}` : `${r} min`; };
export const hShort = m => m >= 600 ? Math.round(m / 60) + " h" : hm(m);
export const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
export const track = n => { try { window.track && window.track(n); } catch (e) {} };

// Hoja (abajo en celular, centrada en escritorio) con foco atrapado.
let lastFocus = null, onClose = null;
export function openSheet(title, html, opts = {}) {
  const sh = $("#sheet"), scrim = $("#scrim");
  lastFocus = document.activeElement; onClose = opts.onClose || null;
  sh.innerHTML = `<div class="grab" aria-hidden="true"></div><button class="x" type="button" data-close aria-label="Cerrar">${I.close}</button><h2 id="sheet-title">${title}</h2>${html}`;
  sh.hidden = false; scrim.hidden = false;
  requestAnimationFrame(() => { sh.classList.add("on"); scrim.classList.add("on"); });
  document.body.style.overflow = "hidden";
  setTimeout(() => (sh.querySelector(opts.focus || "[data-close]") || sh).focus(), 60);
  return sh;
}
export function closeSheet() {
  const sh = $("#sheet"), scrim = $("#scrim");
  if (sh.hidden) return;
  sh.classList.remove("on"); scrim.classList.remove("on");
  document.body.style.overflow = "";
  setTimeout(() => { sh.hidden = true; scrim.hidden = true; sh.innerHTML = ""; }, 260);
  if (lastFocus && lastFocus.focus) lastFocus.focus({ preventScroll: true });
  const f = onClose; onClose = null; f && f();
}
export const sheetOpen = () => !$("#sheet").hidden;
document.addEventListener("keydown", e => {
  if (e.key === "Escape") { if (celOpen()) closeCel(); else closeSheet(); }
  if (e.key === "Tab" && sheetOpen()) {
    const f = [...$("#sheet").querySelectorAll("button,input,textarea,a[href],[tabindex]:not([tabindex='-1'])")].filter(x => !x.disabled && x.offsetParent !== null);
    if (!f.length) return; const a = f[0], z = f[f.length - 1];
    if (e.shiftKey && document.activeElement === a) { e.preventDefault(); z.focus(); } else if (!e.shiftKey && document.activeElement === z) { e.preventDefault(); a.focus(); }
  }
});

// Aviso con acción opcional (por ejemplo, Deshacer).
let tt = null;
export function toast(msg, action) {
  const t = $("#toast");
  t.innerHTML = `<span>${esc(msg)}</span>${action ? `<button type="button">${esc(action.label)}</button>` : ""}`;
  if (action) t.querySelector("button").onclick = () => { action.run(); t.classList.remove("on"); };
  t.classList.add("on"); clearTimeout(tt);
  const ms = action ? 6000 : 3200;
  const arm = () => { tt = celOpen() || showing ? setTimeout(arm, 400) : setTimeout(() => t.classList.remove("on"), ms); };
  arm();
}

// Celebraciones en cola: una después de otra.
const queue = []; let showing = false;
const celOpen = () => $("#cel").classList.contains("on");
export function celebrate(c) { queue.push(c); if (!showing) next(); }
function next() {
  const c = queue.shift(); if (!c) { showing = false; return; }
  showing = true;
  const el = $("#cel");
  el.innerHTML = `<div class="cel-card" role="dialog" aria-modal="true" aria-labelledby="cel-t"><div class="burst" aria-hidden="true"></div><p class="kick">${esc(c.kick)}</p><div class="art">${c.art}</div><h2 id="cel-t" class="${c.cls || ""}">${esc(c.title)}</h2><p>${esc(c.sub)}</p><div class="btns">${c.share ? `<button class="btn main" type="button" data-cel-share>${I.share}Compartir</button>` : ""}<button class="btn" type="button" data-cel-ok>Seguir</button></div></div>`;
  el.classList.add("on");
  setTimeout(() => el.querySelector("[data-cel-ok]").focus(), 50);
  el.onclick = e => {
    if (e.target.closest("[data-cel-share]")) { queue.length = 0; closeCel(); c.share(); return; }
    if (e.target.closest("[data-cel-ok]") || e.target === el) closeCel();
  };
}
export function closeCel() { const el = $("#cel"); el.classList.remove("on"); setTimeout(next, 260); }
