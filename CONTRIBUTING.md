# Cómo actualizar el mapa

Todo el contenido vive en **`data/catalogo.json`**. No hace falta tocar `index.html`.

## Agregar un estreno nuevo

1. Abre `data/catalogo.json` en GitHub y toca el lápiz (Editar).
2. Busca la línea donde va y agrega un bloque en el lugar que le toca dentro de la historia:

```json
{
  "linea": "a",
  "titulo": "Avengers: Secret Wars",
  "cuando": "—",
  "estreno": "2027-12-17",
  "tipo": "P",
  "plataforma": "Cine",
  "conexion": "Final de la Saga del Multiverso"
}
```

3. Cambia `"actualizado"` a la fecha de hoy.
4. Guarda con **Commit changes**. GitHub revisa el archivo y publica la página sola en 1 o 2 minutos.

## Campos

| Campo | Qué va |
|---|---|
| `linea` | `a` Línea Sagrada 616 · `b` ABC/Hulu/Freeform · `o` otros universos de Marvel Studios · `f` Fox y pre-UCM · `s` Sony |
| `titulo` | Nombre como se conoce en Latinoamérica |
| `cuando` | Cuándo ocurre dentro de la historia (texto libre, usa ≈ si es aproximado) |
| `estreno` | `AAAA-MM-DD`, o `AAAA-MM` si todavía no hay día |
| `tipo` | `P` película · `S` serie · `E` especial · `A` animada · `C` cortos |
| `plataforma` | Opcional: Cine, Disney+, Netflix… |
| `conexion` | Opcional: con qué otros títulos se conecta |

Lo que tenga fecha futura aparece como **Próximo** y se desbloquea solo el día del estreno; no hay que volver a editarlo.

## Regla de canon

Un título entra a la Línea Sagrada solo si Marvel Studios lo produjo para la 616 o si Disney+ lo incluye en su orden cronológico oficial del UCM. Ante la duda, va en su propia línea.

## Si algo falla

Si el archivo tiene un error, la pestaña **Actions** se pone en rojo y la página **no** se publica (la versión anterior sigue en línea). Abre el error: dice exactamente qué título y qué campo revisar.

## Estadísticas de visitas

La app puede contar visitas e instalaciones de forma anónima con [GoatCounter](https://www.goatcounter.com) (gratis para proyectos no comerciales, sin cookies).

1. Crea una cuenta en goatcounter.com y elige un código, por ejemplo `mapa-multiverso`.
2. En `data/catalogo.json`, escribe ese código en `"estadisticas": { "goatcounter": "mapa-multiverso" }`.
3. Guarda. Tu panel queda en `https://mapa-multiverso.goatcounter.com`.

Además de las visitas, se cuentan estos eventos:

| Evento | Qué significa |
|---|---|
| `toco-instalar` | Alguien tocó el botón "Instalar la app" |
| `acepto-instalar` | Aceptó la ventana de instalación (Android) |
| `app-instalada` | Android confirmó que la app quedó instalada |
| `abierta-como-app` | Alguien abrió la app desde el ícono instalado (Android o iPhone) |

En iPhone no existe aviso de instalación, así que ahí la mejor señal es `abierta-como-app`.

## Ids y respaldos

Cada título tiene un `id` numérico permanente. Al agregar un título nuevo, dale el número más alto + 1. Nunca cambies ni reutilices un id: los códigos de respaldo (`MV1-…`) dependen de esos números.

## Rutas

`rutas` guarda listas guiadas (como la Ruta Doomsday). Cada entrada apunta a un título por su `id`, con su duración en minutos (`min`) y un texto corto de por qué verlo (`por_que`). Marca `"aprox": true` si la duración es estimada.
