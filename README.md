# Mapa del Multiverso

Un plano tipo metro de todo lo que el UCM considera parte de su historia (Marvel Studios, Netflix, ABC, Sony y Fox), con un álbum para marcar lo que has visto.

**Abrir la app:** https://kaxezz-png.github.io/mapa-multiverso/

**Versión 2 (beta):** https://kaxezz-png.github.io/mapa-multiverso/v2/ · usa el mismo avance que la versión 1.

## Qué tiene

- **5 líneas** de universos y **11 estaciones** donde se conectan, terminando en Avengers: Doomsday y Secret Wars.
- **Listado completo** en orden de la historia o de estreno, filtrable por línea.
- **Álbum de avance**: marca lo que viste, sube de título (de *Civil de Nueva York* a *Vigilante del Multiverso*) y completa líneas.
- **What If…?** episodio por episodio, que también suma al porcentaje.
- **Se instala como app** en Android e iPhone y funciona sin conexión.
- **Estrenos automáticos**: lo que tiene fecha futura se desbloquea solo el día que sale.

## Instalar en el celular

- **Android (Chrome):** abre el link → menú ⋮ → *Instalar app*.
- **iPhone (Safari):** abre el link → Compartir → *Agregar a inicio*.

El avance se guarda en cada teléfono; no se comparte entre personas.

## Cómo está hecho

| Pieza | Para qué |
|---|---|
| `index.html` | La app completa (HTML, CSS y JavaScript sin dependencias) |
| `v2/` | La versión 2: `index.html`, `css/app.css`, `js/` (estado, arte, interfaz y pantallas), fuentes y modo sin conexión |
| `data/catalogo.json` | Todo el contenido: títulos, líneas, estaciones, What If…? y pendientes |
| `sw.js` + `manifest.webmanifest` | App instalable y modo sin conexión |
| `scripts/validar.mjs` | Revisa el catálogo antes de publicar |
| `.github/workflows/publicar.yml` | Valida y publica en GitHub Pages en cada cambio |

Para actualizarlo con nuevos estrenos, mira [CONTRIBUTING.md](CONTRIBUTING.md).

## Probar en tu computador

```bash
python3 -m http.server 8000
# abre http://localhost:8000
```

## Aviso

Proyecto de fans, sin afiliación con Marvel, Disney ni Sony. No usa imágenes oficiales; los nombres se mencionan solo para identificar cada título. Código bajo licencia MIT.
