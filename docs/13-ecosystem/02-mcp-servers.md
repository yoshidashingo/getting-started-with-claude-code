# MCPサーバー活用

既存のMCPサーバーの探し方と、よく使われるものの始め方を説明します。つなぎ方の基本は[MCP基礎](01-mcp-basics.md)を先に読んでください。

> 確認日: 2027年1月1日。Claude Codeは更新が速いため、手元と違うときは[公式ドキュメント](https://code.claude.com/docs/en/mcp)を優先してください。

## 探し方

1. 使いたいサービスの**公式サイト**で「MCP」を探す
2. [Anthropicのディレクトリ](https://claude.ai/directory)で探す

「おすすめ10選」のような記事のコマンドは、古くなっていることがあります。特に `@modelcontextprotocol/server-github`、`server-postgres`、`server-slack`、`server-puppeteer` は保守が終わっているので、新しく使わないでください。

### 入れる前に確かめること

- サービスの提供元か、信頼できる会社が公開しているか
- 最近も更新されているか
- 何を読み書きできるか。読み取りだけにできるか
- データがどこに送られるか。会社の決まりに合っているか

## Playwright: ブラウザで確かめる

画面を操作して、動作を確かめます。キーが不要なので、最初の1つに向いています。

```bash
claude mcp add playwright -- npx -y @playwright/mcp@latest
```

```
playwright で http://localhost:5173 を開き、次を確かめてください。

1. タスク「牛乳を買う」を追加すると、一覧に表示される
2. ページを読み直しても残っている

結果と、画面に出たエラーを教えてください。コードは変更しないでください。
```

ログインした状態の画面や、本番のサイトの操作は任せないでください。くり返し確かめる内容は、[E2Eテスト](../05-testing-basics.md)としてコードに残します。

## Notion: 仕様書を読む

```bash
claude mcp add --transport http notion https://mcp.notion.com/mcp
```

`/mcp` からログインします。

```
Notionの「予約機能の仕様」を読み、実装に足りない情報を質問の形で挙げてください。
Notionのページは変更しないでください。
```

## Sentry: エラーの原因を調べる

```bash
claude mcp add --transport http sentry https://mcp.sentry.dev/mcp
```

```
Sentryで、直近24時間に最も多いエラーを1つ選び、
発生した場所と、考えられる原因をコードと照らして説明してください。
```

エラーの記録には、利用者の個人情報が入っていることがあります。先に、Sentry側で個人情報を隠す設定を確かめます。

## GitHub: gh で足りないとき

まず[GitHub CLI](../07-team-development/04-github-integration.md)を使い、足りない場合だけ追加します。次のコマンドは、対象のリポジトリと権限を絞ったfine-grained tokenを使う例です。

```bash
read -rs GITHUB_PAT && export GITHUB_PAT
```

上のコマンドは、入力した文字を画面に出しません。トークンを貼り付けてEnterを押してから、プロジェクトの `.mcp.json` に書きます。

```json
{
  "mcpServers": {
    "github": {
      "type": "http",
      "url": "https://api.githubcopilot.com/mcp/",
      "headers": { "Authorization": "Bearer ${GITHUB_PAT}" }
    }
  }
}
```

同じターミナルで `claude` を起動し、`/mcp` で接続を確かめます。

## データベース

開発用のデータベースに、**読み取りだけのアカウント**でつなぎます。PostgreSQLでは、次のように作ります。

```sql
CREATE ROLE claude_reader LOGIN;
\password claude_reader
GRANT CONNECT ON DATABASE app_dev TO claude_reader;
GRANT USAGE ON SCHEMA public TO claude_reader;
GRANT SELECT ON ALL TABLES IN SCHEMA public TO claude_reader;
```

`\password` は `psql` の命令で、パスワードを画面や履歴に残さずに設定できます。接続のしかたは、[公式ドキュメントのデータベースの例](https://code.claude.com/docs/en/mcp)を参照してください。

個人情報の入った表がある場合は、`ALL TABLES` ではなく、見せてよい表だけを指定します。

## Figma

公式の[Figma MCPサーバーの案内](https://help.figma.com/hc/en-us/articles/32132100833559-Guide-to-the-Figma-MCP-server)に従って接続します。使える機能は、契約によって違います。

```
選んだFigmaの画面を、既存のコンポーネントを使って実装してください。
実装したあと、デザインと違う点を一覧にしてください。
```

## リソースとプロンプト

サーバーによっては、ツールのほかに次の2つを提供しています。

- **リソース**: `@` を入力すると候補に出る資料。`@サーバー名:種類://場所` の形で指定します
- **プロンプト**: `/` を入力すると候補に出る、用意された依頼文

## 遅い・つながらないとき

- 使わないサーバーを `/mcp` で無効にするか、`claude mcp remove` で消す
- 「全部取ってきて」ではなく「未完了のものを10件」のように範囲を絞る
- `/context` で、MCPが使っている量を確かめる

ほかの問題は[MCP基礎のトラブルシューティング](01-mcp-basics.md#トラブルシューティング)を参照してください。

## 次のステップ

1. **[カスタムMCPサーバー](03-mcp-custom.md)** - 自分で作る
2. **[スキル基礎](04-skills-basics.md)** - MCPを使う手順を保存する

---

**関連ドキュメント:**
- [MCP基礎](01-mcp-basics.md) - つなぎ方と認証
- [共有環境管理](../07-team-development/02-shared-environment.md) - チームでのMCPの共有
- [デバッグ支援](../02-features/debugging-support.md) - 原因の調べ方

**タグ** #中級者 #MCP
