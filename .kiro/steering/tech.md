# 技術とコマンド

## ドキュメント

- 日本語のMarkdown。ビルドは不要
- 図はMermaid。GitHubでそのまま表示できる

```bash
# リポジトリの一番上で実行する
node tools/quality-check/check-docs.mjs
```

自動で動くCIはありません。変更した人が手元で実行します。

## サンプルアプリ

場所は `docs/08-examples/simple-webapp/` です。

- React、TypeScript、Vite、CSS Modules
- テストはVitestとTesting Library、ブラウザの操作はPlaywright
- 保存先はブラウザのlocalStorage

版は `package.json` を正とし、文書に書き写しません。

```bash
cd docs/08-examples/simple-webapp
npm ci
npm run type-check
npm run lint
npm test -- --run
npm run build
```

画面の流れを変えたときは `npm run test:e2e` も実行します。

## 規約

- コミットメッセージは `docs:`、`feat:`、`fix:`、`tools:` で始める
- ファイル名はkebab-case
- リンクは相対パス。`/` で始まるパスは使わない
- コードブロックには言語を書く。実行結果やプロンプトは省いてよい
- 変わりやすい情報（モデル名、料金、機能の初期値）は、公式ページへのリンクと確認日を書く
