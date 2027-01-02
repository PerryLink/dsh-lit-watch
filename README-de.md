# dsh-lit-watch

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Inkrementelle Crossref-Literaturüberwachung für DeepSeek Harness: speichere benannte Abfragen mit gleitenden Zeitfenstern, vergleiche gegen einen lokalen Seen-DOI-Speicher und exportiere Markdown-/SARIF-2.1.0-Digests.**

![dsh-lit-watch Tool-Ergebniskarte in der DeepSeek Harness Web UI](docs/assets/dsh-lit-watch-tool-card-2026-12-13.png)

### Zuerst ausprobieren

> Lege mit `lit_watch_add` einen benannten Crossref-Watch an, führe mit `lit_watch_run` den inkrementellen Abgleich aus und erstelle mit `lit_watch_report` einen Markdown-/SARIF-Digest.

## Überblick

`dsh-lit-watch` verfolgt, was in einer gespeicherten bibliografischen Crossref-Suche seit dem letzten Lauf neu erschienen ist, und liefert nur diese neuen Treffer zurück. Es speichert benannte Watches, einen lokalen Seen-DOI-Speicher und exakte URL-Laufhistorien unter `.lit-watch` und erzeugt kompakte Markdown-Digests sowie SARIF-2.1.0-Hinweise.

## Schnellstart

In deinem DeepSeek-Harness-Profil installieren:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-lit-watch
```

Speichere einen Watch mit `lit_watch_add`, führe einen oder alle Watches via `lit_watch_run` aus und erstelle den neuesten Digest mit `lit_watch_report`.

## Kernfunktionen

- **Benannte Crossref-Watches (`lit_watch_add`)**: Speichert einen Crossref-`query.bibliographic`-String, optionalen Filter (z. B. `type:journal-article`), Startdatum `since` und Zeilenlimit.
- **Inkrementeller Abgleich mit gleitendem Fenster (`lit_watch_run`)**: Fragt `api.crossref.org/works` ab, filtert bereits in `seen.json` verzeichnete DOIs aus, überlappt Folgefenster um 1 Tag (`letztes Erfolgsdatum − 1 Tag`) für verspätet indexierte Arbeiten, protokolliert die exakte URL in `runs.jsonl` und isoliert Netzwerkfehler je Watch ohne Fortschreiben fehlgeschlagener Watches.
- **Markdown- & SARIF-2.1.0-Digests (`lit_watch_report`)**: Formatiert neue Treffer je Watch in Markdown-Tabellen (DOI, Titel, Jahr, Journal) samt SARIF-2.1.0-Hinweisen.

## Funktionsweise

![dsh-lit-watch Inkrementeller Abgleich und Digest-Ablauf](docs/assets/dsh-lit-watch-flow-v5-light.svg)

1. `lit_watch_add` speichert Watch-Definitionen in `<root>/watches.json`.
2. `lit_watch_run` baut die exakte Crossref-URL, prüft den 6-Stunden-SHA-256-Antwortcache (außer bei `fresh: true`), vergleicht DOIs gegen `<root>/seen.json` und ergänzt `<root>/runs.jsonl`.
3. `lit_watch_report` wandelt die letzten Läufe (standardmäßig 50) in einen Markdown-Digest und einen SARIF-2.1.0-Bericht um.

## Befehle, Tools & UI

| Tool | Zweck |
| --- | --- |
| `lit_watch_add` | Speichert oder ersetzt einen benannten Crossref-Watch inkl. optionalem Filter und `since`-Datum |
| `lit_watch_run` | Führt gespeicherte Watches aus, gleicht gegen `seen.json` ab, aktualisiert Fenster und loggt URLs |
| `lit_watch_report` | Erzeugt einen Markdown-Digest und SARIF-2.1.0-Hinweise aus den letzten Läufen |

## Konfiguration

Cache-TTL, Polite-Pool-`mailto`, Ratenlimits, Weiterleitungsgrenzen, Watch-Limits und Fehlercodes sind in [docs/configuration.md](docs/configuration.md) dokumentiert.

## Sicherheitsgrenzen, Berechtigungen & bekannte Einschränkungen

- **Reine HTTPS-Host-Allowlist**: Verbindet sich ausschließlich mit `api.crossref.org`, prüft jeden manuellen Redirect-Hop erneut, verbietet Zugangsdaten in URLs sowie benutzerdefinierte Ports und sendet nur den Suchstring.
- **Lokaler JSON-Zustand (keine REP-Datensätze)**: Der Zustand liegt lokal in `watches.json`, `seen.json` und `runs.jsonl` unter `root`; `dsh-research-core` ist lediglich als familienweiter Peer-Vertrag deklariert.
- **Nur Crossref & aufrufgesteuert**: Verfolgt ausschließlich Crossref-Metadaten (keine Volltexte, Abstracts, Zitationszahlen oder Push-Webhooks); ein neuer DOI ist kein Relevanz- oder Qualitätsurteil.

## Kompatibilität

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (kompatibel mit `0.4.1-alpha.1` PTC-Standardmodus) · Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · Lizenz: Apache-2.0

## Erweiterungen & fortgeschrittene Nutzung

- **Geplante Digests**: Kombiniere `lit_watch_run` und `lit_watch_report` mit wiederkehrenden Zeitplänen deines Hosts für tägliche oder wöchentliche Übersichten.

## FAQ

**Was passiert bei einem Crossref-Timeout während `lit_watch_run`?**
Der Fehler wird je Watch in `runs[].error` gemeldet und `lastRunAt` bleibt unverändert, sodass der nächste Lauf das verpasste Intervall automatisch abdeckt.

**Warum zieht jeder Folgelauf 1 Tag von `lastRunAt` ab?**
Die 1-Tages-Überlappung verhindert, dass verspätet indexierte Publikationen übersehen werden, während `seen.json` doppelte Treffer herausfiltert.

## Ökosystem & Interoperabilität

`dsh-lit-watch` ergänzt `dsh-lit-harvest`, `dsh-cite-verify` und `dsh-retraction-watch` in der PerryLink-Forschungssuite. Die gesamte Plugin-Familie findest du in [docs/family.md](docs/family.md).

## Entwicklung & Lizenz

```bash
pnpm install
pnpm test
pnpm build
```

Lizenziert unter der [Apache-2.0-Lizenz](LICENSE). Community-Plugin, nicht mit DeepSeek verbunden.
