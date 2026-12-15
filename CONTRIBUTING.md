# Cómo actualizar el mapa

Todo el contenido vive en **`data/catalogo.json`**. Para agregar estrenos o corregir datos no hace falta tocar el código.

## Agregar un estreno nuevo

1. Abre `data/catalogo.json` en GitHub y toca el lápiz (*Edit*).
2. Busca la línea donde va y agrega un bloque en el lugar que le toca dentro de la historia:

```json
{
  "id": 129,
  "linea": "a",
  "titulo": "Shang-Chi 2",
  "cuando": "Después de Secret Wars",
  "estreno": "2028-09-01",
  "tipo": "P",
  "plataforma": "Cine",
  "conexion": "Vuelve Shang-Chi tras los Diez Anillos."
}
```

3. Cambia `"actualizado"` a la fecha de hoy.
4. Guarda con **Commit changes**. GitHub revisa el archivo y publica la página sola en 1 o 2 minutos.

## Campos

| Campo | Qué va |
|---|---|
| `id` | Número permanente: el más alto que exista + 1 (ver «Ids y respaldos») |
| `linea` | `a` Línea Sagrada 616 · `b` ABC/Hulu/Freeform · `o` otros universos de Marvel Studios · `f` Fox y pre-UCM · `s` Sony |
| `titulo` | Nombre como se conoce en Latinoamérica |
| `cuando` | Cuándo ocurre dentro de la historia (texto libre; usa ≈ si es aproximado) |
| `estreno` | `AAAA-MM-DD`, o `AAAA-MM` si todavía no hay día |
| `tipo` | `P` película · `S` serie · `E` especial · `A` animada · `C` cortos |
| `plataforma` | Opcional: Cine, Disney+, Netflix… |
| `conexion` | Opcional: con qué otros títulos se conecta, en una oración que termine en punto |

Lo que tenga fecha futura aparece en **Próximos estrenos** y se desbloquea solo el día del estreno; no hay que volver a editarlo. Si solo tenía mes (`AAAA-MM`), conviene poner el día exacto apenas se anuncie.

## Regla de canon

Un título entra a la Línea Sagrada solo si Marvel Studios lo produjo para la 616 o si Disney+ lo incluye en su orden cronológico oficial del UCM. Ante la duda, va en su propia línea.

## Si algo falla

Si el archivo tiene un error, la pestaña **Actions** se pone en rojo y la página **no** se publica (la versión anterior sigue en línea). Abre el error: dice exactamente qué título y qué campo revisar.

## Ids y respaldos

Cada título tiene un `id` numérico permanente. Al agregar un título nuevo, dale el número más alto + 1. Nunca cambies ni reutilices un id: los códigos de respaldo (`MV1-…`) dependen de esos números.

El avance de cada persona se guarda por línea y nombre del título, así que si corriges un nombre, quienes ya lo habían marcado tendrán que marcarlo de nuevo. Cambia nombres solo cuando sea necesario.

## Estaciones

`estaciones` son los cruces del mapa. Cada una tiene el año donde se dibuja (`anio`, con decimales para ubicarla dentro del año), las líneas que conecta (`lineas`), un `titulo`, un `detalle` y los ids de los títulos que la desbloquean (`titulos`). La estación final lleva `"terminal": true`.

## Rutas

`rutas` guarda listas guiadas, como la Ruta Doomsday: `nombre`, la fecha de la meta (`meta`, `AAAA-MM-DD`), el título de la meta (`meta_titulo`), la `fuente` y la lista de `titulos`. Cada entrada apunta a un título por su `id`, con su duración en minutos (`min`) y un texto corto de por qué verlo (`por_que`). Marca `"aprox": true` si la duración es estimada.

## Estadísticas de visitas

La app cuenta visitas y algunos eventos de forma anónima con [GoatCounter](https://www.goatcounter.com) (gratis para proyectos no comerciales, sin cookies). El código va en `"estadisticas": { "goatcounter": "mapa-multiverso" }` y el panel queda en `https://mapa-multiverso.goatcounter.com`. Solo tú puedes verlo.

| Evento | Qué significa |
|---|---|
| `app-abierta` | Alguien abrió la app |
| `abierta-como-app` | La abrió desde el ícono instalado (Android o iPhone) |
| `toco-instalar` | Tocó «Instalar la app» |
| `acepto-instalar` | Aceptó la ventana de instalación (Android) |
| `app-instalada` | Android confirmó que la app quedó instalada |
| `compartio-app` | Mandó el link de la app a alguien |
| `abrio-compartir` / `compartio-avance` | Abrió la hoja para compartir / compartió su avance |
| `abrio-link-compartido` | Alguien abrió el avance que le compartió un amigo |
| `abrio-respaldo` / `recupero-respaldo` | Abrió el código de respaldo / recuperó un avance |
| `abrio-ruta` / `completo-ruta` | Abrió la Ruta Doomsday / la completó |
| `subio-rango-N` | Alguien llegó al rango N (del 2 al 8) |
| `logro-linea-X` | Alguien completó la línea X |
| `marco-linea-completa` | Usó «Ya vi toda esta línea» |
| `abrio-ficha` / `abrio-estacion` | Abrió la ficha de un título / una estación del mapa |

En iPhone no existe aviso de instalación, así que ahí la mejor señal es `abierta-como-app`.
