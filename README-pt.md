<div align="center">

<img src="https://raw.githubusercontent.com/PerryLink/dsh-lit-watch/main/docs/assets/dsh-lit-watch-tool-card-2026-12-13.png" width="100%" alt="Cartão real do resultado de dsh-lit-watch: a chamada lit_watch_report expandida na interface web do DeepSeek Harness, com os argumentos de entrada e a saída real">

<sub>Captura real (2026-12-13, DSH <code>dsh-v0.3.0-rc.1</code>): a interface web renderiza o resultado de <code>lit_watch_report</code> — um resumo Markdown de uma execução real do Crossref: consulta <code>retrieval-augmented generation citation attribution</code>, 5 DOIs novos de 9115 correspondências, 5 já vistos. A execução consultou realmente api.crossref.org a partir de um diretório de estado temporário; a sessão é um fixture v4 validado pelo host e construído com a saída real, não um mockup.</sub>

# dsh-lit-watch

Versão atual `0.1.13`.

**O que há de novo nesta busca desde a última vez — e apenas isso.**

*Consultas bibliográficas do Crossref salvas com janelas de tempo, um armazenamento de DOI vistos para que execuções repetidas devolvam apenas itens realmente novos, e um resumo Markdown + SARIF.*

[English](README.md) · [简体中文](README-zh.md) · [Español](README-es.md) · [Português](README-pt.md) · [हिन्दी](README-hi.md)

