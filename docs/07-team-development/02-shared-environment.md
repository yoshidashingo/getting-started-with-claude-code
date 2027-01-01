# 共有環境管理

チームで共有する設定のうち、間違えると困るもの（秘密情報、MCP、コンテナ、CI）の扱い方を説明します。

## 概要

### 共有するものと、しないもの

| ファイル | Gitに入れるか | 内容 |
|---|---|---|
| `CLAUDE.md` | 入れる | 規約、コマンド、構成 |
| `.claude/settings.json` | 入れる | 共通の権限とフック |
| `.claude/skills/<名前>/SKILL.md` | 入れる | 共通の手順 |
| `.claude/rules/*.md` | 入れる | 対象を絞った規約 |
| `.mcp.json` | 入れる。鍵は書かない | 共通のMCPサーバー |
| `.env.example` | 入れる | 変数の名前と説明だけ |
| `.claude/settings.local.json` | **入れない** | 個人の設定 |
| `CLAUDE.local.md` | **入れない** | 個人のメモ |
| `.env`、`.env.local` | **入れない** | 本物の値 |

`.gitignore` に次を追加します。

```gitignore
.env
.env.*
!.env.example
.claude/settings.local.json
CLAUDE.local.md
```

`temperature` や `systemPrompt`、`codeStyle` などは、`settings.json` の設定項目ではありません。規約は `CLAUDE.md` に、整形はPrettierやESLintに書きます。

## 秘密情報の管理

### 名前だけを共有する

```bash
# .env.example
# 開発用データベースの接続先。手順は README の「準備」を参照
DATABASE_URL=
# 外部サービスのキー。管理者に申請する
PAYMENT_API_KEY=
```

`.env.example` に、本物に見える値や、そのまま使えるパスワードを書かないでください。

### 値を渡す

- チームで使っているパスワード管理ツールか、クラウドの秘密情報の管理サービスで共有する
- チャット、メール、Issue、Claudeとの会話に貼らない
- 開発用と本番用の値を分け、開発用のPCに本番の値を置かない

### 設定されたかを確かめる

値そのものを表示すると、画面の共有や記録に残ります。あるかどうかだけを調べます。

```bash
node --env-file=.env -e '
for (const name of ["DATABASE_URL", "PAYMENT_API_KEY"]) {
  console.log(name, process.env[name] ? "設定済み" : "未設定");
}'
```

### 漏れたとき

Gitの履歴から消しても、漏れた値は安全に戻りません。**先にそのキーを無効にして作り直し**、それから履歴の扱いを決めます。

## MCP設定の共有

チームで使うMCPサーバーは、プロジェクトの一番上の `.mcp.json` に書きます。コマンドで追加すると、書式の間違いを防げます。

```bash
claude mcp add --scope project --transport http example https://mcp.example.com/mcp
claude mcp list
```

- メンバーが初めて使うとき、承認を求められます。接続先を確かめてから許可します
- 自分だけで使うものは `--scope user` を付けます。`~/.mcp.json` を作っても読み込まれません
- 起動中は `/mcp` で接続の状態とログインを管理できます

### 鍵の渡し方

鍵は `${変数名}` と書き、実際の値は環境変数で渡します。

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

`.env` に書いただけでは、Claude Codeには渡りません。`claude` を起動するターミナルで、先に環境変数として設定します。ログイン（OAuth）に対応したサーバーなら、鍵の管理が不要なのでそちらを選びます。

### 選ぶときの注意

MCPサーバーは、あなたの権限でプログラムを動かしたり、外部に通信したりします。

- 提供元と、現在も保守されているかを確かめる。以前よく紹介された `@modelcontextprotocol/server-github`、`server-postgres`、`server-slack` は保守が終わっています
- 本番のデータベースにつながない。必要なら、読み取りだけのアカウントと開発用のデータを使う

詳しくは[MCP基礎](../13-ecosystem/01-mcp-basics.md)を参照してください。

## 依存関係の統一

