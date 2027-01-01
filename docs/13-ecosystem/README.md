# Claude Code エコシステム

Claude Codeに、外部のサービスや自分たちの手順を組み込む方法を説明します。**最初から全部を使う必要はありません。** 困ったことが出てから、合うものを1つずつ足します。

> 確認日: 2027年1月1日。Claude Codeは更新が速いため、手元と違うときは[公式ドキュメント](https://code.claude.com/docs/en/features-overview)を優先してください。

## どれを使うか

| やりたいこと | 使うもの | 例 |
|---|---|---|
| 毎回守ってほしい規約を伝える | `CLAUDE.md` | 使うコマンド、命名の約束 |
| 何度も使う手順を保存する | [スキル](04-skills-basics.md) | リリース前の確認 |
| 決まったタイミングで**必ず**実行する | [フック](06-hooks-basics.md) | 編集後の整形 |
| 外部のサービスやデータを使う | [MCP](01-mcp-basics.md) | 課題管理、デザインの参照 |
| 調査やレビューを別の担当に任せる | [サブエージェント](08-subagents.md) | 差分のレビュー |
| 上のものをまとめて配る | [プラグイン](09-plugins.md) | チーム共通の設定 |

スキルや `CLAUDE.md` は、Claudeへの「お願い」です。守られないと困ることは、フックや権限の設定で止めます。

### 置き場所

| 機能 | 自分だけ | プロジェクトで共有 |
|---|---|---|
| スキル | `~/.claude/skills/<名前>/SKILL.md` | `.claude/skills/<名前>/SKILL.md` |
| フック | `~/.claude/settings.json` | `.claude/settings.json` |
| サブエージェント | `~/.claude/agents/<名前>.md` | `.claude/agents/<名前>.md` |
| MCP | `claude mcp add --scope user` | `.mcp.json` |

## 学ぶ順番

### はじめに

1. [スキル基礎](04-skills-basics.md) - 1つのファイルだけで作れる
2. [フック基礎](06-hooks-basics.md) - 整形を自動にする
3. [MCP基礎](01-mcp-basics.md) - 外部のサービスにつなぐ

### 慣れてきたら

4. [カスタムスキル作成](05-skills-custom.md) - 引数や補助ファイルを使う
5. [フック実践](07-hooks-practice.md) - 保護とテストの自動化
6. [サブエージェント活用](08-subagents.md) - 作業を分けて任せる
7. [MCPサーバー活用](02-mcp-servers.md) - サーバーの選び方

### 自分で作って配る

8. [カスタムMCPサーバー](03-mcp-custom.md) - 社内の文書を検索するサーバーを作る
9. [プラグイン開発](09-plugins.md) - まとめて配る

## 安全に使うために

スキル、フック、MCPサーバー、プラグインは、**あなたの権限で**プログラムを動かせます。

- ほかの人が作ったものは、中身を読んでから入れる
- 知らないリポジトリをClaude Codeで開くときは、`.claude/` と `.mcp.json` も確かめる
- パスワードやキーを、設定ファイルやスキルに書かない

## 次のステップ

**[スキル基礎](04-skills-basics.md)** から始めてください。

---

**関連ドキュメント:**
- [設定ファイル詳細](../12-configuration.md) - 設定の書き方と優先順位
- [スラッシュコマンド](../02-features/slash-commands.md) - 最初からあるコマンド
- [共有環境管理](../07-team-development/02-shared-environment.md) - チームでの共有

**タグ** #中級者 #エコシステム
