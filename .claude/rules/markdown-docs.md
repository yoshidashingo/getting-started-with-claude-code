---
paths:
  - "**/*.md"
---

# ドキュメント規約

- 1ファイル1トピック。簡潔で焦点を絞った内容にする
- ドキュメント間は相対リンクを使う（GitHubの絶対URLは避ける）
- 見出しの階層を飛ばさない（`##` の次は `###`）
- コードブロックの中にコードブロックを書くときは、外側を4つのバッククォートにする
- 変更後に `node tools/quality-check/check-docs.mjs` を実行する
- 文章の基準は `.kiro/steering/editorial-policy.md` を読む
