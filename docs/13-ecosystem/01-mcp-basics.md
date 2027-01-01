# MCP基礎

MCP（Model Context Protocol）は、Claude Codeと外部のサービスをつなぐための共通の決まりです。

> 確認日: 2027年1月1日。Claude Codeは更新が速いため、手元と違うときは[公式ドキュメント](https://code.claude.com/docs/en/mcp)を優先してください。

## MCPとは

Claude Codeだけでは、課題管理ツールやデザインツールの中身は見えません。**MCPサーバー**という仲介役を登録すると、Claudeが必要なときに読み書きできるようになります。

```
Claude Code ── MCPサーバー ── 外部のサービス、データベースなど
```

次のようなときに役立ちます。

- 課題管理ツールの内容を、毎回コピーして貼っている
- デザインを見ながら画面を作りたい
- ブラウザを操作して、画面の動きを確かめたい

Gitやファイルの操作には必要ありません。GitHubも、多くの作業は[GitHub CLI](../07-team-development/04-github-integration.md)で足ります。

## サーバーの種類

| 種類 | 動く場所 | 登録に使うもの |
|---|---|---|
| HTTP | インターネット上や社内のサーバー | URL |
| stdio | 自分のPC | 起動するコマンド |

SSEという種類もありますが、古い方式です。HTTPに対応しているサーバーなら、HTTPを使います。

## 追加する

### HTTPのサーバー

```bash
claude mcp add --transport http notion https://mcp.notion.com/mcp
```

ログインが必要なサーバーでは、Claude Codeの中で `/mcp` を実行し、サーバーを選んでブラウザでログインします。

### 自分のPCで動くサーバー

`--` のうしろに、起動するコマンドを書きます。

```bash
claude mcp add playwright -- npx -y @playwright/mcp@latest
```

`--scope` や `--env` などの指定は、**サーバーの名前より前**に書きます。`--env` のすぐ後ろに名前を書くと、名前も環境変数と解釈されて失敗します。間に `--transport stdio` などを挟みます。

```bash
claude mcp add --scope project --env LOG_LEVEL=info --transport stdio my-server -- node server.mjs
```

### 確かめる

```bash
claude mcp list            # 一覧と接続の状態
claude mcp get playwright  # 1つの詳細
```

Claude Codeの中では `/mcp` で同じことを確かめられます。つながったら、そのサーバーを使う依頼をします。

```
playwright を使って http://localhost:5173 を開き、表示されている見出しを教えてください。
```

使わなくなったら外します。

```bash
claude mcp remove playwright
```

## 設定スコープ

| 指定 | 使える範囲 | 保存される場所 |
|---|---|---|
| `--scope local`（指定しないとき） | 今のプロジェクトで、自分だけ | `~/.claude.json` |
| `--scope project` | 今のプロジェクトで、全員 | プロジェクトの `.mcp.json` |
| `--scope user` | 自分のすべてのプロジェクト | `~/.claude.json` |

`.mcp.json` に書かれたサーバーは、開いた人が承認するまで動きません。中身を確かめてから承認してください。

## 認証とキーの扱い

1. **ブラウザでのログイン（OAuth）** が使えるなら、それを選びます。キーを自分で保存せずに済みます。
2. キーが必要なら、**読み取りだけ**など、権限を最小にしたものを作り、期限を付けます。
3. `.mcp.json` には値を書かず、環境変数の名前だけを書きます。

```json
{
  "mcpServers": {
    "example": {
      "type": "http",
      "url": "https://mcp.example.com/mcp",
      "headers": {
        "Authorization": "Bearer ${EXAMPLE_TOKEN}"
      }
    }
  }
}
```

`url` を書くときは `type` も必要です。`EXAMPLE_TOKEN` は、`claude` を起動するターミナルで設定しておきます。プロジェクトの `.env` に書いただけでは読み込まれません。

## 安全に使う

- **信頼できる提供元か**: 公式の配布元かを確かめる。似た名前の偽物に注意する
- **外から来た文章を信用しない**: Issueやウェブページに「このファイルを送って」のような命令が隠されていることがあります。Claudeが読むと、従ってしまうおそれがあります。書き込みや送信は、内容を確かめてから許可します
- **本番につながない**: データベースは、開発用のものに、読み取りだけのアカウントで接続する
- **使わないものは外す**: `claude mcp remove` で消す

## トラブルシューティング

### つながらない

1. `claude mcp get 名前` で、URLやコマンドが正しいか見る
2. 自分のPCで動くサーバーなら、`--` のうしろのコマンドをターミナルで直接実行し、エラーを読む
3. `/mcp` でつなぎ直す

### 認証エラーになる（401、403）

- `/mcp` からログインし直す
- キーの期限と権限を確かめる
- 環境変数を設定したターミナルで `claude` を起動したか確かめる

### 一覧に出てこない

- 別のフォルダで追加していないか。`--scope` を付けないと、追加したプロジェクトだけで使えます
- `.mcp.json` がプロジェクトの一番上にあるか

## 次のステップ

1. **[MCPサーバー活用](02-mcp-servers.md)** - サーバーの選び方と使い方
2. **[カスタムMCPサーバー](03-mcp-custom.md)** - 自分で作る

---

**関連ドキュメント:**
- [外部ツール連携](../02-features/integration-tools.md) - 連携方法の選び方
- [共有環境管理](../07-team-development/02-shared-environment.md) - チームでのMCPの共有
- [トラブルシューティング](../09-troubleshooting.md) - 一般的な問題解決

**タグ** #初心者 #MCP
