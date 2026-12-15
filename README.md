# Mapa del Multiverso

Un álbum tipo metro de todo lo que el UCM considera parte de su historia (Marvel Studios, Netflix, ABC, Sony y Fox): marcas lo que viste, subes de rango, completas líneas y desbloqueas las estaciones donde se cruzan los universos.

**Abrir la app:** https://kaxezz-png.github.io/mapa-multiverso/

## Qué tiene

- **Inicio**: tu medalla y porcentaje, tu próxima estación (el siguiente título por ver, marcable en un toque), la Ruta Doomsday, tus líneas y los próximos estrenos.
- **Álbum**: más de 120 películas y series en 5 líneas, con búsqueda y orden por historia, por estreno o por la Ruta Doomsday. Cada título tiene su ficha.
- **Mapa**: un plano interactivo donde cada línea se pinta según tu avance y 11 estaciones se desbloquean al ver sus títulos.
- **Logros**: 8 medallas de rango (de *Civil de Nueva York* a *Vigilante del Multiverso*), un logro por cada línea completa y las estaciones.
- **Compartir**: una imagen con tu medalla y un link para que tus amigos se comparen contigo.
- **Código de respaldo** para llevar tu avance a otro celular.
- **Se instala como app** en Android e iPhone y funciona sin conexión.
- **Estrenos automáticos**: lo que tiene fecha futura se desbloquea solo el día que sale.

## Instalar en el celular

- **Android (Chrome):** abre el link → menú ⋮ → *Instalar app*.
- **iPhone (Safari):** abre el link → Compartir → *Agregar a inicio*.

El avance se guarda en cada teléfono, no en un servidor. Para pasarlo a otro celular, usa el código de respaldo.

## Cómo está hecho

HTML, CSS y JavaScript sin dependencias ni paso de compilación.

| Pieza | Para qué |
|---|---|
| `index.html` | La estructura de la app |
| `css/app.css` | Estilos, con modo claro y oscuro |
| `js/` | `store.js` (avance y logros), `art.js` (medallas e íconos), `ui.js` (hojas y avisos) y `app.js` (pantallas) |
| `data/catalogo.json` | Todo el contenido: títulos, líneas, estaciones, rutas y lo que falta |
| `sw.js` + `manifest.webmanifest` | App instalable y modo sin conexión |
| `fonts/` | Barlow y Barlow Condensed (licencia OFL) |
| `v1/` | La versión clásica, que usa el mismo avance |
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