| 場面 | コマンド |
|---|---|
| ふだんの準備、CI | `npm ci` |
| ライブラリを追加する | `npm install ライブラリ名` |
| 更新できるものを調べる | `npm outdated` |

- パッケージ管理ツールは1つに決める。`package-lock.json` と `pnpm-lock.yaml` を両方置かない
- ロックファイルで競合したら、手で直さない。`package.json` の競合を解決してから `npm install` で作り直し、テストする

## Docker活用

データベースなど、同じ版をそろえたいものだけをコンテナにすると、手間が少なく済みます。

```yaml
# compose.yaml
services:
  db:
    image: postgres:17-alpine
    environment:
      POSTGRES_USER: app
      POSTGRES_PASSWORD: ${DB_PASSWORD:?.env に DB_PASSWORD を設定してください}
      POSTGRES_DB: app_dev
    ports:
      - "127.0.0.1:5432:5432"
    volumes:
      - db-data:/var/lib/postgresql/data
    healthcheck:
      test: ["CMD-SHELL", "pg_isready -U app -d app_dev"]
      interval: 5s
      retries: 10

volumes:
  db-data:
```

`127.0.0.1:` を省くと、同じネットワークのほかの端末からも接続できます。

| やりたいこと | コマンド | データ |
|---|---|---|
| 起動する | `docker compose up -d --wait` | |
| 止める | `docker compose down` | 残る |
| 状態を見る | `docker compose ps` | |

**データを捨てて作り直すとき**だけ `docker compose down -v` を使います。データベースの中身が消え、元に戻せません。必要なデータがないか確かめてから、自分で実行してください。

### アプリもコンテナで動かす

Viteは、そのままではコンテナの外から接続できません。コンテナの中では次のように起動し、公開する側は `127.0.0.1` に限ります。

```bash
npx vite --host 0.0.0.0 --port 3000 --strictPort
```

```yaml
    ports:
      - "127.0.0.1:3000:3000"
```

VS CodeのDev Containersを使う方法は、[公式のガイド](https://code.claude.com/docs/en/devcontainer)を参照してください。

## CI/CD環境の統一

CIでは、手元と同じNode.jsの版とコマンドを使います。設定例は[ビルド自動化](../06-development-process/09-build-automation.md#ciを作る)にあります。

```yaml
      - uses: actions/setup-node@v6
        with:
          node-version-file: .nvmrc
          cache: npm
```

### 確認用と本番を分ける

GitHubで `environment: staging` と書いても、公開先が確認用に切り替わるわけではありません。公開先を決めるのは、デプロイのコマンドと、渡している鍵です。たとえばVercelでは、`--prod` を付けると本番に公開されます。

- 確認用では `vercel deploy`（プレビュー）を使う
- 本番用の鍵は、GitHubのEnvironmentsの `production` だけに登録する
- `production` には承認者を設定する

## うまくいかないとき

| 症状 | 確認すること |
|---|---|
| 人によって動作が違う | `node --version` と `.nvmrc`。`npm ci` をやり直す |
| MCPが認証エラーになる | `/mcp` で再ログイン。環境変数を設定したターミナルから起動したか |
| MCPが一覧に出ない | `.mcp.json` がプロジェクトの一番上にあるか。承認したか |
| コンテナのViteにつながらない | `--host 0.0.0.0` を付けたか。ポート番号が合っているか |
| CIだけ失敗する | `package-lock.json` がコミットされているか。大文字と小文字の違いがないか |

## 次のステップ

1. **[共有コンテキスト管理](03-shared-context.md)** - 決めたことの残し方
2. **[GitHub連携](04-github-integration.md)** - プルリクエストの流れ

---

**関連ドキュメント:**
- [チーム開発セットアップ](01-team-setup.md) - 最初にそろえるもの
- [設定ファイル詳細](../12-configuration.md) - 設定の優先順位
- [トラブルシューティング](../09-troubleshooting.md) - 問題解決ガイド

**タグ** #中級者 #チーム開発 #セキュリティ