[![License](https://img.shields.io/badge/license-Apache%202.0-blue.svg)](LICENSE)
[![Node](https://img.shields.io/badge/node-%5E22.19.0%20%7C%7C%20%3E%3D24.9.0-brightgreen.svg)]()

</div>

---

## O que ele faz

- **`lit_watch_add`** — salva um watch nomeado: uma string `query.bibliographic` do Crossref, filtros extras opcionais (`type:journal-article`), uma data `since` fixa e um número de linhas.
- **`lit_watch_run`** — consulta o Crossref, mantém apenas os DOI que não estão no armazenamento local de vistos, registra a URL exata, avança a janela de tempo e anexa a `runs.jsonl`. Uma falha de rede é informada por watch e **não avança** esse watch.
- **`lit_watch_report`** — resumo Markdown (uma tabela por watch) + notas SARIF 2.1.0 para itens novos.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/PerryLink/dsh-lit-watch/main/docs/assets/dsh-lit-watch-flow-v5-dark.svg">
  <img src="https://raw.githubusercontent.com/PerryLink/dsh-lit-watch/main/docs/assets/dsh-lit-watch-flow-v5-light.svg" width="100%" alt="dsh-lit-watch estrutura: uma consulta do Crossref salva mais uma janela since vira uma única URL api.crossref.org/works, os DOI novos são comparados com o armazenamento local de vistos, a execução é anexada a runs.jsonl com a URL exata, e um resumo Markdown e um SARIF são renderizados; uma execução com falha é informada por watch e não avança a janela">
</picture>

*Estrutura: consulta → diferença → registro; `runs[]` e o resumo + SARIF são as duas saídas, e o armazenamento de vistos é o que faz uma execução repetida devolver apenas itens realmente novos. Os rótulos de token dentro do diagrama são os nomes reais de ferramentas e campos, então a mesma imagem serve aos cinco idiomas.*

## Capacidade verificada do provedor

`GET /works?query.bibliographic=…&filter=from-pub-date:…&rows=…&select=…` foi verificado ao vivo em 2026-11-08 (HTTP 200, `total-results` e itens analisados). O plugin usa exatamente esta forma; a URL é guardada a cada execução para que um resumo possa ser reproduzido.

## O que ele não faz

- **Sem julgamento de relevância.** Um watch é uma `janela de datas × consulta`; novo ≠ importante, e a cobertura/atraso do Crossref se aplicam.
- **Sem texto completo, sem resumos, sem contagens de citações.** Apenas os campos pedidos em `select`.
- **Sem alertas por e-mail/webhook.** As execuções são conduzidas por quem chama (agendador do host ou usuário).
- **Sem fontes além do Crossref.** Watches de PubMed/arXiv/CNKI estão fora do escopo.
- **Sem evidência REP.** O estado é JSON local (`watches.json`, `seen.json`, `runs.jsonl`), não um registro REP; isso é dito em vez de subentendido.

## Janelas de tempo

- Primeira execução de um watch: sem `from-pub-date`, a menos que o watch tenha `since`.
- Execuções seguintes: `since = data da última execução bem-sucedida − 1 dia` (sobreposição), para que uma publicação indexada tarde não seja perdida; o armazenamento de vistos remove os duplicados da sobreposição.
- Uma execução com falha deixa `lastRunAt` intacto, então a próxima cobre o intervalo de novo em vez de pulá-lo.

## Ferramentas

### `lit_watch_add`

`{ name, query, filter?, since?, rows?, replace? }` → `{ ok, watch }`.

### `lit_watch_run`

`{ name?, fresh? }` → `{ ok, runs, totalNew, warnings }`.

### `lit_watch_report`

`{ runs? }` (padrão: as últimas 50 do histórico) → `{ ok, markdown, sarif }`.

### Códigos de erro

Falhas de ferramenta: `INVALID_INPUT` · `WATCH_UNKNOWN` · `WATCH_EXISTS` · `LIMIT` · `STORE_ERROR`.

Erros de execução por watch (dentro de `runs[].error`): `blocked_host` · `invalid_url` · `too_many_redirects` · `timeout` · `http_error` · `invalid_response` · `network_error`.

## Compatibilidade e instalação

| | |
|---|---|
| DeepSeek Harness | `dsh-v0.3.0-rc.1` (verificado em 2026-12-12); `engines.dsh`: `>=0.2.1-0 <0.4.0-0 \|\| >=0.2.2-0 <0.4.0-0 \|\| >=0.2.3-0 <0.4.0-0`; as faixas de peers DSH estão em `package.json`. |
| Node | `^22.19.0 \|\| >=24.9.0` (testado `24.22.1`), somente ESM |
| Peers | `@perrylink/dsh-research-core ^0.1.0`, `@deepseek-ai/cordis ^4.0.5-alpha.1 || ~4.2.0-alpha.3`, `@deepseek-ai/dsh-tools`, `@deepseek-ai/schemastery ^3.18.5-alpha.1 || ~3.20.0-alpha.3` |
| Dependências em tempo de execução | **zero** |

```sh
dsh plugin --profile <name> add @perrylink/dsh-research-core dsh-lit-watch
dsh --profile <name> --dump-config | grep dsh-lit-watch
```

> **Nota sobre os peers da família:** `@perrylink/dsh-research-core` é declarado como peer para um contrato de instalação único e uniforme em toda a família de pesquisa, embora este pacote não o importe em tempo de execução.

## Configuração

| Chave | Valor padrão | Significado |
|---|---|---|
| `enabled` | `true` | `false` não monta nada |
| `root` | `.lit-watch` | watches, armazenamento de vistos, histórico de execuções, cache |
| `userAgent` / `mailto` | `dsh-lit-watch/0.1.0 …` / — | grupo "polite" do Crossref |
| `timeoutMs` / `minIntervalMs` | `15000` / `150` | limites da requisição |
| `retries` / `maxRedirects` | `1` / `3` | novas tentativas/redirecionamentos limitados |
| `cacheTtlMs` | `21600000` | cache de respostas de 6 h (`fresh` a ignora) |
| `maxResults` / `maxWatches` | `100` / `50` | teto de linhas e teto de watches |

## Limites de segurança

- Somente HTTPS, lista de hosts exatos (`api.crossref.org`), redirecionamentos manuais revalidados salto a salto.
- Sem credenciais nas URLs, sem portas personalizadas; nenhum dado de usuário além do texto da consulta é enviado.
- Status não 2xx e corpos não JSON fazem o watch falhar em vez de serem tratados como resultado vazio; o cache de respostas é indexado pelo SHA-256 da URL exata.
- Os arquivos de estado são JSON local; as gravações ocorrem somente sob `root`.

## Avaliação

![dsh-lit-watch: uma mockup ilustrativo (saída real renderizada) dos portões do repositório — a compilação TypeScript, a suíte de 5 arquivos e a checagem da superfície do pacote, tudo offline](https://raw.githubusercontent.com/PerryLink/dsh-lit-watch/main/docs/assets/dsh-lit-watch-demo.gif)

*Animado: stdout real de `pnpm run build` → `pnpm test` → `pnpm run verify:package` do próprio repositório (fixtures offline, sem rede; reexecutado em 2026-11-21). A suíte passa 31 testes em 5 arquivos.*

**31 testes**: construção de URL (consulta, filtro combinado, mailto), validação de datas e nomes incluindo datas de calendário impossíveis, análise de itens (DOI/título obrigatórios, ano/periódico/autores) e rejeição de respostas malformadas, diff insensível a maiúsculas e minúsculas, deduplicação em tempo de execução ao longo de três execuções (2 → 0 → 1 novos) com avanço de janela, acertos de cache por URL exata, `fresh` que ignora o cache e recusa de cachear um corpo malformado, isolamento local de falhas de rede sem avanço de janela, substituição/desconhecido/limites de watch, recusa de armazenamento corrompido, resumo + histórico, limites HTTP (lista de permitidos, revalidação de redirecionamentos salto a salto, teto de redirecionamentos, rejeição de não 2xx, nova tentativa 429, timeout, limitação de taxa), esquemas de ferramentas, add→run→report de ponta a ponta, ramos de falha, contrato do plugin, contrato do pacote.

Nenhum benchmark é alegado: o valor é a correção da diferença contra um armazenamento de vistos fixo, que os testes fixam; não há corpus de relevância rotulado.

O hero do README é agora uma **captura real do cartão de resultado da ferramenta**, <code>docs/assets/dsh-lit-watch-tool-card-2026-12-13.png</code>: a sessão fixture é construída a partir da saída real da ferramenta com <code>make-session.mjs</code>, validada pelo leitor v4 do host, renderizada pela interface web do DSH <code>dsh-v0.3.0-rc.1</code> num <code>DSH_HOME</code> isolado e capturada com Playwright a 1440×900 (2026-12-13; pipeline de captura: <a href="https://github.com/PerryLink/deepseek-community-hub/blob/main/00-live/fleet-2026-12-13/assets/toolview-capture/README.md"><code>00-live/fleet-2026-12-13/assets/toolview-capture/README.md</code></a>). A base da entrada construída fica registada em <code>capture.json</code> em <code>input_constructed</code>/<code>input_construction</code>; os banners hero antigos gerados, o diagrama de fluxo e as imagens de demonstração permanecem em <code>docs/assets/</code> para ligações externas.

## Limitações conhecidas (v0.1)

- O ranking de `query.bibliographic` é do Crossref; um watch pode perder itens relevantes que fiquem abaixo de `rows`.
- Sem filtros de ORCID/afiliação além do repasse direto do `filter` do Crossref.
- Sem deduplicação por título (registros sem DOI são ignorados por design).
- O armazenamento de vistos cresce com cada DOI novo; na v0.1 não há poda automática.

## Licença

Apache-2.0. Sem código de terceiros em tempo de execução.

## Família e agradecimentos

<details>
<summary>Expandir todos os plugins</summary>

| Plugin | Estado |
|---|---|
| **[dsh-aqua-input-check](https://github.com/PerryLink/dsh-aqua-input-check)** |  |
| **[dsh-archive-check](https://github.com/PerryLink/dsh-archive-check)** |  |
| **[dsh-auto-review](https://github.com/PerryLink/dsh-auto-review)** |  |
| **[dsh-autotier](https://github.com/PerryLink/dsh-autotier)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-background-agents](https://github.com/PerryLink/dsh-background-agents)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-bid-ca-precheck](https://github.com/PerryLink/dsh-bid-ca-precheck)** |  |
| **[dsh-bid-qual-check](https://github.com/PerryLink/dsh-bid-qual-check)** |  |
| **[dsh-budget](https://github.com/PerryLink/dsh-budget)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-cert-mcp](https://github.com/PerryLink/dsh-cert-mcp)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-check-pack](https://github.com/PerryLink/dsh-check-pack)** |  |
| **[dsh-checkpoint-rewind](https://github.com/PerryLink/dsh-checkpoint-rewind)** |  |
| **[dsh-claude-move](https://github.com/PerryLink/dsh-claude-move)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-click](https://github.com/PerryLink/dsh-click)** |  |
| **[dsh-clinic](https://github.com/PerryLink/dsh-clinic)** |  |
| **[dsh-codemod](https://github.com/PerryLink/dsh-codemod)** |  |
| **[dsh-community-bench](https://github.com/PerryLink/dsh-community-bench)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-composer-history](https://github.com/PerryLink/dsh-composer-history)** |  |
| **[dsh-contract-stance](https://github.com/PerryLink/dsh-contract-stance)** |  |
| **[dsh-customs-doc-check](https://github.com/PerryLink/dsh-customs-doc-check)** |  |
| **[dsh-data-quality](https://github.com/PerryLink/dsh-data-quality)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-defend](https://github.com/PerryLink/dsh-defend)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-demurrage-ledger](https://github.com/PerryLink/dsh-demurrage-ledger)** |  |
| **[dsh-dida](https://github.com/PerryLink/dsh-dida)** |  |
| **[dsh-doublecheck](https://github.com/PerryLink/dsh-doublecheck)** |  |
| **[dsh-draw](https://github.com/PerryLink/dsh-draw)** | 🧊 CONGELADO — ver o README do repositório |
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
| **[dsh-memento](https://github.com/PerryLink/dsh-memento)** | 🧊 CONGELADO — ver o README do repo |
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
| **[dsh-reach](https://github.com/PerryLink/dsh-reach)** | 🧊 CONGELADO — ver o README do repositório |
| **[dsh-repair-order-qc](https://github.com/PerryLink/dsh-repair-order-qc)** |  |
| **[dsh-research-report](https://github.com/PerryLink/dsh-research-report)** |  |
| **[dsh-review-reply-check](https://github.com/PerryLink/dsh-review-reply-check)** |  |
| **[dsh-rulefile-check](https://github.com/PerryLink/dsh-rulefile-check)** |  |
| **[dsh-safety-brief-check](https://github.com/PerryLink/dsh-safety-brief-check)** |  |
| **[dsh-scaffold](https://github.com/PerryLink/dsh-scaffold)** |  |
| **[dsh-score](https://github.com/PerryLink/dsh-score)** | 🧊 CONGELADO — ver o README do repo |
| **[dsh-security-pack](https://github.com/PerryLink/dsh-security-pack)** |  |
| **[dsh-session-pin](https://github.com/PerryLink/dsh-session-pin)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-session-sync](https://github.com/PerryLink/dsh-session-sync)** |  |
| **[dsh-site-log-check](https://github.com/PerryLink/dsh-site-log-check)** |  |
| **[dsh-soe-decision-check](https://github.com/PerryLink/dsh-soe-decision-check)** |  |
| **[dsh-soilwater-check](https://github.com/PerryLink/dsh-soilwater-check)** |  |
| **[dsh-sop-sync-check](https://github.com/PerryLink/dsh-sop-sync-check)** |  |
| **[dsh-spc-gbt-adapter](https://github.com/PerryLink/dsh-spc-gbt-adapter)** |  |
| **[dsh-talk](https://github.com/PerryLink/dsh-talk)** |  |
| **[dsh-team-rooms](https://github.com/PerryLink/dsh-team-rooms)** | 🚫 RETIRADO — ver o README do repositório |
| **[dsh-tender-extract](https://github.com/PerryLink/dsh-tender-extract)** |  |
| **[dsh-tender-matrix](https://github.com/PerryLink/dsh-tender-matrix)** |  |
| **[dsh-test-drive](https://github.com/PerryLink/dsh-test-drive)** |  |
| **[dsh-warranty-calc](https://github.com/PerryLink/dsh-warranty-calc)** |  |

</details>
