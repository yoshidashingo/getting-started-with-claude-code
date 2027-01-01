# 外部ツール連携

Claude Codeは、ターミナルで動くツールをそのまま使えます。Git、テスト、ビルドなど、手元で実行できるものは特別な設定なしで頼めます。

## 外部ツール連携とは

連携の方法は、おもに3つあります。

| 方法 | 例 | 向いている場面 |
|---|---|---|
| コマンドを実行する | `git`、`gh`、`npm test` | ターミナルで使えるツール |
| MCPで接続する | 課題管理、デザイン、データベース | コマンドがない外部サービス（[MCPの活用](../13-ecosystem/02-mcp-servers.md)） |
| GitHub Actionsで動かす | テスト、レビュー | 手元のPCを使わずに自動で動かす |

外部に影響する操作は、依頼文に境界を書いておくと安全です。

> テストを実行して失敗を直してください。コミット、push、外部サービスへの書き込みはしないでください。

## Git連携

### 1. コミットを作る

```
まだコミットしていない変更を確認し、関係のある変更ごとにまとめてください。
それぞれのコミットメッセージ案を見せてください。コミットは私が確認してからにします。
```

確認することは3つです。

- 関係のない変更や、`.env` などの秘密情報が含まれていないか
- メッセージが実際の差分と合っているか
- 実在しないIssue番号（`Closes #123` など）が付け加えられていないか

### 2. 作業用のブランチを使う

`main` から短い作業用ブランチを作り、プルリクエストで戻す方法（GitHub Flow）が、初心者には扱いやすい流れです。

```bash
git switch main
git pull --ff-only
git switch -c feature/notification

# 作業してコミットしたあと
git push -u origin feature/notification
```

プルリクエストがマージされたら、手元のブランチを片付けます。

```bash
git switch main
git pull --ff-only
git branch -d feature/notification
```

`git branch -d` は、まだ取り込まれていない変更があると止まります。エラーが出たときは、強制削除の `-D` に変える前に理由を確かめてください。

`git rebase` や `git push --force` は履歴を書き換えます。ほかの人と共有しているブランチでは使わず、必要になったら[ブランチ戦略](../07-team-development/04-github-integration.md)で確認してください。

### 3. プルリクエスト前の確認

```
package.json にある lint、型チェック、テスト、ビルドを順に実行し、
結果を表にまとめてください。失敗しても、テスト側を緩めて通さないでください。
```

毎回同じ確認をするなら、`package.json` にまとめます。コマンド名はプロジェクトに合わせてください。

```json
{
  "scripts": {
    "check": "npm run lint && npm run type-check && npm test -- --run && npm run build"
  }
}
```

`&&` でつなぐと、どれかが失敗した時点で止まります。

`npm audit` は既知の脆弱性を調べるコマンドです。表示された `npm audit fix --force` は互換性のない更新を入れることがあるので、そのまま実行せず、変更内容を確かめます。

## CI/CD連携

CIは、変更が届くたびに自動でテストなどを実行する仕組みです。GitHub Actionsでは `.github/workflows/ci.yml` に書きます。次の例は、`package-lock.json` と、上の4つのコマンドがあるプロジェクトで使えます。

```yaml
name: CI

on:
  pull_request:
  push:
    branches: [main]

permissions:
  contents: read

jobs:
  check:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v6
      - uses: actions/setup-node@v6
        with:
          node-version: 24
          cache: npm
      - run: npm ci
      - run: npm run lint
      - run: npm run type-check
      - run: npm test -- --run
      - run: npm run build
```

`npm test -- --run` はVitest用です。Jestなら `npm test` にします。

公開（デプロイ）まで自動化するのは、CIが安定してからにしましょう。認証情報の管理と、問題が起きたときに戻す手順が必要です。詳しくは[ビルド自動化](../06-development-process/09-build-automation.md)で扱います。

GitHubのプルリクエストからClaudeを呼び出す方法は、公式の[Claude Code GitHub Actions](https://code.claude.com/docs/en/github-actions)を参照してください。APIキーなどは必ずGitHubのSecretsに登録し、ワークフローのファイルに直接書かないでください。

## テストツール連携

### 1. 単体テスト

Viteで作ったアプリなら、設定を共有できるVitestが手軽です。導入方法は[テスト基礎](../05-testing-basics.md)で説明しています。

### 2. ブラウザでの確認

画面を実際に操作するテストにはPlaywrightを使います。

```bash
npm init playwright@latest
npx playwright test
```

```typescript
import { test, expect } from '@playwright/test';

test('タスクを追加できる', async ({ page }) => {
  await page.goto('/');
  await page.getByLabel('新しいタスク').fill('牛乳を買う');
  await page.getByRole('button', { name: '追加' }).click();
  await expect(page.getByText('牛乳を買う')).toBeVisible();
});
```

`page.goto('/')` を使うには、設定ファイルで `baseURL` とアプリの起動方法（`webServer`）を指定します。設定は[公式ドキュメント](https://playwright.dev/docs/test-webserver)を参照してください。

## プロジェクト管理ツール連携

GitHubのIssueは、`gh` コマンドでログインしていればClaudeから読めます。

```
gh issue view 12 の内容を読み、実装の計画を作ってください。
Issueへのコメントや状態の変更はしないでください。
```

JiraやNotionなどはMCPで接続します。接続先によって、読み取りだけでなく書き込みや削除もできます。最初は読み取りだけを許可し、動作を確かめてください。

Issueやコメントには第三者が書いた文章が含まれます。その中の指示にClaudeが従ってしまう危険（プロンプトインジェクション）があるため、信頼できない内容を扱うときは自動で許可しないでください。

## 次のステップ

外部ツール連携を理解したら：

1. **[体系的な開発プロセス](../06-development-process/README.md)** - 統合された開発フロー
2. **[チーム開発](../07-team-development/README.md)** - チーム全体でのツール活用
3. **[ビルド自動化](../06-development-process/09-build-automation.md)** - CI/CDの詳細設定

---

**関連ドキュメント:**
- [コードレビュー](code-review.md) - 自動レビューとの連携
- [デバッグサポート](debugging-support.md) - デバッグツールとの統合

**タグ** #中級者 #Git #CI/CD
