<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-lit-watch/main/docs/assets/dsh-lit-watch-tool-card-2026-12-13.png" width="100%" alt="Tarjeta real del resultado de dsh-lit-watch: la llamada lit_watch_report expandida en la interfaz web de DeepSeek Harness, con sus argumentos de entrada y la salida real">

<sub>Captura real (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): la interfaz web renderiza el resultado de <code>lit_watch_report</code> — un resumen Markdown de una ejecución real de Crossref: consulta <code>retrieval-augmented generation citation attribution</code>, 5 DOI nuevos de 9115 coincidencias, 5 ya vistos. La ejecución consultó realmente api.crossref.org desde un directorio de estado temporal; la sesión es un fixture v4 validado por el host y construido con la salida real, no un mockup.</sub>

# dsh-lit-watch

Versión actual `0.1.16`.

**Qué hay de nuevo en esta búsqueda desde la última vez — y solo eso.**

*Consultas bibliográficas de Crossref guardadas con ventanas temporales, un almacén de DOI vistos para que las ejecuciones repetidas devuelvan solo elementos realmente nuevos, y un resumen Markdown + SARIF.*

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()

</div>

---

## Qué hace

- **`lit_watch_add`** — guarda un watch con nombre: una cadena `query.bibliographic` de Crossref, filtros adicionales opcionales (`type:journal-article`), una fecha `since` fija y un número de filas.
- **`lit_watch_run`** — consulta Crossref, conserva solo los DOI que no están en el almacén local de vistos, registra la URL exacta, avanza la ventana temporal y anexa a `runs.jsonl`. Un fallo de red se informa por watch y **no avanza** ese watch.
- **`lit_watch_report`** — resumen Markdown (una tabla por watch) + notas SARIF 2.1.0 para los elementos nuevos.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-lit-watch/main/docs/assets/dsh-lit-watch-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-lit-watch/main/docs/assets/dsh-lit-watch-flow-v5-light.svg" width="100%" alt="dsh-lit-watch estructura: una consulta de Crossref guardada más una ventana since se convierte en una única URL api.crossref.org/works, los DOI nuevos se comparan con el almacén local de vistos, la ejecución se anexa a runs.jsonl con la URL exacta, y se renderizan un resumen Markdown y SARIF; una ejecución fallida se informa por watch y no avanza la ventana">
</picture>

*Estructura: consulta → diferencia → registro; `runs[]` y el resumen + SARIF son las dos salidas, y el almacén de vistos es lo que hace que una ejecución repetida devuelva solo elementos realmente nuevos. Las etiquetas de token dentro del diagrama son los nombres reales de herramientas y campos, así que la misma imagen sirve para los cinco idiomas.*

## Capacidad verificada del proveedor

`GET /works?query.bibliographic=…&filter=from-pub-date:…&rows=…&select=…` se verificó en vivo el 2026-11-08 (HTTP 200, `total-results` y elementos analizados). El plugin usa exactamente esta forma; la URL se guarda con cada ejecución para que se pueda reproducir un resumen.

## Qué no hace

- **Sin juicio de relevancia.** Un watch es una `ventana de fechas × consulta`; nuevo ≠ importante, y se aplican la cobertura y el retraso de Crossref.
- **Sin texto completo, sin resúmenes, sin recuentos de citas.** Solo los campos solicitados en `select`.
- **Sin alertas por correo/webhook.** Las ejecuciones las impulsa quien llama (el planificador del host o el usuario).
- **Sin fuentes distintas de Crossref.** Los watch de PubMed/arXiv/CNKI están fuera del alcance.
- **Sin evidencia REP.** El estado es JSON local (`watches.json`, `seen.json`, `runs.jsonl`), no un registro REP; se dice explícitamente en lugar de dejarlo implícito.

## Ventanas temporales

