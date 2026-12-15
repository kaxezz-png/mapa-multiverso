// Mapa del Multiverso · versión 2
import { createStore, RANKS, LOGROS, LCOL, norm, daysTo, hoy, saveKey, loadStr } from "./store.js";
import { I, medal, badge, stationIcon, routeMark, shareCard } from "./art.js";
import { $, esc, fmt, hm, hShort, plural, track, openSheet, closeSheet, sheetOpen, toast, celebrate } from "./ui.js";

const VERSION = "2.0";
const BASE = new URL("./", location.href).href.replace(/[?#].*$/, "");
const TY = { P: "Película", S: "Serie", E: "Especial", A: "Animada", C: "Cortos" };
const TABS = [["inicio", "Inicio", "home"], ["album", "Álbum", "album"], ["mapa", "Mapa", "map"], ["logros", "Logros", "trophy"], ["mas", "Más", "more"]];
const standalone = matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
const ui = { tab: "", order: loadStr("mm2-order", "hist"), filt: loadStr("mm2-filt", "all"), q: "" };
let S = null, deferred = null;

/* ---------- arranque ---------- */
async function boot() {
  $("#tabs").innerHTML = TABS.map(([id, label, ic]) => `<a href="#${id}" data-tab="${id}">${I[ic]}<span>${label}</span></a>`).join("");
  let cat;
  try { cat = await fetch("data/catalogo.json", { cache: "no-cache" }).then(r => { if (!r.ok) throw new Error(r.status); return r.json(); }); }
  catch (e) { $("#main").innerHTML = `<div class="empty">No se pudo cargar el catálogo. Revisa tu conexión y vuelve a abrir la app.</div>`; return; }
  S = createStore(cat);
  if (!["hist", "rel", "ruta"].includes(ui.order) || (ui.order === "ruta" && !S.ruta)) ui.order = "hist";
  if (ui.filt !== "all" && !S.order.includes(ui.filt)) ui.filt = "all";
  stats(cat);
  addEventListener("hashchange", route);
  route();
  // Si la app queda abierta y cambia el día (por ejemplo, el día de un estreno), se recarga el catálogo.
  document.addEventListener("visibilitychange", async () => {
    if (document.visibilityState !== "visible" || hoy() === S.today) return;
    try { const c = await fetch("data/catalogo.json", { cache: "no-cache" }).then(r => r.ok ? r.json() : cat); cat = c; } catch (e) {}
    S = createStore(cat); if (!sheetOpen()) render();
  });
  if ("serviceWorker" in navigator) { const reg = () => navigator.serviceWorker.register("sw.js").catch(() => {}); document.readyState === "complete" ? reg() : addEventListener("load", reg); }
}

function route() {
  const h = decodeURIComponent(location.hash.slice(1));
  if (h.startsWith("v=")) { if (!ui.tab) { ui.tab = "inicio"; render(); } showShared(h.slice(2)); return; }
  const tab = TABS.some(t => t[0] === h) ? h : "inicio";
  const changed = tab !== ui.tab;
  ui.tab = tab; render();
  if (changed) { scrollTo(0, 0); $("#main").focus({ preventScroll: true }); }
}
const go = (tab, opts = {}) => {
  if (opts.order) { ui.order = opts.order; saveKey("mm2-order", ui.order); }
  if (opts.filt) { ui.filt = opts.filt; saveKey("mm2-filt", ui.filt); }
  if (location.hash === "#" + tab) { render(); scrollTo(0, 0); } else location.hash = tab;
};

/* ---------- dibujo general ---------- */
function render() {
  renderTop();
  document.querySelectorAll("#tabs a").forEach(a => a.setAttribute("aria-current", a.dataset.tab === ui.tab ? "page" : "false"));
  const V = { inicio: vHome, album: vAlbum, mapa: vMap, logros: vLogros, mas: vMas }[ui.tab] || vHome;
  $("#main").innerHTML = `<div class="view">${V()}</div>`;
  document.title = { inicio: "Mapa del Multiverso", album: "Álbum · Mapa del Multiverso", mapa: "Mapa · Mapa del Multiverso", logros: "Logros · Mapa del Multiverso", mas: "Más · Mapa del Multiverso" }[ui.tab];
}
function renderTop() {
  const { pct } = S.totals(), t = S.tierOf(pct);
  const pill = $("#pill");
  pill.innerHTML = `${medal(t, 32)}<span>${pct}%</span>`;
  pill.setAttribute("aria-label", `Tu avance: ${pct} %, rango ${RANKS[t][1]}. Ver logros`);
}
function refresh() {
  renderTop();
  if (ui.tab === "album" && $("#list")) { $("#chips").innerHTML = chips(); $("#list").innerHTML = listHTML(); }
  else render();
}

/* ---------- celebraciones ---------- */
function announce(g) {
  if (!g) return;
  if (g.tier != null) {
    const nx = RANKS[g.tier + 1];
    celebrate({ kick: "¡Ascendiste!", art: medal(g.tier, 150), title: RANKS[g.tier][1], cls: "rk" + g.tier, sub: nx ? `Llevas ${S.totals().pct} %. La siguiente medalla, “${nx[1]}”, se gana al ${nx[0]} %.` : "Viste todo lo estrenado. Muy pocos llegan aquí.", share: shareSheet });
    track("subio-rango-" + (g.tier + 1));
  }
  g.lanes.forEach(k => {
    const s = S.laneStats(k);
    celebrate({ kick: "¡Línea completa!", art: badge(k, 150), title: LOGROS[k], sub: `Viste los ${s.t} títulos de ${S.lineas[k].nombre}.`, share: shareSheet });
    track("logro-linea-" + k);
  });
  if (g.route && S.ruta) { celebrate({ kick: "¡Ruta completa!", art: routeMark(150), title: "Listo para " + S.ruta.meta_titulo, sub: `Viste los ${S.ruta.titulos.length} títulos de la ${S.ruta.nombre}. Nos vemos en el cine.`, share: shareSheet }); track("completo-ruta"); }
  if (g.stations.length) toast(g.stations.length === 1 ? `Estación desbloqueada: ${g.stations[0].titulo}` : `${g.stations.length} estaciones desbloqueadas`);
}
function toggleTitle(id) {
  const t = S.byId.get(id); if (!t || !t.out) return;
  const was = S.isSeen(t), g = S.toggle(id);
  refresh();
  if (!was) { const b = document.querySelector(`.stk[data-id="${id}"]`); if (b) b.classList.add("pop"); }
  announce(was ? null : g);
}
function markLane(k) {
  const ids = S.laneTitles(k).filter(t => t.out && !S.isSeen(t)).map(t => t.id);
  if (!ids.length) return;
  const g = S.change(s => ids.forEach(id => s.seen.add(id)));
  refresh(); track("marco-linea-completa");
  toast(`Marcaste ${plural(ids.length, "título", "títulos")} de ${S.lineas[k].corto}`, { label: "Deshacer", run: () => { S.change(s => { ids.forEach(id => s.seen.delete(id)); g.lanes.forEach(x => delete s.logros[x]); }); refresh(); } });
  announce(g);
}

/* ---------- piezas comunes ---------- */
const laneName = k => esc(S.lineas[k].corto);
const inDays = d => {
  if (d <= 0) return "hoy";
  if (d === 1) return "mañana";
  if (d < 60) return `en ${d} días`;
  const m = Math.round(d / 30.44), y = Math.floor(m / 12), r = m % 12;
  return y ? `en ${plural(y, "año", "años")}${r ? " y " + plural(r, "mes", "meses") : ""}` : `en ${m} meses`;
};
const nextRankText = () => {
  const { n, t, pct } = S.totals(), tier = S.tierOf(pct), nx = RANKS[tier + 1];
  return nx ? `te faltan ${Math.max(1, Math.ceil(nx[0] / 100 * t - n - 1e-9))} para “${nx[1]}”` : "lo viste todo";
};
function routeCard(withButton) {
  const R = S.ruta, r = S.routeStats();
  const pace = r.done ? `¡Ruta completa! Estás listo para ${esc(R.meta_titulo)}.` : r.dias > 0 ? `Si ves ≈ ${hm(Math.ceil(r.left / r.dias))} por día, llegas al estreno con todo visto.` : r.dias === 0 ? `¡Hoy es el estreno! Te faltan ${plural(r.t - r.n, "título", "títulos")}.` : `${esc(R.meta_titulo)} ya se estrenó; la ruta sigue sirviendo para entenderla.`;
  const d = r.dias > 0 ? [r.dias, r.dias === 1 ? "día al estreno" : "días al estreno"] : r.dias === 0 ? ["Hoy", "es el estreno"] : ["✓", "ya se estrenó"];
  return `<section class="card ruta"><p class="eyebrow">${esc(R.meta_titulo)} · ${fmt(R.meta)}</p><h2>${esc(R.nombre)}</h2><p class="src">${esc(R.fuente)}</p><div class="bar" role="progressbar" aria-label="Avance de la ruta" aria-valuemin="0" aria-valuemax="${r.t}" aria-valuenow="${r.n}"><i style="width:${r.n / r.t * 100}%"></i></div><div class="stats"><div><b>${r.n}/${r.t}</b><span>vistos</span></div><div><b>${r.left ? (r.aprox ? "≈ " : "") + hShort(r.left) : "0 h"}</b><span>por ver</span></div><div><b>${d[0]}</b><span>${d[1]}</span></div></div><p class="pace">${pace}</p>${withButton ? `<div class="btns"><button class="btn main" type="button" data-act="goto" data-tab="album" data-order="ruta">Abrir la ruta</button></div>` : ""}</section>`;
}
const routeActive = () => S.ruta && S.routeStats().dias >= -21;
function laneRow(k) {
  const s = S.laneStats(k), p = Math.round(s.p * 100);
  return `<button class="lrow" type="button" data-act="goto" data-tab="album" data-order="hist" data-filt="${k}" style="--c:${LCOL[k]};--p:${p}%"><span class="dot">${S.st.logros[k] ? badge(k, 30) : ""}</span><span><span class="nm">${esc(S.lineas[k].nombre)}</span><span class="bar"><i style="width:${p}%"></i></span></span><span class="ct">${s.n}/${s.t}</span></button>`;
}

/* ---------- Inicio ---------- */
function vHome() {
  const { n, t, pct } = S.totals(), tier = S.tierOf(pct), nu = S.nextUp();
  const hero = `<section class="hero"><button class="medal-btn" type="button" data-act="goto" data-tab="logros" aria-label="Ver mis medallas">${medal(tier, 112)}</button><div><p class="eyebrow">Tu rango</p><h1 class="rk${tier}">${esc(RANKS[tier][1])}</h1><div class="big">${pct}%</div><div class="bar" role="progressbar" aria-label="Avance total" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${pct}"><i style="width:${n / t * 100}%"></i></div><p class="sub">${n} de ${t} títulos · ${nextRankText()}</p></div></section>`;
  const next = `<section class="card board" aria-labelledby="nx-h"><p class="eyebrow" id="nx-h">Tu próxima estación</p>${nu ? `<div class="board-row" style="--c:${LCOL[nu.linea]}"><span class="stripe" aria-hidden="true"></span><div><div class="t">${esc(nu.titulo)}</div><div class="m">${TY[nu.tipo]} · ${laneName(nu.linea)} · ${esc(nu.cuando)}${nu.plataforma ? " · " + esc(nu.plataforma) : ""}</div>${nu.conexion ? `<div class="c">${esc(nu.conexion)}</div>` : ""}</div></div><div class="btns"><button class="btn main" type="button" data-act="toggle" data-id="${nu.id}">${I.check}Ya la vi</button><button class="btn" type="button" data-act="open" data-id="${nu.id}">Ver ficha</button></div><p class="lead" style="font-size:14px">El siguiente en el orden de la historia, empezando por la Línea Sagrada.</p>` : `<div class="t">Estás al día</div><p class="lead">Viste todo lo estrenado. Mira abajo lo que viene.</p>`}</section>`;
  const soon = S.T.filter(x => !x.out).sort((a, b) => a.estreno.localeCompare(b.estreno));
  const soonHTML = soon.length ? `<section class="card"><h2>Próximos estrenos</h2><div class="soon">${soon.map(x => { const d = daysTo(x.estreno); return `<button class="soon-row" type="button" data-act="open" data-id="${x.id}"><span class="when"><b>${fmt(x.estreno)}</b><span class="in">${x.estreno.length === 7 && d < 60 ? "este mes" : inDays(d)}</span></span><span><span class="tt">${esc(x.titulo)}</span><span class="lanechip sm" style="--c:${LCOL[x.linea]}"><i></i>${laneName(x.linea)}</span></span></button>`; }).join("")}</div></section>` : "";
  const cta = `<section class="card"><h2>Comparte tu avance</h2><p class="lead">Una imagen con tu medalla y tus líneas, y un link para que tus amigos se comparen contigo.</p><div class="btns" style="margin-top:12px"><button class="btn main" type="button" data-act="share">${I.share}Compartir mi avance</button><button class="btn" type="button" data-act="shareapp">Invitar a un amigo</button>${!standalone ? `<button class="btn" type="button" data-act="install">${I.install}Instalar app</button>` : ""}</div></section>`;
  return hero + next + (routeActive() ? routeCard(true) : "") + `<section class="card"><h2>Tus líneas</h2><div class="lines">${S.order.map(laneRow).join("")}</div></section>` + soonHTML + cta;
}

/* ---------- Álbum ---------- */
function chips() {
  const all = S.totals();
  const one = (k, label, c, p, full, dot) => `<button class="chip${full ? " full" : ""}" type="button" data-act="filt" data-v="${k}" aria-pressed="${ui.filt === k}" style="--c:${c};--p:${p}%">${dot ? "<i></i>" : ""}${label}${full ? " <span>✓</span>" : ""}</button>`;
  return one("all", `Todas ${all.n}/${all.t}`, "var(--red)", all.n / all.t * 100, all.n === all.t, false) + S.order.map(k => { const s = S.laneStats(k); return one(k, `${laneName(k)} ${s.n}/${s.t}`, LCOL[k], s.p * 100, s.done, true); }).join("");
}
function vAlbum() {
  const segs = [["hist", "Historia"], ["rel", "Estreno"]].concat(S.ruta ? [["ruta", S.ruta.nombre]] : []);
  return `<div class="tools"><label class="search">${I.search}<span class="sr">Buscar un título</span><input id="q" type="search" placeholder="Buscar un título" value="${esc(ui.q)}" autocomplete="off" enterkeyhint="search"></label><div class="seg" role="group" aria-label="Orden del listado">${segs.map(([v, l]) => `<button type="button" data-act="order" data-v="${v}" aria-pressed="${ui.order === v}">${esc(l)}</button>`).join("")}</div><div class="chips" id="chips" ${ui.order === "ruta" ? "hidden" : ""}>${chips()}</div></div><div id="list">${listHTML()}</div>`;
}
function row(t, mode, extra = {}) {
  const on = S.isSeen(t), nx = !t.out, c = LCOL[t.linea];
  const when = mode === "rel" ? fmt(t.estreno) : mode === "ruta" ? `${extra.n}<small>${extra.aprox ? "≈ " : ""}${hm(extra.min)}</small>` : esc(t.cuando);
  const meta = mode === "rel" ? `${TY[t.tipo]} · ${laneName(t.linea)}${t.plataforma ? " · " + esc(t.plataforma) : ""}` : `${TY[t.tipo]}${mode === "ruta" ? " · " + laneName(t.linea) : ""} · estreno ${fmt(t.estreno)}${t.plataforma && mode !== "ruta" ? " · " + esc(t.plataforma) : ""}`;
  return `<div class="row${on ? " seen" : ""}${nx ? " next" : ""}" style="--c:${c}"><button class="row-main" type="button" data-act="open" data-id="${t.id}"><span class="when">${when}</span><span><span class="t" style="display:block">${esc(t.titulo)}</span><span class="m" style="display:block">${meta}</span>${extra.why ? `<span class="why" style="display:block">${esc(extra.why)}</span>` : ""}</span></button><button class="stk" type="button" data-act="toggle" data-id="${t.id}" aria-pressed="${on}" ${nx ? "disabled" : ""} aria-label="${nx ? "Aún no se estrena" : on ? "Quitar lámina" : "Marcar como visto"}: ${esc(t.titulo)}">${I.check}</button></div>`;
}
function listHTML() {
  const q = norm(ui.q.trim()), match = t => !q || norm(t.titulo).includes(q);
  const empty = `<div class="empty">No hay títulos con “${esc(ui.q.trim())}”.</div>`;
  if (ui.order === "ruta" && S.ruta) {
    const items = S.routeItems().map((x, i) => ({ ...x, n: i + 1 })).filter(x => match(x.t));
    return routeCard(false) + (items.length ? `<div class="flat lane-a" style="position:relative">${items.map(x => row(x.t, "ruta", { n: x.n, min: x.min, aprox: x.aprox, why: x.por_que })).join("")}</div><p class="lead" style="font-size:14px">Duraciones de las películas según su estreno en cines; las de Loki son la suma aproximada de sus episodios.</p>` : empty);
  }
  const ks = ui.filt === "all" ? S.order : [ui.filt];
  if (ui.order === "rel") {
    const items = S.T.filter(t => ks.includes(t.linea) && match(t)).sort((a, b) => a.estreno.localeCompare(b.estreno));
    if (!items.length) return empty;
    const years = []; items.forEach(t => { const y = t.estreno.slice(0, 4); if (!years.length || years.at(-1)[0] !== y) years.push([y, []]); years.at(-1)[1].push(t); });
    return years.map(([y, ts]) => `<h3 class="year">${y}</h3><div class="flat">${ts.map(t => row(t, "rel")).join("")}</div>`).join("");
  }
  const html = ks.map(k => {
    const items = S.laneTitles(k).filter(match); if (!items.length) return "";
    const s = S.laneStats(k), L = S.lineas[k], p = Math.round(s.p * 100);
    return `<section class="lane lane-${k}" style="--c:${LCOL[k]};--p:${p}%;--o:${(.45 + s.p * .55).toFixed(2)}" aria-label="${esc(L.nombre)}"><div class="lane-head">${S.st.logros[k] ? badge(k, 36) : `<span class="tag" aria-hidden="true"></span>`}<h2>${esc(L.nombre)}${L.fuera_de_canon ? `<span class="flag">Fuera del canon oficial</span>` : ""}</h2><span class="ct">${s.n}/${s.t}</span></div>${q ? "" : `<p class="lane-note">${esc(L.nota)}</p>`}${!q && !s.done ? `<div class="lane-act"><button class="btn sm ghost" type="button" data-act="lane-all" data-k="${k}">Ya vi toda esta línea (${s.t - s.n})</button></div>` : ""}${items.map(t => row(t, "hist")).join("")}</section>`;
  }).join("");
  return html || empty;
}

/* ---------- Mapa ---------- */
function vMap() {
  const cols = ["b", "a", "o", "f", "s"], W = 360, H = 1400, ax = 42, top = 64, bot = H - 34;
  const SPAN = S.cat.mapa.tramos, gap = (W - ax - 10) / cols.length, X = {};
  cols.forEach((k, i) => X[k] = ax + gap * (i + .5));
  const y = v => v < 2012 ? top + (v - 1998) / 14 * (bot - top) * .2 : top + (bot - top) * .2 + (v - 2012) / 16.3 * (bot - top) * .8;
  const d0 = new Date(), now = d0.getFullYear() + (d0 - new Date(d0.getFullYear(), 0, 1)) / 3.156e10, yNow = y(now), tx = X.a;
  let o = `<svg class="map" viewBox="0 0 ${W} ${H}" role="group" aria-label="Plano del multiverso: líneas de 1998 a 2028 y sus estaciones"><defs><clipPath id="past"><rect x="0" y="0" width="${W}" height="${yNow}"/></clipPath></defs>`;
  [2000, 2008, 2012, 2016, 2019, 2022, 2025, 2027].forEach(v => { o += `<line x1="${ax - 4}" x2="${W - 6}" y1="${y(v)}" y2="${y(v)}" stroke="var(--line)" stroke-width="1"/><text x="4" y="${y(v) + 4}" font-size="12" font-family="Barlow Condensed" font-weight="600" fill="var(--soft)">${v}</text>`; });
  o += `<line x1="${ax - 4}" x2="${W - 6}" y1="${yNow}" y2="${yNow}" stroke="var(--red)" stroke-width="1.5" stroke-dasharray="4 4"/><text x="${W - 8}" y="${yNow - 5}" text-anchor="end" font-size="12" font-weight="700" fill="var(--red)">Hoy</text>`;
  cols.forEach(k => o += `<text x="${X[k]}" y="${top - 30}" text-anchor="middle" font-size="14" font-weight="800" font-family="Barlow Condensed" fill="${LCOL[k]}">${esc(S.lineas[k].corto)}</text>`);
  cols.forEach(k => {
    const [s0, s1] = SPAN[k], c = LCOL[k], w = k === "a" ? 10 : 7, st = S.laneStats(k);
    const ya = y(s0), yb = y(s1), yp = ya + (Math.min(yb, yNow) - ya) * st.p;
    o += `<path d="M${X[k]} ${ya}V${yb}" stroke="${c}" stroke-opacity=".28" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
    if (yb > yNow) o += `<path d="M${X[k]} ${Math.max(ya, yNow)}V${yb}" stroke="var(--bg)" stroke-width="${w - 4}" stroke-dasharray="3 6" fill="none"/>`;
    if (st.p > 0) o += `<path d="M${X[k]} ${ya}V${yp}" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`;
    if (st.p > 0 && st.p < 1) o += `<circle cx="${X[k]}" cy="${yp}" r="7" fill="var(--surface)" stroke="${c}" stroke-width="3"><title>${esc(S.lineas[k].nombre)}: ${Math.round(st.p * 100)} %</title></circle>`;
    if (k === "f" || k === "o") o += `<path d="M${X[k]} ${yb}V${y(2026.3)}Q${X[k]} ${y(2026.97)} ${tx + 34} ${y(2026.97)}" stroke="${c}" stroke-width="5" stroke-dasharray="3 7" stroke-linecap="round" fill="none" opacity=".8"/>`;
    if (k === "b") o += `<circle cx="${X.b}" cy="${yb}" r="7" fill="var(--bg)" stroke="${c}" stroke-width="4"/>`;
  });
  o += `<path d="M${tx} ${y(2026.97)}V${y(2027.95)}" stroke="${LCOL.a}" stroke-opacity=".4" stroke-width="12" stroke-linecap="round"/>`;
  S.stations.forEach((s, i) => {
    const on = S.stationOpen(s), xs = s.lineas.map(k => X[k]).filter(v => v != null), cy = y(s.anio);
    const label = `${s.titulo}. ${on ? "Desbloqueada" : "Bloqueada"}`;
    if (s.terminal) {
      const tw = 250, lx = Math.max(ax, Math.min(tx - tw / 2, W - tw - 8));
      o += `<g class="st" data-act="station" data-i="${i}" role="button" tabindex="0" aria-label="${esc(label)}"><rect class="cap" x="${lx}" y="${cy - 16}" width="${tw}" height="32" rx="16" fill="${on ? "var(--red)" : "var(--ink)"}"/><text x="${lx + tw / 2}" y="${cy + 5}" text-anchor="middle" font-size="14" font-weight="800" font-family="Barlow Condensed" fill="${on ? "#fff" : "var(--bg)"}">${esc(s.titulo)}</text></g>`;
    } else {
      const x1 = Math.min(...xs) - 14, x2 = Math.max(...xs) + 14, left = x1 > ax + 22;
      o += `<g class="st" data-act="station" data-i="${i}" role="button" tabindex="0" aria-label="${esc(label)}"><rect x="${x1 - 6}" y="${cy - 18}" width="${x2 - x1 + 12}" height="36" fill="transparent"/><rect class="cap" x="${x1}" y="${cy - 12}" width="${x2 - x1}" height="24" rx="12" fill="${on ? "var(--red)" : "var(--surface)"}" stroke="${on ? "var(--red)" : "var(--ink)"}" stroke-width="3"/>${xs.map(x => `<circle cx="${x}" cy="${cy}" r="4" fill="${on ? "#fff" : "var(--ink)"}"/>`).join("")}<text x="${left ? x1 - 8 : x2 + 8}" y="${cy + 5}" text-anchor="${left ? "end" : "start"}" font-size="15" font-weight="800" font-family="Barlow Condensed" fill="var(--ink)">${i + 1}</text></g>`;
    }
  });
  o += `</svg>`;
  const open = S.stations.filter(S.stationOpen).length;
  return `<h1 class="h2">El plano del multiverso</h1><p class="lead">Cada universo es una línea; cada estación, un punto donde se cruzan. El color de cada línea avanza contigo, como un tren.</p><div class="mapwrap"><div class="card" style="padding:12px 8px">${o}</div><div class="legend"><section class="card"><h2>Líneas</h2><div class="lines">${S.order.map(laneRow).join("")}</div></section><section class="card"><h2>Estaciones · ${open}/${S.stations.length}</h2><p class="lead" style="font-size:15px">Toca una estación para ver qué títulos la desbloquean.</p><div class="stlist" style="margin-top:8px">${S.stations.map(stRow).join("")}</div></section></div></div>`;
}
function stRow(s, i) {
  const on = S.stationOpen(s), n = s.ids.filter(id => S.st.seen.has(id)).length;
  return `<button class="strow${on ? " on" : ""}" type="button" data-act="station" data-i="${i}">${stationIcon(on)}<span><b>${s.terminal ? "" : i + 1 + ". "}${esc(s.titulo)}</b><small>${esc(s.detalle)}</small></span><span class="ct">${n}/${s.ids.length}</span></button>`;
}
function stationSheet(i) {
  const s = S.stations[i], on = S.stationOpen(s);
  openSheet(esc(s.titulo), `<p class="lead">${esc(s.detalle)}</p><p style="display:flex;gap:6px;flex-wrap:wrap;margin:12px 0">${s.lineas.map(k => `<span class="lanechip" style="--c:${LCOL[k]}"><i></i>${laneName(k)}</span>`).join("")}</p><div class="box"><b>${on ? "Estación desbloqueada" : "Para desbloquearla, mira:"}</b></div><div class="flat">${s.ids.map(id => row(S.byId.get(id), "hist")).join("")}</div>`);
  track("abrio-estacion");
}

/* ---------- Logros ---------- */
function vLogros() {
  const { pct } = S.totals(), tier = S.tierOf(pct);
  const ranks = RANKS.map((r, i) => `<div class="it">${medal(i, 64, i > tier)}<b class="${i <= tier ? "rk" + i : ""}">${esc(r[1])}</b><small>${i <= tier ? "Ganada" : "Desde " + r[0] + " %"}</small></div>`).join("");
  const lanes = S.order.map(k => { const got = S.st.logros[k], s = S.laneStats(k); return `<button class="it" type="button" data-act="goto" data-tab="album" data-order="hist" data-filt="${k}">${badge(k, 64, !got)}<b>${esc(LOGROS[k])}</b><small>${got ? (s.done ? "Ganado" : `Ganado · ${plural(s.t - s.n, "estreno nuevo", "estrenos nuevos")}`) : `${s.n}/${s.t}`}</small></button>`; }).join("");
  const open = S.stations.filter(S.stationOpen).length;
  return `<h1 class="h2">Tus logros</h1><p class="lead">Rango ${tier + 1} de ${RANKS.length} · ${Object.keys(S.st.logros).length} de ${S.order.length} líneas · ${open} de ${S.stations.length} estaciones</p><section class="card"><h2>Medallas de rango</h2><div class="grid">${ranks}</div></section><section class="card"><h2>Logros de línea</h2><p class="lead" style="font-size:15px;margin-bottom:12px">Se ganan al ver todos los títulos estrenados de una línea, y quedan para siempre.</p><div class="grid">${lanes}</div></section><section class="card"><h2>Estaciones del mapa · ${open}/${S.stations.length}</h2><div class="stlist">${S.stations.map(stRow).join("")}</div></section><section class="card"><div class="btns"><button class="btn main" type="button" data-act="share">${I.share}Compartir mis logros</button></div></section>`;
}

/* ---------- Más ---------- */
function vMas() {
  const mi = (act, ic, t, s, extra = "") => `<button class="mi${act === "reset" ? " danger" : ""}" type="button" data-act="${act}" ${extra}><span class="ic">${I[ic]}</span><span><b>${t}</b><small>${s}</small></span>${I.chev.replace("<svg", '<svg class="chev"')}</button>`;
  return `<h1 class="h2">Más</h1><section class="card menu">${!standalone ? mi("install", "install", "Instalar la app", "Queda con su ícono y funciona sin internet") : ""}${mi("shareapp", "share", "Invitar a un amigo", "Manda el link de la app")}${mi("backup", "backup", "Código de respaldo", "Guarda o recupera tu avance en otro celular")}${mi("pending", "clock", "Lo que falta", "Estrenos que vienen y líneas cerradas")}${mi("about", "info", "Cómo funciona", "La regla de canon, las líneas y el aviso de fans")}</section><section class="card menu"><a class="mi" href="v1/"><span class="ic">${I.back}</span><span><b>Versión clásica</b><small>La primera versión de la app, con tu mismo avance</small></span>${I.chev.replace("<svg", '<svg class="chev"')}</a>${mi("reset", "reset", "Reiniciar álbum", "Borra tus láminas de este celular")}</section><p class="foot">Mapa del Multiverso · versión ${VERSION} · catálogo al ${fmt(S.cat.actualizado)}<br>Proyecto de fans, sin afiliación con Marvel, Disney ni Sony.</p>`;
}
function pendingSheet() {
  const P = S.cat.pendientes || {}, soon = S.T.filter(t => !t.out).sort((a, b) => a.estreno.localeCompare(b.estreno));
  openSheet("Lo que falta", `<h3 style="font-size:20px;margin:12px 0 4px">Con fecha</h3><ul class="list">${soon.map(t => `<li><span class="date">${fmt(t.estreno)}</span> · ${esc(t.titulo)}</li>`).join("") || "<li>Nada anunciado con fecha por ahora.</li>"}</ul><h3 style="font-size:20px;margin:16px 0 4px">Anunciado, sin fecha</h3><ul class="list">${(P.sin_fecha || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul><h3 style="font-size:20px;margin:16px 0 4px">Líneas cerradas</h3><ul class="list">${(P.cerradas || []).map(([a, b]) => `<li><b>${esc(a)}</b>: ${esc(b)}</li>`).join("")}</ul><h3 style="font-size:20px;margin:16px 0 4px">Fuera del mapa</h3><ul class="list">${(P.fuera || []).map(x => `<li>${esc(x)}</li>`).join("")}</ul>`);
}
function aboutSheet() {
  const ap = S.cat.apoyo || {};
  openSheet("Cómo funciona", `<p>La <b>Línea Sagrada</b> incluye solo lo comprobable: todo lo de Marvel Studios en la Tierra-616 y las series de Netflix que Disney+ agregó a su orden cronológico oficial. Lo demás va en su propia línea.</p><ul class="list">${S.order.map(k => `<li><span class="lanechip" style="--c:${LCOL[k]}"><i></i>${laneName(k)}</span> ${esc(S.lineas[k].nota)}</li>`).join("")}</ul><div class="box">Proyecto de fans, sin afiliación con Marvel, Disney ni Sony. No usa imágenes oficiales; los nombres se mencionan solo para identificar cada título. Las visitas se cuentan de forma anónima, sin cookies.</div><p>Catálogo actualizado al ${fmt(S.cat.actualizado)}. ¿Falta algo? Avísalo en <a href="https://github.com/kaxezz-png/mapa-multiverso/issues/new/choose" rel="noopener">GitHub</a>.</p>${ap.url && /^https:\/\//.test(ap.url) ? `<p><a class="btn main" href="${esc(ap.url)}" rel="noopener">${esc(ap.texto || "Apoya este proyecto")}</a></p>` : ""}`);
}

/* ---------- ficha de un título ---------- */
function titleSheet(id) {
  const t = S.byId.get(id); if (!t) return;
  const on = S.isSeen(t), L = S.lineas[t.linea], inR = S.ruta && S.ruta.titulos.find(x => x.id === id), sts = S.stations.filter(s => s.ids.includes(id)), d = daysTo(t.estreno);
  openSheet(esc(t.titulo), `<p><span class="lanechip" style="--c:${LCOL[t.linea]}"><i></i>${esc(L.nombre)}</span></p><dl class="facts"><dt>Tipo</dt><dd>${TY[t.tipo]}</dd><dt>Estreno</dt><dd>${fmt(t.estreno)}${!t.out && (t.estreno.length > 7 || d >= 60) ? " · " + inDays(d) : ""}</dd><dt>En la historia</dt><dd>${esc(t.cuando)}</dd>${t.plataforma ? `<dt>Dónde</dt><dd>${esc(t.plataforma)}</dd>` : ""}${inR ? `<dt>Duración</dt><dd>${inR.aprox ? "≈ " : ""}${hm(inR.min)}</dd>` : ""}</dl>${t.conexion ? `<div class="box"><b>Conexión</b><br>${esc(t.conexion)}</div>` : ""}${inR ? `<div class="box"><b>Por qué está en la ${esc(S.ruta.nombre)}</b><br>${esc(inR.por_que)}</div>` : ""}${sts.length ? `<div class="box"><b>Estaciones del mapa</b><br>${sts.map(s => esc(s.titulo)).join(" · ")}</div>` : ""}${L.fuera_de_canon ? `<p class="lead" style="font-size:14px">Esta línea no está en el orden oficial de Disney+.</p>` : ""}<div class="btns" style="margin-top:14px">${t.out ? `<button class="btn ${on ? "" : "main"}" type="button" data-act="toggle" data-id="${id}" data-close-after="1">${on ? "Quitar lámina" : I.check + "Ya la vi"}</button>` : `<button class="btn" type="button" disabled>Se estrena el ${fmt(t.estreno)}</button>`}</div>`);
  track("abrio-ficha");
}

/* ---------- compartir ---------- */
const copy = async t => { try { await navigator.clipboard.writeText(t); return true; } catch (e) { return false; } };
const shareLink = () => BASE + "#v=" + S.enc(S.payload());
const shareText = () => { const p = S.totals().pct; return `${S.st.name ? S.st.name + " lleva" : "Llevo"} ${p} % del Mapa del Multiverso Marvel (${RANKS[S.tierOf(p)][1]}). ¿Cuánto llevas tú?`; };
let blob = null;
async function shareSheet() {
  const sh = openSheet("Compartir mi avance", `<p class="lead">Se comparte una imagen con tu medalla y un link. Quien lo abra ve tus resultados y puede compararse.</p><img class="prev" id="sprev" alt="Vista previa de la imagen" style="margin:12px 0"><div class="field"><label for="sname">Tu nombre (opcional)</label><input id="sname" maxlength="24" autocomplete="nickname" placeholder="Ej: Camilo" value="${esc(S.st.name)}"></div><div class="btns"><button class="btn main" type="button" data-act="share-go">${I.share}Compartir</button><button class="btn" type="button" data-act="share-copy">Copiar link</button></div><p class="msg" id="smsg" role="status"></p>`);
  const paint = async () => { const c = await shareCard(S, BASE); const img = sh.querySelector("#sprev"); if (img) img.src = c.toDataURL("image/png"); blob = await new Promise(r => c.toBlob(r, "image/png")); };
  let tm; sh.querySelector("#sname").addEventListener("input", e => { S.setName(e.target.value.trim()); clearTimeout(tm); tm = setTimeout(paint, 250); });
  track("abrio-compartir"); paint();
}
async function shareGo() {
  const url = shareLink(), t = shareText(), msg = s => { const m = $("#smsg"); if (m) m.textContent = s; };
  try {
    const f = blob && new File([blob], "mi-mapa-multiverso.png", { type: "image/png" });
    if (f && navigator.canShare && navigator.canShare({ files: [f] })) { await navigator.share({ files: [f], text: t + " " + url }); track("compartio-avance"); return; }
    if (navigator.share) { await navigator.share({ title: "Mapa del Multiverso", text: t, url }); track("compartio-avance"); return; }
  } catch (e) { if (e && e.name === "AbortError") return; }
  msg(await copy(t + " " + url) ? "Copiado. Pégalo en WhatsApp o donde quieras." : "Mantén presionado para copiar: " + url);
}
async function shareApp() {
  const t = "Te comparto el Mapa del Multiverso: marca todo lo que has visto del UCM como un álbum y sube de rango" + (S.ruta && S.routeStats().dias >= 0 ? ` antes de ${S.ruta.meta_titulo}.` : ".");
  try { if (navigator.share) { await navigator.share({ title: "Mapa del Multiverso", text: t, url: BASE }); track("compartio-app"); return; } } catch (e) { if (e && e.name === "AbortError") return; }
  toast(await copy(t + " " + BASE) ? "Link de la app copiado" : "Link: " + BASE);
}
function showShared(tok) {
  let v; try { v = S.dec(tok); } catch (e) { v = null; }
  const back = () => { try { history.replaceState(null, "", location.pathname + "#" + (ui.tab || "inicio")); } catch (e) {} };
  if (!v || typeof v !== "object") { back(); return; }
  const p = Math.max(0, Math.min(100, Math.round(+v.p || 0))), tier = S.tierOf(p), name = typeof v.n === "string" ? v.n.slice(0, 24) : "";
  const rows = (Array.isArray(v.l) ? v.l : []).filter(r => Array.isArray(r) && S.lineas[r[0]]).map(([k, n, t]) => { const mine = S.laneStats(k); n = Math.max(0, +n || 0); t = Math.max(1, +t || 1); return `<div class="r" style="--c:${LCOL[k]}"><span>${laneName(k)}</span><span class="bar"><i style="width:${Math.min(100, n / t * 100)}%"></i></span><span>${n}/${t} <small style="color:var(--soft)">· tú ${mine.n}</small></span></div>`; }).join("");
  const g = typeof v.g === "string" ? [...new Set(v.g.split(""))].filter(k => LOGROS[k]) : [];
  const mine = S.totals().pct, started = S.st.seen.size > 0;
  openSheet(name ? "El álbum de " + esc(name) : "Resultados de un amigo", `<div style="display:flex;align-items:center;gap:14px;margin:8px 0">${medal(tier, 84)}<div><div style="font:800 52px/1 var(--cond);color:var(--red)">${p}%</div><div class="rk${tier}" style="font:800 22px/1.1 var(--cond)">${esc(RANKS[tier][1])}</div></div></div><div class="cmp">${rows}</div>${g.length ? `<p style="display:flex;gap:6px;align-items:center;flex-wrap:wrap">Logros: ${g.map(k => badge(k, 34)).join("")}</p>` : ""}<div class="box">${started ? `Tú llevas ${mine} %. ${mine > p ? "¡Vas ganando!" : mine === p ? "Van empatados." : `Te faltan ${plural(p - mine, "punto", "puntos")} para alcanzarlo.`}` : "Tú todavía no empiezas tu álbum."}</div><div class="btns"><button class="btn main" type="button" data-act="shared-start">${started ? "Ver mi álbum" : "Crear mi álbum"}</button>${!standalone ? `<button class="btn" type="button" data-act="install">${I.install}Instalar la app</button>` : ""}</div>`, { onClose: back });
  track("abrio-link-compartido");
}

/* ---------- respaldo ---------- */
function backupSheet() {
  openSheet("Código de respaldo", `<p class="lead">Guárdalo (por ejemplo, mándatelo por WhatsApp). Si cambias de celular o se borra tu avance, lo pegas abajo y lo recuperas.</p><div class="field"><label for="bcode">Tu código</label><textarea id="bcode" readonly>${S.makeCode()}</textarea></div><div class="btns"><button class="btn main" type="button" data-act="bk-copy">Copiar código</button><button class="btn" type="button" data-act="bk-send">Enviármelo</button></div><div class="field" style="margin-top:20px"><label for="bin">Recuperar en este celular</label><input id="bin" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="Pega aquí un código MV1-…"></div><div class="btns"><button class="btn" type="button" data-act="bk-load">Recuperar</button></div><p class="msg" id="bmsg" role="status"></p>`);
  track("abrio-respaldo");
}
const bmsg = t => { const m = $("#bmsg"); if (m) m.textContent = t; };

/* ---------- instalar ---------- */
const ua = navigator.userAgent, isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
const isSafari = isIOS && !/CriOS|FxiOS|EdgiOS|OPiOS|GSA|Instagram|FBAN|FBAV|WhatsApp/.test(ua);
addEventListener("beforeinstallprompt", e => { e.preventDefault(); deferred = e; });
addEventListener("appinstalled", () => { deferred = null; track("app-instalada"); toast("¡App instalada! Búscala en tu pantalla de inicio."); });
async function install() {
  track("toco-instalar");
  if (deferred) { deferred.prompt(); const r = await deferred.userChoice.catch(() => ({})); deferred = null; if (r && r.outcome === "accepted") track("acepto-instalar"); return; }
  const step = (n, h) => `<li><span class="n">${n}</span><span>${h}</span></li>`;
  if (isIOS && !isSafari) return openSheet("Instalar en iPhone", `<div class="box">En iPhone solo se instala desde <b>Safari</b>. Copia este link y ábrelo ahí: <b>${esc(BASE.replace(/^https?:\/\//, ""))}</b></div><ol class="steps">${step(1, "Abre <b>Safari</b> y pega el link")}${step(2, `Toca Compartir ${I.ios}`)}${step(3, `Elige <b>Agregar a inicio</b> ${I.plus}`)}</ol><div class="btns"><button class="btn main" type="button" data-act="copy-base">Copiar link</button></div>`);
  if (isIOS) return openSheet("Instalar en iPhone", `<ol class="steps">${step(1, `Toca el botón Compartir ${I.ios} en la barra de Safari`)}${step(2, `Baja y elige <b>Agregar a inicio</b> ${I.plus}`)}${step(3, "Toca <b>Agregar</b>, arriba a la derecha")}</ol>`);
  openSheet("Instalar la app", `<ol class="steps">${step(1, "Abre esta página en <b>Chrome</b>")}${step(2, `Toca el menú ${I.dots} arriba a la derecha`)}${step(3, "Elige <b>Instalar app</b> o <b>Agregar a pantalla principal</b>")}</ol>`);
}

/* ---------- reiniciar ---------- */
function resetSheet() {
  openSheet("Reiniciar álbum", `<p>Se borran todas tus láminas y logros de este celular. Si quieres, primero guarda un código de respaldo.</p><div class="btns"><button class="btn main" type="button" data-act="reset-yes">Sí, reiniciar</button><button class="btn" type="button" data-act="backup">Primero, el respaldo</button></div>`);
}

/* ---------- eventos ---------- */
document.addEventListener("click", async e => {
  if (e.target.closest("[data-close]") || e.target.id === "scrim") { closeSheet(); return; }
  const a = e.target.closest("[data-act]"); if (!a || !S) return;
  const act = a.dataset.act, id = +a.dataset.id;
  switch (act) {
    case "toggle": if (a.dataset.closeAfter) closeSheet(); toggleTitle(id); break;
    case "open": titleSheet(id); break;
    case "goto": if (sheetOpen()) closeSheet(); go(a.dataset.tab, { order: a.dataset.order, filt: a.dataset.filt }); break;
    case "order": ui.order = a.dataset.v; saveKey("mm2-order", ui.order); document.querySelectorAll(".seg button").forEach(b => b.setAttribute("aria-pressed", b.dataset.v === ui.order)); $("#chips").hidden = ui.order === "ruta"; $("#list").innerHTML = listHTML(); if (ui.order === "ruta") track("abrio-ruta"); break;
    case "filt": ui.filt = a.dataset.v; saveKey("mm2-filt", ui.filt); $("#chips").innerHTML = chips(); $("#list").innerHTML = listHTML(); break;
    case "lane-all": markLane(a.dataset.k); break;
    case "station": stationSheet(+a.dataset.i); break;
    case "share": shareSheet(); break;
    case "share-go": shareGo(); break;
    case "share-copy": { const ok = await copy(shareText() + " " + shareLink()); const m = $("#smsg"); if (m) m.textContent = ok ? "Link copiado. Pégalo en WhatsApp o donde quieras." : "No se pudo copiar."; break; }
    case "shareapp": shareApp(); break;
    case "shared-start": closeSheet(); go("inicio"); break;
    case "install": install(); break;
    case "copy-base": toast(await copy(BASE) ? "Link copiado" : BASE); break;
    case "backup": backupSheet(); break;
    case "bk-copy": { const c = $("#bcode"); bmsg(await copy(c.value) ? "Código copiado. Guárdalo en un lugar seguro." : "Mantén presionado el código para copiarlo."); break; }
    case "bk-send": { const t = "Mi respaldo del Mapa del Multiverso: " + $("#bcode").value; try { if (navigator.share) { await navigator.share({ title: "Respaldo del Mapa del Multiverso", text: t }); break; } } catch (x) { if (x && x.name === "AbortError") break; } bmsg(await copy(t) ? "Copiado. Pégalo en un chat contigo mismo." : "Copia el código a mano."); break; }
    case "bk-load": {
      const r = S.readCode($("#bin").value); if (!r) { bmsg("Ese código no es válido. Revisa que empiece con MV1- y esté completo."); break; }
      let n = 0; const g = S.change(s => { r.ids.forEach(i => { if (!s.seen.has(i)) { s.seen.add(i); n++; } }); r.lg.forEach(k => { if (!s.logros[k]) s.logros[k] = S.today; }); });
      bmsg(n ? `Listo: se recuperaron ${plural(n, "título", "títulos")}.` : "Listo: ese código no tenía títulos nuevos para este álbum.");
      $("#bcode").value = S.makeCode(); renderTop(); track("recupero-respaldo"); setTimeout(() => announce(g), 400); break;
    }
    case "pending": pendingSheet(); break;
    case "about": aboutSheet(); break;
    case "reset": resetSheet(); break;
    case "reset-yes": {
      const snap = { seen: [...S.st.seen], logros: { ...S.st.logros } };
      S.change(s => { s.seen.clear(); Object.keys(s.logros).forEach(k => delete s.logros[k]); });
      closeSheet(); render();
      toast("Álbum reiniciado", { label: "Deshacer", run: () => { S.change(s => { snap.seen.forEach(i => s.seen.add(i)); Object.assign(s.logros, snap.logros); }); render(); } });
      break;
    }
  }
});
document.addEventListener("keydown", e => {
  const g = e.target.closest && e.target.closest("g[data-act]");
  if (g && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); g.dispatchEvent(new MouseEvent("click", { bubbles: true })); }
});
document.addEventListener("input", e => { if (e.target.id === "q") { ui.q = e.target.value; $("#list").innerHTML = listHTML(); } });

/* ---------- estadísticas anónimas ---------- */
function stats(cat) {
  window.track = n => { (window.__gq = window.__gq || []).push(n); window.__gflush && window.__gflush(); };
  const code = String((cat.estadisticas || {}).goatcounter || "").trim().toLowerCase();
  if (!/^[a-z0-9-]{2,40}$/.test(code) || /^(localhost|127\.)/.test(location.hostname)) return;
  window.__gflush = () => { const g = window.goatcounter; if (!g || !g.count) return; while (window.__gq.length) { const n = window.__gq.shift(); g.count({ path: n, title: n, event: true }); } };
  const sc = document.createElement("script"); sc.async = true; sc.src = "https://gc.zgo.at/count.js"; sc.dataset.goatcounter = "https://" + code + ".goatcounter.com/count"; sc.onload = () => setTimeout(window.__gflush, 300); document.head.appendChild(sc);
  track("app-abierta"); if (standalone) track("abierta-como-app");
}

boot();
