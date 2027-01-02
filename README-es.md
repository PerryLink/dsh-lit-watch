# dsh-lit-watch

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Monitorización incremental de literatura en Crossref para DeepSeek Harness: guarda consultas con ventanas temporales deslizantes, compara contra un almacén local de DOI vistos y exporta resúmenes Markdown/SARIF 2.1.0.**

![Tarjeta de resultado real de dsh-lit-watch en DeepSeek Harness Web UI](docs/assets/dsh-lit-watch-tool-card-2026-12-13.png)

### Prueba esto primero

> Añade una vigilancia nombrada de Crossref con `lit_watch_add`, ejecuta la comparación incremental con `lit_watch_run` y genera un resumen Markdown/SARIF con `lit_watch_report`.

## Descripción general

`dsh-lit-watch` rastrea lo publicado recientemente en una búsqueda bibliográfica de Crossref desde tu última ejecución y devuelve únicamente los elementos nuevos. Persiste vigilancias nombradas, un almacén local de DOI vistos e historial exacto de URL bajo `.lit-watch`, y genera resúmenes concisos en Markdown junto con notas SARIF 2.1.0.

## Inicio rápido

Instala en tu perfil de DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-lit-watch
```

Guarda una vigilancia con `lit_watch_add`, ejecuta una o todas mediante `lit_watch_run` y genera el último resumen incremental con `lit_watch_report`.

## Capacidades principales

- **Vigilancias nombradas de Crossref (`lit_watch_add`)**: guarda una cadena `query.bibliographic` de Crossref, filtro opcional (como `type:journal-article`), fecha inicial `since` y límite de filas.
- **Comparación incremental con ventana deslizante (`lit_watch_run`)**: consulta `api.crossref.org/works`, filtra los DOI ya registrados en `seen.json`, solapa las ventanas posteriores en 1 día (`última fecha exitosa − 1 día`) para capturar trabajos indexados con retraso, registra la URL exacta en `runs.jsonl` y aísla errores de red por vigilancia sin avanzar las fallidas.
- **Resúmenes Markdown y SARIF 2.1.0 (`lit_watch_report`)**: formatea los elementos nuevos por vigilancia en tablas Markdown (DOI, título, año, revista) junto con notas SARIF 2.1.0.

## Cómo funciona

![Flujo de comparación incremental y resumen de dsh-lit-watch](docs/assets/dsh-lit-watch-flow-v5-light.svg)

1. `lit_watch_add` guarda las definiciones de vigilancia en `<root>/watches.json`.
2. `lit_watch_run` construye la URL exacta de Crossref, comprueba la caché SHA-256 de 6 horas (salvo `fresh: true`), compara los DOI devueltos con `<root>/seen.json` y añade metadatos de ejecución a `<root>/runs.jsonl`.
3. `lit_watch_report` convierte las últimas ejecuciones (por defecto las últimas 50) en un resumen Markdown y un informe SARIF 2.1.0.

## Comandos, herramientas e interfaz

| Herramienta | Propósito |
| --- | --- |
| `lit_watch_add` | Guarda o reemplaza una vigilancia bibliográfica de Crossref con filtro opcional y fecha `since` |
| `lit_watch_run` | Ejecuta vigilancias guardadas, compara con `seen.json`, actualiza ventanas y registra URL exactas |
| `lit_watch_report` | Genera un resumen Markdown y notas SARIF 2.1.0 a partir de ejecuciones recientes |

## Configuración

TTL de caché, `mailto` del polite pool, límites de tasa, límites de redirección, tope de vigilancias y códigos de error están documentados en [docs/configuration.md](docs/configuration.md).

## Límites de seguridad, permisos y limitaciones conocidas

- **Lista blanca exacta solo HTTPS**: se conecta exclusivamente a `api.crossref.org`, revalida cada salto de redirección manual, prohíbe credenciales en URL o puertos personalizados y envía solo la cadena de consulta.
- **Estado JSON local (no registros REP)**: el estado se guarda localmente en `watches.json`, `seen.json` y `runs.jsonl` bajo `root`; `dsh-research-core` se declara únicamente como contrato peer de familia.
- **Solo Crossref e impulsado por invocación**: rastrea únicamente metadatos bibliográficos de Crossref (sin texto completo, resúmenes, citas ni webhooks); un nuevo DOI no implica relevancia ni calidad.

## Compatibilidad

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible con modo PTC predeterminado `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · SO: Windows / macOS / Linux · Licencia: Apache-2.0

## Extensiones y uso avanzado

- **Resúmenes programados**: combina `lit_watch_run` y `lit_watch_report` con las tareas periódicas de tu host para recibir boletines diarios o semanales de artículos recién indexados.

## Preguntas frecuentes

**¿Qué ocurre si Crossref agota el tiempo de espera durante `lit_watch_run`?**
El error se registra por vigilancia en `runs[].error` y su `lastRunAt` permanece intacto, de modo que la siguiente ejecución cubre automáticamente el intervalo perdido.

**¿Por qué cada ejecución posterior resta 1 día a `lastRunAt`?**
El solapamiento de 1 día evita omitir publicaciones indexadas con retraso, mientras `seen.json` elimina cualquier duplicado.

## Ecosistema e interoperabilidad

`dsh-lit-watch` complementa a `dsh-lit-harvest`, `dsh-cite-verify` y `dsh-retraction-watch` en la suite de investigación PerryLink. Consulta toda la familia de plugins en [docs/family.md](docs/family.md).

## Desarrollo y licencia

```bash
pnpm install
pnpm test
pnpm build
```

Licenciado bajo la [Licencia Apache-2.0](LICENSE). Plugin comunitario, no afiliado con DeepSeek.