- Primera ejecución de un watch: sin `from-pub-date` a menos que el watch tenga `since`.
- Ejecuciones posteriores: `since = fecha de la última ejecución exitosa − 1 día` (solapamiento), para que no se pierda una publicación indexada tarde; el almacén de vistos elimina los duplicados del solapamiento.
- Una ejecución fallida deja `lastRunAt` intacto, así que la siguiente vuelve a cubrir el intervalo en lugar de saltárselo.

## Herramientas

### `lit_watch_add`

`{ name, query, filter?, since?, rows?, replace? }` → `{ ok, watch }`.

### `lit_watch_run`

`{ name?, fresh? }` → `{ ok, runs, totalNew, warnings }`.

### `lit_watch_report`

`{ runs? }` (por defecto: los últimos 50 del historial) → `{ ok, markdown, sarif }`.

### Códigos de error

Fallos de herramienta: `INVALID_INPUT` · `WATCH_UNKNOWN` · `WATCH_EXISTS` · `LIMIT` · `STORE_ERROR`.

Errores de ejecución por watch (dentro de `runs[].error`): `blocked_host` · `invalid_url` · `too_many_redirects` · `timeout` · `http_error` · `invalid_response` · `network_error`.

## Compatibilidad e instalación

| | |
|---|---|
| DeepSeek Harness | `dsh-v0.3.0-rc.4` (verificado 2026-12-18); `engines.dsh`: `>=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0`; los rangos de peers DSH están en `package.json`. |
| Node | `^22.19.0 \|\| >=24.9.0` (probado `24.22.1`), solo ESM |
| Peers | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 || ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 || ~3.20.0-alpha.3` |
| Dependencias en tiempo de ejecución | **cero** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-lit-watch
dsh --profile <name> --dump-config | grep dsh-lit-watch
```

> **Nota sobre los peers de la familia:** `@perrylink/dsh-research-core` se declara como peer para un contrato de instalación único y uniforme en toda la familia de investigación, aunque este paquete no lo importa en tiempo de ejecución.

## Configuración

| Clave | Valor por defecto | Significado |
|---|---|---|
| `enabled` | `true` | `false` no monta nada |
| `root` | `.lit-watch` | watches, almacén de vistos, historial de ejecuciones, caché |
| `userAgent` / `mailto` | `dsh-lit-watch/0.1.0 …` / — | grupo "polite" de Crossref |
| `timeoutMs` / `minIntervalMs` | `15000` / `150` | límites de la petición |
| `retries` / `maxRedirects` | `1` / `3` | reintentos/redirecciones acotados |
| `cacheTtlMs` | `21600000` | caché de respuestas de 6 h (`fresh` la omite) |
| `maxResults` / `maxWatches` | `100` / `50` | tope de filas y tope de watches |

## Límites de seguridad

- Solo HTTPS, lista de hosts exactos (`api.crossref.org`), redirecciones manuales revalidadas salto a salto.
- Sin credenciales en las URL, sin puertos personalizados; no se envía más dato de usuario que el texto de la consulta.
- Los estados no 2xx y los cuerpos no JSON hacen fallar el watch en lugar de tratarse como un resultado vacío; la caché de respuestas se indexa por el SHA-256 de la URL exacta.
- Los archivos de estado son JSON local; las escrituras solo ocurren bajo `root`.

## Evaluación

