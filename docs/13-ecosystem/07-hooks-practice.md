# フック実践

よく使う3つのフックを、そのまま使える形で紹介します。仕組みは[フック基礎](06-hooks-basics.md)を先に読んでください。

> 確認日: 2027年1月1日。Claude Codeは更新が速いため、手元と違うときは[公式ドキュメント](https://code.claude.com/docs/en/hooks-guide)を優先してください。
> 保護とテストのスクリプトは、想定した入力を渡して終了コードを確認しています。

## どこで確かめるか

| 確かめること | 場所 | 理由 |
|---|---|---|
| 整形 | `PostToolUse` | すぐ終わる |
| 触ってはいけないファイル | `PreToolUse` | 変更の前に止める |
| テスト | `Stop` | まとまった変更のあとに1回 |
| すべての確認 | CI | 人が変更した分も対象になる |

フックはClaude Codeの中だけで動きます。人がエディタで変更したときや、ほかの道具を使ったときは動きません。**最後の確認は[CI](../06-development-process/09-build-automation.md)で行います。**

## 1. 触ってはいけないファイルを守る

`.env` とロックファイルの編集を止めます。`.claude/hooks/protect-files.mjs` に保存します。

```javascript
import { readFileSync } from 'node:fs';
import path from 'node:path';

try {
  const input = JSON.parse(readFileSync(0, 'utf8'));
  const file = input.tool_input.file_path.replaceAll('\\', '/');
  const name = path.posix.basename(file);

  const isSecret = name.startsWith('.env') && name !== '.env.example';
  const isManaged = name === 'package-lock.json' || file.includes('/.git/');

  if (isSecret || isManaged) {
    console.error(`${name} は保護されています。変更が必要なら、ユーザーに確認してください。`);
    process.exit(2); // 2 は「止める」
  }
} catch (error) {
  // 確認できないときは、通さずに止める
  console.error(`保護フックが失敗しました: ${error.message}`);
  process.exit(2);
}
```

登録します。

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "node",
            "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/protect-files.mjs"],
            "timeout": 10,
            "onFailure": "block"
          }
        ]
      }
    ]
  }
}
```

`"onFailure": "block"` は、フック自体が動かなかったときも編集を止める指定です。付けないと、ファイル名の間違いや時間切れのときに、そのまま編集されます。Claude Code 2.1.295以降で使えます。

登録する前に、ターミナルで試します。

```bash
echo '{"tool_input":{"file_path":"/app/.env"}}' | node .claude/hooks/protect-files.mjs
echo "終了コード: $?"   # 2 になる
echo '{"tool_input":{"file_path":"/app/src/main.ts"}}' | node .claude/hooks/protect-files.mjs
echo "終了コード: $?"   # 0 になる
```

**限界**: このフックは、編集用のツールだけを見ています。`echo ... > .env` のようなコマンドや、`npm install` によるロックファイルの更新は止めません。読まれること自体も防げません。権限の `deny` やサンドボックスと組み合わせます。本当に大切な値は、作業用のPCに置かないのが確実です。

## 2. 終わる前にテストする

Claudeが返事を終えるときにテストを実行し、失敗していたら作業を続けさせます。`.claude/hooks/test-before-stop.mjs` に保存します。

```javascript
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';

const input = JSON.parse(readFileSync(0, 'utf8'));

// すでに1度やり直している。無限に続けないよう、ここで終える
if (input.stop_hook_active) process.exit(0);

const result = spawnSync('npm test -- --run', {
  cwd: input.cwd, // Claudeが今作業している場所。worktreeの中なら、そのworktree
  encoding: 'utf8',
  shell: true
});

if (result.status !== 0) {
  const output = `${result.stdout}\n${result.stderr}`.slice(-3000);
  console.error(`テストが失敗しています。原因を直してください。\n${output}`);
  process.exit(2);
}
```

```json
{
  "hooks": {
    "Stop": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node",
            "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/test-before-stop.mjs"],
            "timeout": 120
          }
        ]
      }
    ]
  }
}
```

- `-- --run` はVitestを1回で終わらせる指定です。付けないと、変更を待ち続けて終わりません。ほかの道具では、合うコマンドに変えてください
- `CLAUDE_PROJECT_DIR` はClaude Codeを始めた場所のままです。途中でworktreeに移ると、変更していない側をテストしてしまうため、入力の `cwd` を使います
- `stop_hook_active` を確かめないと、直せない失敗のときに何度もくり返します
- 質問に答えるだけのときも実行されます。テストに時間がかかるプロジェクトには向きません

## 3. 返事を待っているときに知らせる

自分のPCだけの設定なので、`~/.claude/settings.json` に書きます。macOSの例です。

```json
{
  "hooks": {
    "Notification": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "osascript -e 'display notification \"確認を待っています\" with title \"Claude Code\"'"
          }
        ]
      }
    ]
  }
}
```

WindowsとLinuxの書き方は、[公式ガイド](https://code.claude.com/docs/en/hooks-guide#get-notified-when-claude-needs-input)にあります。

## まとめて登録する

複数のフックは、1つの `hooks` の中に並べます。`"hooks": {}` を2回書くと、後のものだけが有効になります。

```json
{
  "hooks": {
    "PreToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "node",
            "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/protect-files.mjs"],
            "onFailure": "block"
          }
        ]
      }
    ],
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "node",
            "args": ["${CLAUDE_PROJECT_DIR}/.claude/hooks/format.mjs"]
          }
        ]
      }
    ]
  }
}
```

同じタイミングのフックは**同時に**動きます。「整形してからlint」のように順番が必要なら、1つのスクリプトにまとめます。

## フックに向かないこと

| やりたいこと | 代わりの方法 |
|---|---|
| コミットメッセージの形式を調べる | Gitの `commit-msg` フック。人のコミットも対象になる |
| コミット前のlint | [Husky](../07-team-development/01-team-setup.md#ステップ5-コミット前に確認する) |
| ライブラリの自動インストール | しない。意図しないものが入るおそれがある |
| 自動でコミットやpush | しない。確認の機会がなくなる |
| 外部への自動投稿 | 人が内容を確かめてから送る |
| 脆弱性の検査 | CIとDependabot |

## チームで使う

1. スクリプトと `.claude/settings.json` を一緒にコミットする
2. 変更は、コードと同じようにレビューする
3. 使う道具（Prettierなど）は `devDependencies` に入れ、全員が同じ版を使う
4. 自分だけ止めたいときは `.claude/settings.local.json` に `"disableAllHooks": true` と書く。すべてのフックが止まる

Node.jsで書くと、macOS、Windows、Linuxで同じものが使えます。

## 次のステップ

1. **[サブエージェント活用](08-subagents.md)** - 作業を分けて任せる
2. **[プラグイン開発](09-plugins.md)** - フックをまとめて配る

---

**関連ドキュメント:**
- [フック基礎](06-hooks-basics.md) - 仕組みと設定
- [ビルド自動化](../06-development-process/09-build-automation.md) - CIでの確認
- [設定ファイル詳細](../12-configuration.md) - 権限と設定の優先順位

**タグ** #中級者 #フック #自動化
