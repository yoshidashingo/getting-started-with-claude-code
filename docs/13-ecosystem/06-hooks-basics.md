# フック基礎

フックは、Claude Codeの決まったタイミングで、コマンドを**必ず**実行する仕組みです。

> 確認日: 2027年1月1日。Claude Codeは更新が速いため、手元と違うときは[公式ドキュメント](https://code.claude.com/docs/en/hooks-guide)を優先してください。

## フックとは

「編集したら整形して」とお願いしても、Claudeは忘れることがあります。フックにすると、毎回自動で実行されます。

よく使うタイミングを挙げます。

| 名前 | いつ動くか | 止められるか |
|---|---|---|
| `PreToolUse` | ファイルの編集やコマンドの**前** | 止められる |
| `PostToolUse` | それらが成功した**後** | 取り消せない。Claudeに伝えるだけ |
| `UserPromptSubmit` | プロンプトを送ったとき | 止められる |
| `Stop` | Claudeが返事を終えるとき | 作業を続けさせられる |
| `SessionStart` | 会話を始めたとき、再開したとき | 止められない |
| `Notification` | 確認や返事を待っているとき | 止められない |

全部の一覧は[公式のリファレンス](https://code.claude.com/docs/en/hooks)にあります。

## 最初のフック: 編集したら整形する

Prettierが入っているプロジェクトで試します（`npm install -D prettier`）。

### 1. スクリプトを作る

`.claude/hooks/format.mjs` に保存します。

```javascript
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync(0, 'utf8'));
const file = input.tool_input.file_path;

const result = spawnSync(
  process.execPath,
  ['node_modules/prettier/bin/prettier.cjs', '--write', '--ignore-unknown', file],
  { cwd: process.env.CLAUDE_PROJECT_DIR, encoding: 'utf8' }
);

if (result.status !== 0) {
  console.error(`整形できませんでした: ${result.stderr}`);
  process.exit(2); // PostToolUse では取り消せない。理由がClaudeに伝わる
}
```

フックには、何が起きたかがJSONで渡されます。編集の場合、ファイルの場所は `tool_input.file_path` に入っています。`$file_path` のような環境変数はありません。

### 2. 登録する

`.claude/settings.json` に書きます。すでに設定があるときは、`hooks` の部分を足します。

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "node",
            "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/format.mjs"],
            "timeout": 30
          }
        ]
      }
    ]
  }
}
```

`hooks` が2回出てきます。外側が「どのタイミングで、何に対して」、内側が「何を実行するか」です。`timeout` の単位は**秒**です。

### 3. 確かめる

1. Claude Codeで `/hooks` を開き、`PostToolUse` に表示されることを確かめる
2. 「`src/App.tsx` に、わざとインデントを崩したコメントを1行足して」と頼む
3. ファイルを開き、整形されていることを確かめる

うまくいったときは、画面に何も表示されません。

## matcher: 対象を絞る

| 書き方 | 対象 |
|---|---|
| `"Bash"` | コマンドの実行だけ |
| `"Edit\|Write"` | 編集と新規作成 |
| `"mcp__notion__.*"` | notionサーバーのすべてのツール |
| `""` または省略 | すべて |

大文字と小文字は区別されます。`Stop` や `UserPromptSubmit` では、`matcher` は使いません。

## 終了コードで結果を伝える

| 終了コード | 意味 |
|---|---|
| `0` | 問題なし。通常の権限の確認はそのまま行われる |
| `2` | 止める。標準エラーに書いた理由がClaudeに伝わる |
| そのほか | フックの失敗。**多くの場合、操作はそのまま進む** |

`exit 1` では止まりません。止めたいときは、必ず `2` を使います。

細かく制御したいときは、終了コードを0にして、標準出力にJSONを書く方法もあります。

```json
{
  "hookSpecificOutput": {
    "hookEventName": "PreToolUse",
    "permissionDecision": "deny",
    "permissionDecisionReason": "main への直接の push は禁止されています"
  }
}
```

`PreToolUse` では、`deny`（止める）、`ask`（人に確認する）、`allow`（確認を省く）を選べます。

## 保存する場所

| 場所 | 対象 |
|---|---|
| `~/.claude/settings.json` | 自分のすべてのプロジェクト |
| `.claude/settings.json` | プロジェクト。Gitで共有する |
| `.claude/settings.local.json` | プロジェクトで自分だけ |

複数の場所に書くと、**すべてが実行されます**。上書きはされません。

## 判断をモデルに任せるフック

`"type": "prompt"` にすると、決まった条件で書けない判断を、Claudeのモデルに任せられます。利用量が増え、判断も毎回同じとは限りません。危険な操作を止める用途には、コマンドのフックを使います。

## 安全に使う

フックは、**確認なしで、あなたの権限で**動きます。

- ほかの人のフックは、登録する前に読む
- 受け取った文字列を、そのままシェルのコマンドに組み込まない
- プロンプトやコマンドを記録するときは、パスワードなどが混ざることに注意する
- 確認に失敗したときは、通さずに止める

## トラブルシューティング

### 実行されない

1. `/hooks` に表示されるか。表示されなければ、JSONの書き方と保存場所を確かめる（コメントと末尾のカンマは使えません）
2. `matcher` の大文字と小文字が合っているか
3. `disableAllHooks` が `true` になっていないか

### 失敗する

フックに渡されるのと同じ形のJSONを使い、ターミナルで直接試します。

```bash
echo '{"tool_input":{"file_path":"src/App.tsx"}}' | CLAUDE_PROJECT_DIR="$PWD" node .claude/hooks/format.mjs
echo "終了コード: $?"
```

### 終わらない、遅い

編集のたびにプロジェクト全体のテストを動かすと、待ち時間が長くなります。`PostToolUse` は変更したファイルだけ、全体の確認は `Stop` かCIで行います。

## 次のステップ

**[フック実践](07-hooks-practice.md)** - ファイルの保護、テスト、通知

---

**関連ドキュメント:**
- [設定ファイル詳細](../12-configuration.md) - 設定の書き方と優先順位
- [トラブルシューティング](../09-troubleshooting.md) - 一般的な問題解決

**タグ** #中級者 #フック #自動化