![dsh-lit-watch: una mockup ilustrativo (salida real renderizada) de las puertas del repositorio — la compilación TypeScript, la suite de 5 archivos y la comprobación de la superficie del paquete, todo sin conexión](https://raw.githubusercontent.com/PerryLink/dsh-lit-watch/main/docs/assets/dsh-lit-watch-demo.gif)

*Animado: stdout real de `pnpm run build` → `pnpm test` → `pnpm run verify:package` del propio repositorio (fixtures sin conexión, sin red; reejecutado el 2026-11-21). La suite pasa 31 pruebas en 5 archivos.*

**31 pruebas**: construcción de URL (consulta, filtro combinado, mailto), validación de fechas y nombres incluidas fechas de calendario imposibles, análisis de elementos (DOI/título obligatorios, año/revista/autores) y rechazo de respuestas malformadas, diff insensible a mayúsculas y minúsculas, deduplicación en tiempo de ejecución a lo largo de tres ejecuciones (2 → 0 → 1 nuevos) con avance de ventana, aciertos de caché por URL exacta, `fresh` que omite la caché y rechazo de cachear un cuerpo malformado, aislamiento local de fallos de red sin avance de ventana, reemplazo/desconocido/límites de watch, rechazo de almacén corrupto, resumen + historial, límites HTTP (lista de permitidos, revalidación de redirecciones salto a salto, tope de redirecciones, rechazo de no 2xx, reintento 429, timeout, limitación de tasa), esquemas de herramientas, add→run→report de extremo a extremo, ramas de fallo, contrato de plugin, contrato de paquete.

No se declara ningún benchmark: el valor es la corrección de la diferencia contra un almacén de vistos fijo, que las pruebas fijan; no hay un corpus etiquetado de relevancia.

El hero del README es ahora una **captura real de la tarjeta de resultado de la herramienta**, <code>docs/assets/dsh-lit-watch-tool-card-2026-12-13.png</code>: la sesión fixture se construye a partir de la salida real de la herramienta con <code>make-session.mjs</code>, se valida con el lector v4 del host, la renderiza la interfaz web de DSH <code>dsh-v0.3.0-rc.1</code> en un <code>DSH_HOME</code> aislado y se captura con Playwright a 1440×900 (2026-12-13; tubería de captura: <a href="https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md"><code>00-live/fleet-2026-12-13/assets/toolview-capture/README.md</code></a>). La base de la entrada construida queda registrada en <code>capture.json</code> en <code>input_constructed</code>/<code>input_construction</code>; los banners hero antiguos generados, el diagrama de flujo y las imágenes de demostración permanecen en <code>docs/assets/</code> para enlaces externos.

## Limitaciones conocidas (v0.1)

- El ranking de `query.bibliographic` es de Crossref; un watch puede perder elementos relevantes que queden por debajo de `rows`.
- Sin filtros de ORCID/afiliación más allá del paso directo del `filter` de Crossref.
- Sin deduplicación por título (los registros sin DOI se omiten por diseño).
- El almacén de vistos crece con cada DOI nuevo; en v0.1 no hay poda automática.

## Licencia

Apache-2.0. Sin código de terceros en tiempo de ejecución.

## Familia y agradecimientos

<details>
<summary>Desplegar todos los plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-drill-script-check](https://github.com/PerryLink/dsh-drill-script-check)** |  |
| **[dsh-eia-guide-check](https://github.com/PerryLink/dsh-eia-guide-check)** |  |
| **[dsh-emergency-plan](https://github.com/PerryLink/dsh-emergency-plan)** |  |
| **[dsh-essay-rubric-check](https://github.com/PerryLink/dsh-essay-rubric-check)** |  |
| **[dsh-evidence-check](https://github.com/PerryLink/dsh-evidence-check)** |  |
| **[dsh-export-ctl-check](https://github.com/PerryLink/dsh-export-ctl-check)** |  |
| **[dsh-fast](https://github.com/PerryLink/dsh-fast)** |  |
| **[dsh-fmea-table-check](https://github.com/PerryLink/dsh-fmea-table-check)** |  |
| **[dsh-forecast-penalty](https://github.com/PerryLink/dsh-forecast-penalty)** |  |
| **[dsh-fund-research](https://github.com/PerryLink/dsh-fund-research)** |  |
| **[dsh-github-bot](https://github.com/PerryLink/dsh-github-bot)** |  |
| **[dsh-gongwen-flow-check](https://github.com/PerryLink/dsh-gongwen-flow-check)** |  |
| **[dsh-gongwen-word-check](https://github.com/PerryLink/dsh-gongwen-word-check)** |  |
| **[dsh-guard-plan-qc](https://github.com/PerryLink/dsh-guard-plan-qc)** |  |
| **[dsh-hazchem-check](https://github.com/PerryLink/dsh-hazchem-check)** |  |
| **[dsh-hazplan-check](https://github.com/PerryLink/dsh-hazplan-check)** |  |
| **[dsh-hidden-risk-map](https://github.com/PerryLink/dsh-hidden-risk-map)** |  |
| **[dsh-hs-classify](https://github.com/PerryLink/dsh-hs-classify)** |  |
| **[dsh-icd-rule-check](https://github.com/PerryLink/dsh-icd-rule-check)** |  |
| **[dsh-industry-research](https://github.com/PerryLink/dsh-industry-research)** |  |
| **[dsh-lawcite-adapter](https://github.com/PerryLink/dsh-lawcite-adapter)** |  |
| **[dsh-laya](https://github.com/PerryLink/dsh-laya)** |  |
| **[dsh-lc-doc-check](https://github.com/PerryLink/dsh-lc-doc-check)** |  |
| **[dsh-learning-gap-check](https://github.com/PerryLink/dsh-learning-gap-check)** |  |
| **[dsh-library](https://github.com/PerryLink/dsh-library)** |  |
| **[dsh-local-ai](https://github.com/PerryLink/dsh-local-ai)** |  |
| **[dsh-lsp-actions](https://github.com/PerryLink/dsh-lsp-actions)** |  |
| **[dsh-mask](https://github.com/PerryLink/dsh-mask)** |  |
| **[dsh-mcp-panel](https://github.com/PerryLink/dsh-mcp-panel)** |  |
| **[dsh-medrec-qc](https://github.com/PerryLink/dsh-medrec-qc)** |  |
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-nsfc-form-check](https://github.com/PerryLink/dsh-nsfc-form-check)** |  |
| **[dsh-nurse-record-check](https://github.com/PerryLink/dsh-nurse-record-check)** |  |
| **[dsh-observe](https://github.com/PerryLink/dsh-observe)** |  |
| **[dsh-origin-rvc-check](https://github.com/PerryLink/dsh-origin-rvc-check)** |  |
| **[dsh-ota-review-check](https://github.com/PerryLink/dsh-ota-review-check)** |  |
| **[dsh-output-styles](https://github.com/PerryLink/dsh-output-styles)** |  |
| **[dsh-paper-doc-adapter](https://github.com/PerryLink/dsh-paper-doc-adapter)** |  |
| **[dsh-param-repair](https://github.com/PerryLink/dsh-param-repair)** |  |
| **[dsh-permission-rules](https://github.com/PerryLink/dsh-permission-rules)** |  |
| **[dsh-permit-report-check](https://github.com/PerryLink/dsh-permit-report-check)** |  |
| **[dsh-phocinae](https://github.com/PerryLink/dsh-phocinae)** |  |
| **[dsh-phone-inbox](https://github.com/PerryLink/dsh-phone-inbox)** |  |
| **[dsh-pipeline-check](https://github.com/PerryLink/dsh-pipeline-check)** |  |
| **[dsh-pleading-draft](https://github.com/PerryLink/dsh-pleading-draft)** |  |
| **[dsh-policy-brief-draft](https://github.com/PerryLink/dsh-policy-brief-draft)** |  |
| **[dsh-power-loss-split](https://github.com/PerryLink/dsh-power-loss-split)** |  |
| **[dsh-power-ticket-check](https://github.com/PerryLink/dsh-power-ticket-check)** |  |
| **[dsh-ppap-check](https://github.com/PerryLink/dsh-ppap-check)** |  |
| **[dsh-primer](https://github.com/PerryLink/dsh-primer)** |  |
| **[dsh-protest-deadline](https://github.com/PerryLink/dsh-protest-deadline)** |  |
| **[dsh-railway-window](https://github.com/PerryLink/dsh-railway-window)** |  |
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver el README del repositorio |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver el README del repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver el README del repositorio |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
