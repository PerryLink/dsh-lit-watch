# dsh-lit-watch

[简体中文](README.md) · [繁體中文](README-zh-TW.md) · [English](README-en.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

**DeepSeek Harness 向けの Crossref 文献差分モニタリング：スライディング時間窓付きの名前付きクエリを保存し、ローカル既読 DOI ストアと差分照合して Markdown／SARIF 2.1.0 ダイジェストを出力します。**

![dsh-lit-watch ツール結果カード](docs/assets/dsh-lit-watch-tool-card-2026-12-13.png)

### まず試してみる

> `lit_watch_add` で名前付き Crossref ウォッチを登録し、`lit_watch_run` で差分取得を実行し、`lit_watch_report` で Markdown／SARIF ダイジェストを生成して。

## 概要

`dsh-lit-watch` は、保存済み Crossref 書誌検索の前回実行以降に新規公開された文献だけを追跡・返却します。名前付きウォッチ、ローカル既読 DOI ストア、厳密な URL 実行履歴を `.lit-watch` に永続化し、簡潔な Markdown ダイジェストと SARIF 2.1.0 ノートを出力します。

## クイックスタート

DeepSeek Harness プロファイルにインストールします。

```bash
dsh plugin --profile <name> add dsh-research-core dsh-lit-watch
```

`lit_watch_add` でウォッチを保存し、`lit_watch_run` で 1 件または全件を実行、`lit_watch_report` で最新の差分ダイジェストを生成します。

## 主な機能

- **名前付き Crossref ウォッチ（`lit_watch_add`）**：Crossref の `query.bibliographic`、任意フィルタ（例：`type:journal-article`）、開始日 `since`、件数上限を保存します。
- **スライディング窓による差分抽出（`lit_watch_run`）**：`api.crossref.org/works` を照会し、`seen.json` 登録済み DOI を除外します。遅延インデックス漏れを防ぐため次回は 1 日重複（`前回成功日 − 1 日`）で照会し、正確なクエリ URL を `runs.jsonl` に記録、失敗したウォッチの時刻は進めずにエラーを分離します。
- **Markdown・SARIF 2.1.0 ダイジェスト（`lit_watch_report`）**：ウォッチ別の新規論文を Markdown 表（DOI、タイトル、年、掲載誌）と SARIF 2.1.0 ノートで整形します。

## 動作の仕組み

![dsh-lit-watch 差分抽出とダイジェストフロー](docs/assets/dsh-lit-watch-flow-v5-light.svg)

1. `lit_watch_add` がウォッチ定義を `<root>/watches.json` に保存します。
2. `lit_watch_run` が正確な Crossref URL を構築し、6 時間 SHA-256 キャッシュ（`fresh: true` 指定時を除く）を確認後、`<root>/seen.json` と差分比較して `<root>/runs.jsonl` に追記します。
3. `lit_watch_report` が直近の実行履歴（既定 50 件）を Markdown ダイジェストと SARIF 2.1.0 レポートへ変換します。

## コマンド・ツール・UI

| ツール | 用途 |
| --- | --- |
| `lit_watch_add` | 任意フィルタと `since` 日付付きの名前付き Crossref ウォッチを保存・更新 |
| `lit_watch_run` | 保存済みウォッチを実行し `seen.json` と差分照合、窓更新と URL 記録を実施 |
| `lit_watch_report` | 直近のウォッチ実行履歴から Markdown ダイジェストと SARIF 2.1.0 を生成 |

## 設定

キャッシュ TTL、ポライトプール `mailto`、レート制限、リダイレクト上限、ウォッチ上限、エラーコードは [docs/configuration.md](docs/configuration.md) を参照してください。

## セキュリティ境界・権限・既知の制限

- **HTTPS 専用・厳格ホスト許可リスト**：`api.crossref.org` のみに接続し、手動リダイレクトをホップごとに再検証、URL 内の認証情報やカスタムポートを禁止し、クエリ文字列のみを送信します。
- **ローカル JSON 状態（REP 記録ではない）**：状態は `root` 配下の `watches.json`、`seen.json`、`runs.jsonl` に保存されます。`dsh-research-core` はファミリー共通 peer 契約として宣言されています。
- **Crossref 専用・呼び出し駆動**：Crossref 書誌メタデータのみを対象とし（全文・抄録・被引用数・Webhook なし）、新着 DOI は関連性や品質の判定ではありません。

## 互換性

DeepSeek Harness `>=0.4.0-rc.1 <0.5.0-0`（`0.4.1-alpha.1` PTC 既定モード互換）· Node.js `^24.22.3 || >=26.13.1` · OS: Windows / macOS / Linux · ライセンス: Apache-2.0

## 拡張と高度な使い方

- **定期ダイジェスト**：ホストのスケジュール実行と `lit_watch_run`／`lit_watch_report` を組み合わせることで、週次・日次の新着論文ダイジェストを自動化できます。

## よくある質問

**`lit_watch_run` 中に Crossref がタイムアウトした場合はどうなりますか？**
ウォッチ単位で `runs[].error` に記録され、そのウォッチの `lastRunAt` は更新されないため、次回実行時に未取得区間が自動的にカバーされます。

**次回実行時に `lastRunAt` から 1 日差し引くのはなぜですか？**
1 日の重複ウィンドウによりインデックス遅延の論文を取りこぼさず、重複分は `seen.json` で確実に除外できます。

## エコシステムと相互運用性

`dsh-lit-watch` は `dsh-lit-harvest`、`dsh-cite-verify`、`dsh-retraction-watch` を補完します。全プラグイン一覧は [docs/family.md](docs/family.md) をご覧ください。

## 開発とライセンス

```bash
pnpm install
pnpm test
pnpm build
```

[Apache-2.0 License](LICENSE) の下で公開されています。コミュニティプラグインであり、DeepSeek とは公式な関係はありません。
