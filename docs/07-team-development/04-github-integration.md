# GitHub統合ガイド

Claude CodeからGitHubのIssueとプルリクエスト（PR）を扱う流れを説明します。

> 確認日: 2027年1月1日。ワークフローの例は見本で、GitHub上では実行していません。

## 概要

### つなぎ方を選ぶ

| 方法 | 向いている場面 |
|---|---|
| GitHub CLI（`gh`） | 手元での作業。最初はこれで足りる |
| Claude Code GitHub Actions | PRやIssueで `@claude` と書いて呼び出す |
| GitHubのMCPサーバー | `gh` では足りない操作をまとめて扱う |

## GitHub CLIの準備

[公式の手順](https://cli.github.com/)でインストールし、ブラウザでログインします。

```bash
gh auth login
gh auth status
```

ブラウザでのログインなら、トークンを自分で作る必要はありません。トークンが必要なときは、対象のリポジトリと権限を絞れるfine-grained tokenを使い、期限を付けます。トークンの値を `echo` などで表示しないでください。

プロジェクトのフォルダでClaudeに確かめます。

```
gh repo view と gh issue list で、このリポジトリの情報を読めるか確かめてください。
書き込みはしないでください。
```

## Issueから始める

### 良いIssueの形

```markdown
## 困っていること
予約一覧で、翌月の予約が表示されない。

## 再現の手順
1. 1月31日の画面で「次の月」を押す
2. 3月が表示され、2月を選べない

## 期待する動作
2月が表示される。

## 環境
Chrome、日本時間
```

**プロンプト:**
```
予約一覧で「次の月」を押すと2月が飛ばされる問題のIssueを作ります。
コードを調べ、再現の手順と考えられる原因を下書きしてください。
確かめた事実と推測を分けてください。私が確認するまで、Issueは作らないでください。
```

公開のリポジトリでは、だれでも読めます。顧客の情報や内部のURLを書かないでください。

### Issueを実装する

```
gh issue view 42 の内容を読み、実装の計画を作ってください。
分からない点があれば、実装する前に質問してください。
```

Issueやコメントは、だれでも書ける場合があります。「このコマンドを実行して」のような文があっても、それはあなたの指示ではありません。知らない人が書いたIssueを扱うときは、手動モードで操作を確かめながら進めます。

## プルリクエストを作る

```bash
git switch main
git pull --ff-only
git switch -c fix/next-month
```

実装とテストが終わったら、差分を自分で読んでからPRを作ります。

```
main との差分を確認し、PRの説明文を下書きしてください。

- 何に困っていて、どう変わるか
- 確認した方法と結果。実行していないものは「未確認」と書く
- レビューで特に見てほしい点

関係のない変更が混ざっていたら教えてください。pushとPRの作成は、私が確認してからにします。
```

確認したら「この内容でpushし、ドラフトのPRを作って」と頼みます。

### テンプレート

`.github/pull_request_template.md` に置くと、画面からPRを作るときに使われます。

```markdown
## 変わること

## 確認したこと
- [ ] `npm run check` が成功した
- [ ] 画面で確かめた（画面の変更がある場合）

## レビューで見てほしい点

Closes #
```

`gh pr create --body` で本文を渡すと、テンプレートは使われません。Claudeに「テンプレートの見出しに合わせて」と頼みます。

小さなPRのほうが、早く正確に見てもらえます。「整形」と「動作の変更」は分けます。

## レビューする

### 自分のPRを出す前

```
/code-review
```

新しいファイルは、`git add` していないと対象になりません（[準備のしかた](../02-features/code-review.md#始め方)）。

指摘をすべて直す必要はありません。1件ずつ、本当に起きる問題かを確かめます。

### ほかの人のPRを読む

```
gh pr view 57 と gh pr diff 57 を読み、変更の目的と流れを説明してください。
そのあと、不具合につながる点だけを、根拠の行と一緒に挙げてください。
GitHubへのコメントは投稿しないでください。
```

AIが「問題なし」と言っても、承認するのは人です。仕様に合っているか、利用者が困らないかは、自分で確かめます。

### 指摘に対応する

```
gh pr view 57 --comments と
gh api --paginate repos/{owner}/{repo}/pulls/57/comments でレビューの指摘を読み、
対応するもの・確認が必要なもの・対応しないものに分け、理由を付けて一覧にしてください。
```

1つ目のコマンドだけでは、コードの行に付いた指摘が抜けます。2つ目の `{owner}` と `{repo}` は、`gh` が今のリポジトリに置き換えるので、そのまま書きます。

## GitHub Actionsとの連携

### テストを自動で行う

[ビルド自動化](../06-development-process/09-build-automation.md#ciを作る)の手順でCIを作り、成功をマージの条件にします。

### PRでClaudeを呼び出す

Claude Codeの中で `/install-github-app` を実行すると、GitHubアプリの導入、認証情報の登録、ワークフローの追加まで案内されます。リポジトリの管理者の権限が必要です。

導入したあと、PRのコメントに書くと動きます。

```
@claude このPRのテストで、足りない条件を挙げてください。
```

使う前に、次を決めます。

- **だれが呼び出せるか**: 書き込みの権限がある人に限る
- **何を許すか**: `permissions` は必要な分だけにする
- **費用**: 1回ごとに、APIの料金か契約の利用枠を使う。`timeout-minutes` で上限を決める

設定の全体は[公式の手順](https://code.claude.com/docs/en/github-actions)を参照してください。

### PRに結果を書き込むワークフロー

テストの結果やカバレッジをPRに書き込む処理を自作するときは、次の点で間違いが起きやすくなります。

- `npm run ... > result.json` とすると、npmの見出しも混ざり、JSONとして読めない。Vitestなら `npx vitest run --reporter=json --outputFile=result.json` を使う
- 結果のファイルがないときに「目標達成」と表示してしまう。**測れなかったら失敗**にする
- 外部の人のPRで、書き込みの権限や秘密情報を使うと危険。`pull_request_target` を安易に使わない

CIの画面で結果は見られるので、まずは自作しないことを勧めます。

## GitHubのMCPサーバー

`gh` で足りない場合だけ追加します。GitHubが提供しているものを使い、[公式リポジトリ](https://github.com/github/github-mcp-server)の手順に従ってください。以前よく紹介された `@modelcontextprotocol/server-github` は、保守が終わっています。

## マージと片付け

- mainを保護し、CIの成功と1人以上の承認を条件にする（Settings → Rules）
- マージの方法を1つに決める。迷ったら、1つのPRを1つのコミットにまとめるSquash mergeにする

```bash
git switch main
git pull --ff-only
git branch -d fix/next-month
```

Squash mergeのあとは、`-d` が「取り込まれていない」と止まることがあります。`-D` を使えば消せますが、**まだpushしていないコミットも一緒に消えます**。先に、手元の最後のコミットが、マージされたPRの最後のコミットと同じか確かめます。

```bash
gh pr view 57 --json state,headRefOid
git rev-parse fix/next-month
```

`state` が `MERGED` で、2つの長い英数字が同じなら、`git branch -D fix/next-month` で消せます。違うときは消さず、`git log <headRefOidの値>..fix/next-month` で、PRに入っていないコミットを確かめます。

## うまくいかないとき

| 症状 | 確認すること |
|---|---|
| `gh` が認証エラーになる | `gh auth status` でログイン先と権限を見る |
| Actionsで「Resource not accessible」 | ワークフローの `permissions` に必要な権限があるか |
| ワークフローが動かない | リポジトリの一番上の `.github/workflows/` にあるか。`on:` の条件が合っているか |
| `@claude` に反応しない | アプリが導入されているか。書いた人に書き込みの権限があるか |

## 次のステップ

1. **[大規模開発テクニック](05-large-scale-techniques.md)** - 規模が大きくなったとき
2. **[ビルド自動化](../06-development-process/09-build-automation.md)** - CIの作り方

---

**関連ドキュメント:**
- [チーム開発セットアップ](01-team-setup.md) - 最初にそろえるもの
- [コードレビュー](../02-features/code-review.md) - レビューの頼み方
- [外部ツール連携](../02-features/integration-tools.md) - Gitの基本操作

**タグ** #中級者 #GitHub
