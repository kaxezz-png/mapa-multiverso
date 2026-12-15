// Arte propio: íconos, medallas, insignias de línea y la tarjeta para compartir.
import { RANKS, LCOL } from "./store.js";

const P = (d, extra = "") => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" ${extra}>${d}</svg>`;
export const I = {
  home: P('<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/><path d="M10 20v-6h4v6"/>'),
  album: P('<rect x="3" y="4" width="18" height="16" rx="3"/><circle cx="8.5" cy="10" r="2"/><circle cx="15.5" cy="10" r="2"/><path d="M6.5 16h4M13.5 16h4"/>'),
  map: P('<path d="M5 3v8a4 4 0 0 0 4 4h6a4 4 0 0 1 4 4v2"/><path d="M12 3v8"/><path d="M19 3v4"/><circle cx="12" cy="15" r="2.4" fill="currentColor"/>'),
  trophy: P('<path d="M8 4h8v5a4 4 0 0 1-8 0z"/><path d="M8 6H5a3 3 0 0 0 3 4M16 6h3a3 3 0 0 1-3 4"/><path d="M12 13v4M8 21h8M9 17h6"/>'),
  more: P('<circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/>'),
  share: P('<circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 13.5l6.8 4M15.4 6.5l-6.8 4"/>'),
  install: P('<path d="M12 3v12M7 10l5 5 5-5M5 21h14"/>'),
  search: P('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>'),
  check: P('<path d="M5 12.5l4.5 4.5L19 7.5"/>', 'stroke-width="3"'),
  close: P('<path d="M6 6l12 12M18 6L6 18"/>'),
  chev: P('<path d="M9 6l6 6-6 6"/>'),
  backup: P('<path d="M4 7a8 8 0 0 1 14-2l2 2"/><path d="M20 3v4h-4"/><path d="M20 17a8 8 0 0 1-14 2l-2-2"/><path d="M4 21v-4h4"/>'),
  clock: P('<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>'),
  info: P('<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>'),
  reset: P('<path d="M3 12a9 9 0 1 0 3-6.7"/><path d="M3 4v5h5"/>'),
  back: P('<path d="M15 6l-6 6 6 6"/>'),
  code: P('<path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/>'),
  plus: P('<rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/>'),
  dots: P('<circle cx="12" cy="5" r="1.8" fill="currentColor"/><circle cx="12" cy="12" r="1.8" fill="currentColor"/><circle cx="12" cy="19" r="1.8" fill="currentColor"/>'),
  ios: P('<path d="M12 15V3M8 7l4-4 4 4"/><path d="M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/>'),
};

let uid = 0;
const PAL = [["#d4d6dc", "#7d818b"], ["#efb47a", "#8f5022"], ["#ffffff", "#9ea6b2"], ["#ffffff", "#9ea6b2"], ["#fff0a6", "#c08a12"], ["#fff0a6", "#c08a12"], ["#fff0a6", "#c08a12"], ["#fff6c4", "#c89412"]];
export function medal(t, size, lock = false) {
  const u = "m" + (++uid), cx = 50, cy = 46, pal = PAL[t];
  const star = (r, ox = 0, oy = 0) => { let d = ""; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; d += (i ? "L" : "M") + (cx + ox + rr * Math.cos(a)).toFixed(1) + " " + (cy + oy + rr * Math.sin(a)).toFixed(1); } return `<path d="${d}Z" fill="#fff" stroke="${pal[1]}" stroke-width="1.2"/>`; };
  const burst = (n, R, r) => { let d = ""; for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + i * Math.PI / n, rr = i % 2 ? r : R; d += (i ? "L" : "M") + (cx + rr * Math.cos(a)).toFixed(1) + " " + (cy + rr * Math.sin(a)).toFixed(1); } return d + "Z"; };
  let o = `<svg class="md t${t}${lock ? " lock" : ""}" width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${u}a" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${pal[0]}"/><stop offset="1" stop-color="${pal[1]}"/></linearGradient><linearGradient id="${u}b" x1="1" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${pal[0]}"/><stop offset="1" stop-color="${pal[1]}"/></linearGradient></defs>`;
  if (t >= 2) o += `<path d="M34 66L26 97L36 91L43 98L49 70Z" fill="${t >= 4 ? "#b30f20" : "#c8101f"}"/><path d="M66 66L74 97L64 91L57 98L51 70Z" fill="${t >= 4 ? "#8e0c19" : "#a50d1b"}"/>`;
  if (t === 7) { const cols = ["#8e44ef", "#1e88e5", "#e53935", "#fb8c00", "#fdd835", "#43a047"]; o += `<g class="r7">` + cols.map((c, i) => { const a1 = (-90 + i * 60 + 4) * Math.PI / 180, a2 = (-90 + i * 60 + 56) * Math.PI / 180, R = 45; return `<path d="M${(cx + R * Math.cos(a1)).toFixed(1)} ${(cy + R * Math.sin(a1)).toFixed(1)}A${R} ${R} 0 0 1 ${(cx + R * Math.cos(a2)).toFixed(1)} ${(cy + R * Math.sin(a2)).toFixed(1)}" stroke="${c}" stroke-width="6" stroke-linecap="round" fill="none"/>`; }).join("") + `</g>`; }
  if (t === 6) o += `<circle cx="50" cy="46" r="44" fill="none" stroke="#fb8c00" stroke-width="3" stroke-dasharray="7 5" stroke-linecap="round"/>`;
  if (t < 4) o += `<circle cx="50" cy="46" r="${t >= 2 ? 36 : 33}" fill="url(#${u}a)" stroke="${pal[1]}" stroke-width="2"/>`;
  else o += `<path d="${burst(t === 4 ? 8 : t === 5 ? 12 : 16, t >= 6 ? 40 : 39, t >= 6 ? 33 : 31)}" fill="url(#${u}a)" stroke="${pal[1]}" stroke-width="1.5" stroke-linejoin="round"/>`;
  o += `<circle cx="50" cy="46" r="25" fill="url(#${u}b)" stroke="${pal[0]}" stroke-width="2"/>`;
  if (t === 0) o += `<circle cx="50" cy="46" r="7" fill="none" stroke="#fff" stroke-width="3"/>`;
  if (t === 1) o += `<path d="M38 42L50 52L62 42" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (t === 2) o += star(13);
  if (t === 3) o += star(10, 0, -4) + `<path d="M40 56L50 62L60 56" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>`;
  if (t === 4) o += star(15);
  if (t === 5) o += `<ellipse cx="50" cy="46" rx="22" ry="8" fill="none" stroke="#fff" stroke-width="2" transform="rotate(-20 50 46)"/>` + star(12);
  if (t >= 6) o += star(16) + `<circle cx="50" cy="46" r="3" fill="${t === 7 ? "#8e44ef" : "#fb8c00"}"/>`;
  return o + `</svg>`;
}

