// Estado del álbum. Usa las mismas claves que la versión 1, así ambas versiones comparten el avance.
const safe = (() => { try { const k = "__mm"; localStorage.setItem(k, "1"); localStorage.removeItem(k); return localStorage; } catch (e) { return null; } })();
export const load = (k, d) => { try { const v = safe && safe.getItem(k); return v == null ? d : JSON.parse(v); } catch (e) { return d; } };
export const loadStr = (k, d = "") => { try { return (safe && safe.getItem(k)) ?? d; } catch (e) { return d; } };
export const saveKey = (k, v) => { try { safe && safe.setItem(k, typeof v === "string" ? v : JSON.stringify(v)); } catch (e) {} };

export const hoy = () => new Date().toLocaleDateString("sv-SE");
export const daysTo = (iso, from = hoy()) => Math.round((Date.parse((iso.length === 7 ? iso + "-01" : iso) + "T00:00:00") - Date.parse(from + "T00:00:00")) / 864e5);

export const RANKS = [[0, "Civil de Nueva York"], [5, "Recluta de S.H.I.E.L.D."], [15, "Agente de campo"], [30, "Vengador en entrenamiento"], [50, "Vengador oficial"], [70, "Guardián de la Galaxia"], [85, "Hechicero Supremo"], [100, "Vigilante del Multiverso"]];
export const LOGROS = { a: "Guardián de la Línea Sagrada", b: "Archivista de S.H.I.E.L.D.", o: "Explorador del Multiverso", f: "Mutante honorario", s: "Tejedor del Spider-Verso" };
export const LCOL = { a: "#e0182d", b: "#1e6fd9", o: "#0f9d9a", f: "#f07c00", s: "#8a4fd8" };
const LORD = ["a", "b", "o", "f", "s"];

