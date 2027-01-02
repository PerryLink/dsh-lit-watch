# dsh-lit-watch

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**Monitoramento incremental de literatura no Crossref para DeepSeek Harness: salve consultas nomeadas com janelas deslizantes, compare contra um repositório local de DOIs vistos e exporte resumos Markdown/SARIF 2.1.0.**

![Cartão de resultado real do dsh-lit-watch na DeepSeek Harness Web UI](docs/assets/dsh-lit-watch-tool-card-2026-12-13.png)

### Experimente isto primeiro

> Adicione um monitoramento nomeado no Crossref com `lit_watch_add`, execute o diff incremental com `lit_watch_run` e gere um resumo Markdown/SARIF com `lit_watch_report`.

## Visão geral

`dsh-lit-watch` acompanha o que foi publicado recentemente em uma busca bibliográfica salva no Crossref desde sua última execução e retorna apenas os novos itens. Ele persiste monitoramentos nomeados, um repositório local de DOIs vistos e histórico exato de URLs em `.lit-watch`, produzindo resumos concisos em Markdown e notas SARIF 2.1.0.

## Início rápido

Instale no seu perfil DeepSeek Harness:

```bash
dsh plugin --profile <name> add dsh-research-core dsh-lit-watch
```

Salve um monitoramento com `lit_watch_add`, execute um ou todos via `lit_watch_run` e renderize o resumo incremental mais recente com `lit_watch_report`.

## Recursos principais

- **Monitoramentos nomeados do Crossref (`lit_watch_add`)**: salva uma string `query.bibliographic` do Crossref, filtro opcional (como `type:journal-article`), data inicial `since` e limite de linhas.
- **Diff incremental com janela deslizante (`lit_watch_run`)**: consulta `api.crossref.org/works`, filtra DOIs já presentes em `seen.json`, sobrepõe janelas subsequentes em 1 dia (`última data bem-sucedida − 1 dia`) para capturar publicações indexadas com atraso, registra a URL exata em `runs.jsonl` e isola erros de rede por monitoramento sem avançar os que falharam.
- **Resumos Markdown e SARIF 2.1.0 (`lit_watch_report`)**: formata novos itens por monitoramento em tabelas Markdown (DOI, título, ano, veículo) junto com notas SARIF 2.1.0.

## Como funciona

![Fluxo de diff incremental e resumo do dsh-lit-watch](docs/assets/dsh-lit-watch-flow-v5-light.svg)

1. `lit_watch_add` salva definições de monitoramento em `<root>/watches.json`.
2. `lit_watch_run` monta a URL exata do Crossref, verifica o cache SHA-256 de 6 horas (salvo `fresh: true`), compara DOIs retornados com `<root>/seen.json` e acrescenta metadados a `<root>/runs.jsonl`.
3. `lit_watch_report` transforma as execuções mais recentes (padrão últimas 50) em um resumo Markdown e relatório SARIF 2.1.0.

## Comandos, ferramentas e interface

| Ferramenta | Finalidade |
| --- | --- |
| `lit_watch_add` | Salva ou substitui um monitoramento bibliográfico Crossref com filtro opcional e data `since` |
| `lit_watch_run` | Executa monitoramentos salvos, compara com `seen.json`, atualiza janelas e registra URLs exatas |
| `lit_watch_report` | Renderiza resumo Markdown e notas SARIF 2.1.0 das execuções recentes |

## Configuração

TTL de cache, `mailto` do polite pool, limites de taxa, limites de redirecionamento, limite de monitoramentos e códigos de erro estão documentados em [docs/configuration.md](docs/configuration.md).

## Limites de segurança, permissões e limitações conhecidas

- **Lista branca exata somente HTTPS**: conecta-se exclusivamente a `api.crossref.org`, revalida cada salto manual de redirecionamento, proíbe credenciais em URLs ou portas personalizadas e envia apenas a string de consulta.
- **Estado JSON local (não registros REP)**: o estado fica salvo localmente em `watches.json`, `seen.json` e `runs.jsonl` sob `root`; `dsh-research-core` é declarado apenas como contrato peer da família.
- **Somente Crossref e acionado por chamada**: acompanha apenas metadados bibliográficos do Crossref (sem texto completo, resumos, citações ou webhooks); um novo DOI não é veredicto de relevância ou qualidade.

## Compatibilidade

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0` (compatível com modo PTC padrão `0.4.1-alpha.1`) · Node.js `^24.22.3 || >=26.13.1` · SO: Windows / macOS / Linux · Licença: Apache-2.0

## Extensões e uso avançado

- **Resumos agendados**: combine `lit_watch_run` e `lit_watch_report` com o agendador recorrente do host para receber boletins diários ou semanais de artigos recém-indexados.

## Perguntas frequentes

**O que acontece se o Crossref expirar durante `lit_watch_run`?**
O erro é reportado por monitoramento em `runs[].error` e seu `lastRunAt` permanece intacto, para que a próxima execução cubra automaticamente o intervalo perdido.

**Por que cada execução subsequente subtrai 1 dia de `lastRunAt`?**
A sobreposição de 1 dia garante que publicações indexadas com atraso não sejam ignoradas, enquanto `seen.json` remove duplicatas.

## Ecossistema e interoperabilidade

`dsh-lit-watch` complementa `dsh-lit-harvest`, `dsh-cite-verify` e `dsh-retraction-watch` na suíte de pesquisa PerryLink. Veja toda a família de plugins em [docs/family.md](docs/family.md).

## Desenvolvimento e licença

```bash
pnpm install
pnpm test
pnpm build
```

Licenciado sob a [Licença Apache-2.0](LICENSE). Plugin comunitário, sem afiliação com a DeepSeek.