const BCOL = { a: ["#ff4d5e", "#a80f1f"], b: ["#5aa2ff", "#1450a8"], o: ["#3fd1cd", "#0a6e6b"], f: ["#ffab4d", "#b45700"], s: ["#b48cff", "#5b2aa8"] };
const GLYPH = {
  a: `<path d="M50 30L55.3 43.6L69 44L58.2 52.6L62 66L50 58L38 66L41.8 52.6L31 44L44.7 43.6Z" fill="#fff"/>`,
  b: `<rect x="33" y="37" width="34" height="24" rx="4" fill="none" stroke="#fff" stroke-width="4"/><path d="M43 31L50 37L57 31" fill="none" stroke="#fff" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M38 45h24M38 51h24" stroke="#fff" stroke-width="2" opacity=".7"/>`,
  o: `<circle cx="50" cy="50" r="17" fill="none" stroke="#fff" stroke-width="4"/><circle cx="50" cy="50" r="9" fill="none" stroke="#fff" stroke-width="3" opacity=".8"/><circle cx="50" cy="50" r="3" fill="#fff"/>`,
  f: `<path d="M38 64L52 34M47 66L61 36M56 64L66 42" stroke="#fff" stroke-width="5" stroke-linecap="round"/>`,
  s: `<g fill="none" stroke="#fff" stroke-width="2.6" stroke-linecap="round"><path d="M50 50L50 30M50 50L67 40M50 50L67 60M50 50L50 70M50 50L33 60M50 50L33 40"/><path d="M50 37L61 43.5L61 56.5L50 63L39 56.5L39 43.5Z"/><path d="M50 44L55.2 47L55.2 53L50 56L44.8 53L44.8 47Z"/></g>`,
};
export function badge(k, size, lock = false) {
  const u = "b" + (++uid), c = BCOL[k] || BCOL.a;
  const hex = r => { let d = ""; for (let i = 0; i < 6; i++) { const a = Math.PI / 180 * (60 * i - 90); d += (i ? "L" : "M") + (50 + r * Math.cos(a)).toFixed(1) + " " + (50 + r * Math.sin(a)).toFixed(1); } return d + "Z"; };
  return `<svg class="md bd${lock ? " lock" : ""}" width="${size}" height="${size}" viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg" aria-hidden="true"><defs><linearGradient id="${u}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c[0]}"/><stop offset="1" stop-color="${c[1]}"/></linearGradient></defs><path d="${hex(46)}" fill="#fff" opacity=".9"/><path d="${hex(41)}" fill="url(#${u})" stroke="${c[1]}" stroke-width="2"/><path d="${hex(33)}" fill="none" stroke="#fff" stroke-width="1.5" opacity=".45"/>${GLYPH[k] || ""}</svg>`;
}

