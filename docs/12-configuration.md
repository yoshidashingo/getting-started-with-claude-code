# 設定ファイル詳細

Claude Codeの設定は `settings.json` というファイルに書きます。最初は何も書かなくても使えます。必要になったものだけを追加しましょう。

> 確認日: 2027年1月1日。画面や名前が食い違うときは[公式の設定ガイド](https://code.claude.com/docs/en/settings)を優先してください。

## 設定ファイルの場所

| ファイル | 影響する範囲 | 用途 |
|---|---|---|
| `~/.claude/settings.json` | 自分の全プロジェクト | 好みの設定 |
| `.claude/settings.json` | このプロジェクトの全員 | Gitで共有する権限やフック |
| `.claude/settings.local.json` | このプロジェクトの自分だけ | 個人用。Gitに入れない |

Windowsの `~` は `C:\Users\ユーザー名` です。

同じ項目が複数の場所にあるときは、次の順で上にあるものが使われます。

1. 組織が配布する管理設定
2. 起動時の `--settings`
3. `.claude/settings.local.json`
4. `.claude/settings.json`
5. `~/.claude/settings.json`

ただし `permissions` の `allow` や `deny` のような一覧は、上書きではなく**合わせて**使われます。`deny` に一致した操作は、ほかの場所で `allow` に書いても許可されません。

`CLAUDE.md` は指示や説明を書くファイルで、設定ファイルとは別です（[メモリ管理](02-features/memory-management.md)）。

## 権限を設定する

もっともよく使う設定です。プロジェクトの `.claude/settings.json` に書く例です。

```json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "permissions": {
    "allow": [
      "Bash(npm run lint)",
      "Bash(npm test *)"
    ],
    "ask": [
      "Bash(git push *)"
    ],
    "deny": [
      "Read(./.env)",
      "Read(./.env.*)",
      "Read(./secrets/**)"
    ]
  }
}
```

| 種類 | 動作 |
|---|---|
| `allow` | 確認なしで実行する |
| `ask` | 毎回確認する |
| `deny` | 実行させない |

`deny`、`ask`、`allow` の順に調べ、先に一致したものが適用されます。

### 守れる範囲を知っておく

`Read(./.env)` を拒否しても、秘密情報を完全に守れるわけではありません。Claudeが実行したスクリプトが、自分で `.env` を読むことは防げないからです。

- 本番の秘密情報を、開発用のフォルダに置かない
- 知らないスクリプトの実行を許可しない
- より強く制限したいときは、公式の[サンドボックス](https://code.claude.com/docs/en/sandbox-setup)を使う

`.claudeignore` というファイルを作っても効果はありません。

## 確認の頻度を変える

起動中は `Shift+Tab` で切り替えます。

| モード | 動作 |
|---|---|
| 手動（`default`） | 多くの編集、コマンド、通信の前に確認する |
| 編集を許可（`acceptEdits`） | 作業フォルダ内の編集は確認しない |
| 計画（`plan`） | 調べて計画を作る。承認するまで編集しない |
| 自動（`auto`） | 作業フォルダ内の読み取りと編集は確認なしで進む。それ以外の多くは、人の代わりに別のAIモデルが審査する |

現在のバージョンでは、環境によって自動モードで始まります。いつも手動で始めたいときは、`~/.claude/settings.json` に書きます。

```json
{
  "permissions": {
    "defaultMode": "default"
  }
}
```

すべての確認を省く `bypassPermissions` は、壊れてもよい隔離された環境以外では使わないでください。

## よく使う設定

```json
{
  "language": "japanese",
  "cleanupPeriodDays": 14
}
```

| 項目 | 内容 |
|---|---|
| `language` | Claudeが返答に使う言語 |
| `cleanupPeriodDays` | 会話の記録を残す日数 |
| `model` | 最初に使うモデル。普段は `/model` で選べば足りる |
| `env` | Claude Codeに渡す環境変数。秘密情報は書かない |
| `hooks` | 特定のタイミングで実行する処理（[Hooks基礎](13-ecosystem/06-hooks-basics.md)） |

多くの項目は `/config` の画面からも変えられます。全項目は[設定の一覧](https://code.claude.com/docs/en/settings-reference)にあります。

## 環境変数

会社のネットワークなどで必要なときだけ設定します。

| 変数 | 用途 |
|---|---|
| `HTTPS_PROXY` | 通信を中継するサーバーを指定する |
| `NO_PROXY` | 中継しない接続先を指定する |
| `NODE_EXTRA_CA_CERTS` | 会社独自の証明書ファイルを追加する |
| `API_TIMEOUT_MS` | 応答を待つ時間（ミリ秒） |

`ANTHROPIC_API_KEY` を設定すると、契約中のプランではなくAPIの従量課金が使われることがあります。プランで使う人は設定する必要がありません。

鍵やトークンをGitで共有するファイルに書かないでください。変数の一覧は[公式の環境変数リファレンス](https://code.claude.com/docs/en/env-vars)を参照してください。

## 設定が反映されないとき

1. Claude Codeの中で `/status` を実行し、読み込まれた設定ファイルを見る
2. ターミナルで `claude doctor` を実行し、無視された項目がないか見る
3. JSONの書き方を確かめる。コメント（`//`）や、最後の項目のあとのカンマは書けない
4. もっと優先される場所に、同じ項目がないか探す

`/hooks` と `/permissions` では、現在有効なフックと権限を確認できます。

古い記事にある `.claude/config.json` や `.claude/hooks.json`、`claude config show` などは、現在の公式の設定方法ではありません。

---

**ナビゲーション:**
- ⬅️ 前へ: [IDE統合](11-ide-integration.md) - エディタとの連携
- ➡️ 次へ: [目次](TABLE_OF_CONTENTS.md) - すべての文書の一覧

**関連ドキュメント:**
- [メモリ管理機能](02-features/memory-management.md) - 指示を書くファイル
- [セッション管理](02-features/session-management.md) - 会話の保存と削除

**タグ** #設定 #権限
