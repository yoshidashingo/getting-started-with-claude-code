# ステアリング

このリポジトリ全体に共通する前提と方針を置いています。

| ファイル | 内容 |
|---|---|
| [product.md](product.md) | 教材の目的と読者 |
| [structure.md](structure.md) | フォルダの構成と、追加のしかた |
| [tech.md](tech.md) | 使う技術と、確認のコマンド |
| [editorial-policy.md](editorial-policy.md) | 文章とコード例の基準 |

`.kiro/` は、Claude Codeが自動で読む場所ではありません。ルートの[CLAUDE.md](../../CLAUDE.md)と[ドキュメント規約](../../.claude/rules/markdown-docs.md)から参照しています。

## 変更を見直す

保存するたびに自動でレビューする仕組みはありません。大きく変更したときに、Claude Codeで頼みます。

```
editorial-chief サブエージェントで docs/04-quick-tutorial.md を見直してください。
指摘を読んで、採用するものと理由を私に説明してください。まだ変更しないでください。
```

リンクとコードブロックは、スクリプトで調べます。

```bash
node tools/quality-check/check-docs.mjs
```

サブエージェントの指摘にも間違いがあります。採用するかは、公式の情報や実際の動作で確かめて決めます。

## 関連リソース

- [編集長サブエージェント](../../.claude/agents/editorial-chief/AGENT.md)
- [サブエージェントの説明](../../docs/13-ecosystem/08-subagents.md)
- [スペック駆動開発](../../docs/14-spec-driven/README.md)