export const stationIcon = (on, size = 26) => `<svg width="${size}" height="${size}" viewBox="0 0 26 26" aria-hidden="true"><circle cx="13" cy="13" r="10" fill="${on ? "var(--red)" : "none"}" stroke="${on ? "var(--red)" : "var(--soft)"}" stroke-width="3"/><circle cx="13" cy="13" r="4" fill="${on ? "#fff" : "none"}"/></svg>`;
export const routeMark = size => `<svg width="${size}" height="${size}" viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="50" r="44" fill="#c8101f" stroke="#fff" stroke-width="4"/><circle cx="50" cy="50" r="34" fill="none" stroke="#fff" stroke-width="2" opacity=".5"/><path d="M33 51L45 63L68 38" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

const svgImg = svg => new Promise((ok, ko) => { const im = new Image(); im.onload = () => ok(im); im.onerror = ko; im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg); });

// Tarjeta 1080×1350 para historias y chats.
export async function shareCard(S, url) {
  try { await Promise.all([document.fonts.load('800 60px "Barlow Condensed"'), document.fonts.load('600 30px "Barlow Condensed"')]); } catch (e) {}
  const c = document.createElement("canvas"); c.width = 1080; c.height = 1350; const x = c.getContext("2d");
  const F = (w, z) => `${w} ${z}px "Barlow Condensed", "Arial Narrow", sans-serif`;
  const { pct, n, t } = S.totals(), tier = S.tierOf(pct), name = S.st.name;
  x.fillStyle = "#0c0e13"; x.fillRect(0, 0, 1080, 1350);
  const g = x.createRadialGradient(0, 0, 50, 0, 0, 1100); g.addColorStop(0, "#ff3a4d"); g.addColorStop(.35, "#e0182d"); g.addColorStop(1, "#6d0812");
  x.fillStyle = g; x.fillRect(0, 0, 1080, 540);
  x.save(); x.beginPath(); x.rect(0, 0, 1080, 540); x.clip(); x.strokeStyle = "rgba(255,255,255,.07)"; x.lineWidth = 2;
  for (let a = 0; a < 90; a += 5) { x.beginPath(); x.moveTo(0, 0); x.lineTo(1600 * Math.cos(a * Math.PI / 180), 1600 * Math.sin(a * Math.PI / 180)); x.stroke(); } x.restore();
  x.fillStyle = "#fff"; x.font = F(600, 42); x.fillText(name ? "EL ÁLBUM DE " + name.toUpperCase() : "MI MAPA DEL MULTIVERSO", 72, 104);
  x.font = F(800, 240); x.fillText(pct + "%", 60, 330);
  try { x.drawImage(await svgImg(medal(tier, 290)), 740, 64, 290, 290); } catch (e) {}
  let fz = 64; const rk = RANKS[tier][1]; x.font = F(800, fz); while (x.measureText(rk).width > 936 && fz > 36) { fz -= 2; x.font = F(800, fz); }
  x.fillStyle = tier >= 7 ? "#fdd835" : tier >= 4 ? "#ffe58a" : "#fff"; x.fillText(rk, 72, 440);
  x.fillStyle = "rgba(255,255,255,.85)"; x.font = F(600, 34); x.fillText(`${n} de ${t} títulos vistos`, 72, 494);
  let y = 620;
  for (const k of S.order) {
    const s = S.laneStats(k);
    x.fillStyle = "#f1f1ee"; x.font = F(800, 40); x.fillText(S.lineas[k].corto + (s.done ? "  ✓" : ""), 72, y);
    x.font = F(600, 36); x.textAlign = "right"; x.fillText(`${s.n}/${s.t}`, 1008, y); x.textAlign = "left";
    x.fillStyle = "#232734"; x.beginPath(); x.roundRect(72, y + 20, 936, 22, 11); x.fill();
    x.fillStyle = LCOL[k]; x.beginPath(); x.roundRect(72, y + 20, Math.max(22, 936 * s.p), 22, 11); x.fill();
    y += 104;
  }
  const got = S.order.filter(k => S.st.logros[k]);
  x.fillStyle = "#a3a8b5"; x.font = F(600, 34); x.fillText(`Logros de línea: ${got.length} de ${S.order.length}`, 72, y + 6);
  let bx = 440; for (const k of got) { try { x.drawImage(await svgImg(badge(k, 64)), bx, y - 40, 60, 60); bx += 70; } catch (e) {} }
  x.fillStyle = "#f1f1ee"; x.font = F(800, 58); x.fillText("¿Cuánto llevas tú?", 72, 1236);
  x.fillStyle = "#ff4d5e"; x.font = F(600, 36); x.fillText(url.replace(/^https?:\/\//, "").replace(/\/$/, ""), 72, 1294);
  return c;
}
