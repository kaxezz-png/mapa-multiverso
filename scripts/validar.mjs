// Revisa que data/catalogo.json esté bien antes de publicar.
// Uso: node scripts/validar.mjs
import { readFileSync } from "node:fs";

const cat = JSON.parse(readFileSync(new URL("../data/catalogo.json", import.meta.url), "utf8"));
const errores = [];
const lineas = Object.keys(cat.lineas || {});
const tipos = ["P", "S", "E", "A", "C"];
const fecha = /^\d{4}-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?$/;

if (!/^\d{4}-\d{2}-\d{2}$/.test(cat.actualizado || "")) errores.push("'actualizado' debe ser AAAA-MM-DD");
for (const k of cat.orden_lineas || []) if (!lineas.includes(k)) errores.push(`orden_lineas: línea desconocida '${k}'`);

const vistos = new Set();
const ids = new Set();
(cat.titulos || []).forEach((t, i) => {
  const donde = `titulos[${i}] "${t.titulo ?? "?"}"`;
  for (const campo of ["linea", "titulo", "cuando", "estreno", "tipo"])
    if (typeof t[campo] !== "string" || !t[campo].trim()) errores.push(`${donde}: falta '${campo}'`);
  if (t.linea && !lineas.includes(t.linea)) errores.push(`${donde}: línea '${t.linea}' no existe`);
  if (t.tipo && !tipos.includes(t.tipo)) errores.push(`${donde}: tipo '${t.tipo}' no válido (usa ${tipos.join(", ")})`);
  if (t.estreno && !fecha.test(t.estreno)) errores.push(`${donde}: estreno '${t.estreno}' debe ser AAAA-MM-DD o AAAA-MM`);
  if (!Number.isInteger(t.id) || t.id < 1) errores.push(`${donde}: 'id' debe ser un número entero mayor que 0`);
  else if (ids.has(t.id)) errores.push(`${donde}: el id ${t.id} está repetido`);
  else ids.add(t.id);
  const clave = `${t.linea}|${t.titulo}`;
  if (vistos.has(clave)) errores.push(`${donde}: está repetido en la misma línea`);
  vistos.add(clave);
});

(cat.rutas || []).forEach((r, i) => {
  if (!r.id || !r.nombre) errores.push(`rutas[${i}]: falta 'id' o 'nombre'`);
  if (r.meta && !fecha.test(r.meta)) errores.push(`rutas[${i}]: 'meta' debe ser AAAA-MM-DD`);
  (r.titulos || []).forEach((x, j) => {
    if (!ids.has(x.id)) errores.push(`rutas[${i}].titulos[${j}]: el id ${x.id} no existe en 'titulos'`);
    if (!Number.isInteger(x.min) || x.min < 1) errores.push(`rutas[${i}].titulos[${j}]: 'min' debe ser minutos (número entero)`);
  });
});

(cat.estaciones || []).forEach((e, i) => {
  if (typeof e.anio !== "number") errores.push(`estaciones[${i}]: 'anio' debe ser número`);
  for (const k of e.lineas || []) if (!lineas.includes(k)) errores.push(`estaciones[${i}]: línea '${k}' no existe`);
  for (const id of e.titulos || []) if (!ids.has(id)) errores.push(`estaciones[${i}]: el título ${id} no existe`);
});

if (cat.apoyo?.url && !cat.apoyo.url.startsWith("https://")) errores.push("apoyo.url debe empezar con https://");

if (errores.length) {
  console.error(`✗ ${errores.length} problema(s) en el catálogo:\n- ` + errores.join("\n- "));
  process.exit(1);
}
const prox = cat.titulos.filter(t => t.estreno > new Date().toISOString().slice(0, 10)).length;
console.log(`✓ Catálogo válido: ${cat.titulos.length} títulos, ${lineas.length} líneas, ${prox} próximos estrenos.`);
