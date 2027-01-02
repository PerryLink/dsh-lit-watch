# dsh-lit-watch

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Veille bibliographique incrémentale sur Crossref pour DeepSeek Harness : enregistrez des requêtes nommées à fenêtres glissantes, comparez-les à un registre local de DOI vus et exportez des synthèses Markdown/SARIF 2.1.0.**

![Carte de résultat réelle dsh-lit-watch dans DeepSeek Harness Web UI](docs/assets/dsh-lit-watch-tool-card-2026-12-13.png)

### Essayez d'abord ceci

> Ajoute une veille Crossref nommée avec `lit_watch_add`, lance la comparaison incrémentale avec `lit_watch_run` et génère une synthèse Markdown/SARIF avec `lit_watch_report`.

## Présentation

`dsh-lit-watch` suit les nouvelles publications parues dans une recherche bibliographique Crossref enregistrée depuis votre dernière exécution et ne renvoie que les nouveautés. Il conserve les veilles nommées, le registre local des DOI déjà vus et l'historique exact des URL sous `.lit-watch`, puis génère des synthèses Markdown et des notes SARIF 2.1.0.

## Démarrage rapide

Installez dans votre profil DeepSeek Harness :

```bash
dsh plugin --profile <name> add dsh-research-core dsh-lit-watch
```

Enregistrez une veille avec `lit_watch_add`, exécutez une ou toutes les veilles via `lit_watch_run` et produisez la dernière synthèse avec `lit_watch_report`.

## Fonctionnalités principales

- **Veilles Crossref nommées (`lit_watch_add`)** : stocke une chaîne Crossref `query.bibliographic`, un filtre optionnel (tel que `type:journal-article`), une date initiale `since` et un plafond de lignes.
- **Diff incrémental à fenêtre glissante (`lit_watch_run`)** : interroge `api.crossref.org/works`, exclut les DOI déjà présents dans `seen.json`, chevauche les fenêtres suivantes d'un jour (`date du dernier succès − 1 jour`) pour capter l'indexation tardive, consigne l'URL exacte dans `runs.jsonl` et isole les erreurs réseau sans avancer les veilles en échec.
- **Synthèses Markdown et SARIF 2.1.0 (`lit_watch_report`)** : met en forme les nouveautés par veille en tableaux Markdown (DOI, titre, année, revue) accompagnés de notes SARIF 2.1.0.

## Fonctionnement

![Flux de diff incrémental et synthèse dsh-lit-watch](docs/assets/dsh-lit-watch-flow-v5-light.svg)

1. `lit_watch_add` enregistre les définitions de veille dans `<root>/watches.json`.
2. `lit_watch_run` construit l'URL Crossref exacte, vérifie le cache SHA-256 de 6 heures (sauf `fresh: true`), compare les DOI reçus à `<root>/seen.json` et journalise l'exécution dans `<root>/runs.jsonl`.
3. `lit_watch_report` transforme les dernières exécutions (50 dernières par défaut) en synthèse Markdown et rapport SARIF 2.1.0.

## Commandes, outils et interface

| Outil | Rôle |
| --- | --- |
| `lit_watch_add` | Enregistre ou remplace une veille bibliographique Crossref avec filtre optionnel et date `since` |
| `lit_watch_run` | Exécute les veilles enregistrées, compare à `seen.json`, met à jour les fenêtres et consigne les URL |
| `lit_watch_report` | Génère une synthèse Markdown et des notes SARIF 2.1.0 à partir des exécutions récentes |

## Configuration

Durée de cache TTL, `mailto` du polite pool, limites de débit, bornes de redirection, limites de veilles et codes d'erreur sont documentés dans [docs/configuration.md](docs/configuration.md).

## Limites de sécurité, permissions et limitations connues

- **Liste blanche stricte HTTPS uniquement** : se connecte exclusivement à `api.crossref.org`, revalide chaque redirection manuelle, interdit les identifiants dans les URL et les ports personnalisés, et n'envoie que la chaîne de requête.
- **État JSON local (pas d'enregistrements REP)** : l'état est stocké localement dans `watches.json`, `seen.json` et `runs.jsonl` sous `root` ; `dsh-research-core` est déclaré uniquement comme contrat peer de famille.
- **Crossref uniquement et déclenché à la demande** : suit uniquement les métadonnées bibliographiques Crossref (sans texte intégral, résumés, citations ni webhooks) ; un nouveau DOI ne vaut ni pertinence ni qualité.

## Compatibilité

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatible mode PTC par défaut `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · OS : Windows / macOS / Linux · Licence : Apache-2.0

## Extensions et utilisation avancée

- **Synthèses planifiées** : associez `lit_watch_run` et `lit_watch_report` à la planification récurrente de votre hôte pour recevoir des bulletins hebdomadaires ou quotidiens.

## FAQ

**Que se passe-t-il si Crossref expire pendant `lit_watch_run` ?**
L'erreur est signalée par veille dans `runs[].error` et son `lastRunAt` reste inchangé afin que l'exécution suivante couvre automatiquement l'intervalle manqué.

**Pourquoi chaque exécution suivante soustrait-elle 1 jour à `lastRunAt` ?**
Le chevauchement d'un jour évite de manquer les publications indexées tardivement, tandis que `seen.json` supprime les doublons.

## Écosystème et interopérabilité

`dsh-lit-watch` complète `dsh-lit-harvest`, `dsh-cite-verify` et `dsh-retraction-watch` dans la suite de recherche PerryLink. Consultez toute la famille de plugins dans [docs/family.md](docs/family.md).

## Développement et licence

```bash
pnpm install
pnpm test
pnpm build
```

Distribué sous licence [Apache-2.0](LICENSE). Plugin communautaire non affilié à DeepSeek.
