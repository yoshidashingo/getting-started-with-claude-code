# 貢献ガイド

誤字の修正から新しい章の提案まで歓迎します。

## 小さな修正

誤字、リンク切れ、古いコマンドは、そのままプルリクエストを送ってください。章の追加や構成の変更は、先に[Issue](https://github.com/yoshidashingo/getting-started-with-claude-code/issues)で相談してください。

誤りを見つけただけでも助かります。[フィードバックの送り方](tools/feedback-system/README.md)を見てください。

## 手順

GitHubの画面でこのリポジトリをForkし、自分のコピーを取得します。`<ユーザー名>` は自分のものに置き換えます。

```bash
git clone https://github.com/<ユーザー名>/getting-started-with-claude-code.git
cd getting-started-with-claude-code
git switch -c docs/fix-setup-guide
```

変更したら、次を確かめます。Node.js 24が必要です。

```bash
node tools/quality-check/check-docs.mjs
```

サンプルアプリを変更したときは、次も実行します。

```bash
cd docs/08-examples/simple-webapp
npm ci
npm run type-check && npm run lint && npm test -- --run && npm run build
```

プルリクエストには、次を書いてください。

```markdown
## 変更したこと

## 理由
関連するIssueがあれば `Closes #番号`

## 確かめたこと
- 実行したコマンドと結果
- 確かめられなかったこと
```

自動のチェックはまだありません。確かめた結果を必ず書いてください。

## 書き方

[編集方針](.kiro/steering/editorial-policy.md)に沿って書きます。特に大切なのは次の点です。

- 敬体（です・ます）で、短く書く
- 手順は、書いたとおりに実行して確かめる
- 変わりやすい情報は、公式ページへのリンクと確認日を書く
- APIキー、個人情報、社内の情報を入れない
- ファイル名はkebab-case、リンクは相対パス

ファイルの置き場所と、目次の更新は[構成の説明](.kiro/steering/structure.md)にあります。

## AIを使って書くとき

Claude Codeなどを使って構いません。送る人が内容を読み、コードを実行し、公式の情報と照らしてください。AIが「確認済み」と書いていても、確認したことにはなりません。

## レビュー

- 1名以上の承認が必要です。重要な変更は2名が確認します
- 正しさ、安全、分かりやすさの順に見ます
- 指摘は人ではなく文章とコードに向け、理由と直し方を書きます