export function createStore(cat) {
  const today = hoy();
  const lineas = cat.lineas, order = cat.orden_lineas;
  const T = cat.titulos.map((x, i) => ({ ...x, idx: i, key: x.linea + "|" + x.titulo, out: x.estreno <= today || x.estreno.length === 7 && x.estreno + "-01" <= today }));
  const byId = new Map(T.map(t => [t.id, t]));
  const byKey = new Map(T.map(t => [t.key, t]));
  const released = T.filter(t => t.out);
  const ruta = (cat.rutas || [])[0] || null;
  const stations = (cat.estaciones || []).map((e, i) => ({ ...e, i, ids: e.titulos || [] }));

  const st = {
    seen: new Set(Object.keys(load("mm-seen", {})).map(k => byKey.get(k)).filter(Boolean).map(t => t.id)),
    logros: load("mm-logros", {}),
    name: loadStr("mm-name"),
  };
  const listeners = new Set();
  const persist = () => {
    const o = {}; st.seen.forEach(id => { const t = byId.get(id); if (t) o[t.key] = 1; });
    saveKey("mm-seen", o); saveKey("mm-logros", st.logros);
  };

  const isSeen = t => st.seen.has(t.id);
  const laneTitles = k => T.filter(t => t.linea === k);
  const laneStats = k => { const r = laneTitles(k).filter(t => t.out); const n = r.filter(isSeen).length; return { k, n, t: r.length, p: r.length ? n / r.length : 0, done: r.length > 0 && n === r.length }; };
  const totals = () => { const n = released.filter(isSeen).length; return { n, t: released.length, pct: Math.floor(n / released.length * 100 + 1e-9) }; };
  const tierOf = p => { let i = 0; RANKS.forEach((r, j) => { if (p >= r[0]) i = j; }); return i; };
  const stationOpen = s => s.ids.length > 0 && s.ids.every(id => { const t = byId.get(id); return t && t.out && st.seen.has(id); });
  const routeItems = () => ruta ? ruta.titulos.map(x => ({ ...x, t: byId.get(x.id) })).filter(x => x.t) : [];
  const routeStats = () => {
    const it = routeItems(), done = it.filter(x => isSeen(x.t));
    const left = it.filter(x => !isSeen(x.t)).reduce((a, x) => a + x.min, 0);
    return { it, n: done.length, t: it.length, left, total: it.reduce((a, x) => a + x.min, 0), dias: ruta ? daysTo(ruta.meta, today) : 0, aprox: it.some(x => x.aprox && !isSeen(x.t)), done: it.length > 0 && done.length === it.length };
  };
  const nextUp = () => {
    for (const k of order) for (const t of laneTitles(k)) if (t.out && !isSeen(t)) return t;
    return null;
  };
  const snapshot = () => ({ tier: tierOf(totals().pct), route: routeStats().done, open: new Set(stations.filter(stationOpen).map(s => s.i)) });

  // Aplica un cambio y devuelve lo que se ganó con él (para celebrar).
  function change(fn) {
    const before = snapshot();
    fn(st);
    const gained = { tier: null, lanes: [], route: false, stations: [] };
    for (const k of order) if (!st.logros[k] && laneStats(k).done) { st.logros[k] = today; gained.lanes.push(k); }
    persist();
    const after = snapshot();
    if (after.tier > before.tier) gained.tier = after.tier;
    if (after.route && !before.route) gained.route = true;
    after.open.forEach(i => { if (!before.open.has(i)) gained.stations.push(stations[i]); });
    listeners.forEach(l => l());
    return gained;
  }
  // Otorga en silencio los logros que ya correspondían (por ejemplo, avance que viene de la v1).
  for (const k of order) if (!st.logros[k] && laneStats(k).done) st.logros[k] = today;
  persist();

  const setName = n => { st.name = n.slice(0, 24); saveKey("mm-name", st.name); };

  // Respaldo: mismo formato MV1 que la versión 1.
  const b64 = u => { let s = ""; u.forEach(x => s += String.fromCharCode(x)); return btoa(s).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, ""); };
  const unb64 = s => Uint8Array.from(atob(s.replace(/-/g, "+").replace(/_/g, "/")), c => c.charCodeAt(0));
  const makeCode = () => {
    const max = Math.max(...T.map(t => t.id)), u = new Uint8Array(2 + Math.ceil((max + 1) / 8));
    u[0] = 1; LORD.forEach((k, i) => { if (st.logros[k]) u[1] |= 1 << i; });
    st.seen.forEach(id => { u[2 + (id >> 3)] |= 1 << (id & 7); });
    return "MV1-" + b64(u);
  };
  const readCode = c => {
    const m = String(c).trim().match(/^MV1-([A-Za-z0-9_-]{4,400})$/); if (!m) return null;
    let u; try { u = unb64(m[1]); } catch (e) { return null; }
    if (u[0] !== 1) return null;
    const ids = []; for (let i = 2; i < u.length; i++) for (let b = 0; b < 8; b++) if (u[i] & (1 << b)) ids.push((i - 2) * 8 + b);
    return { ids: ids.filter(id => byId.has(id)), lg: LORD.filter((k, i) => u[1] & (1 << i)) };
  };

  // Link para compartir: mismo formato que la versión 1 (#v=…).
  const payload = () => ({ n: st.name, p: totals().pct, l: order.map(k => { const s = laneStats(k); return [k, s.n, s.t]; }), g: Object.keys(st.logros).join("") });
  const enc = o => btoa(unescape(encodeURIComponent(JSON.stringify(o)))).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  const dec = t => JSON.parse(decodeURIComponent(escape(atob(t.replace(/-/g, "+").replace(/_/g, "/")))));

  return {
    cat, lineas, order, T, byId, released, ruta, stations, st, today,
    isSeen, laneTitles, laneStats, totals, tierOf, stationOpen, routeItems, routeStats, nextUp,
    change, setName, makeCode, readCode, payload, enc, dec,
    on: f => listeners.add(f),
    toggle: id => change(s => { s.seen.has(id) ? s.seen.delete(id) : s.seen.add(id); }),
  };
}

export const norm = s => s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
