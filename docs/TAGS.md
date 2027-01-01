# タグ

各文書の末尾に付けたタグの一覧です。

GitHubで探すときは、リポジトリの検索欄に `"#チーム開発" path:docs` のように入力します。手元では、次のように探せます。

```bash
git grep -l "#チーム開発" -- docs
```

## 難しさ

- `#初心者`: Claude Codeを初めて使う人
- `#中級者`: 自分のプロジェクトで使い始めた人
- `#上級者`: 仕組みを自分で作る人

### #初心者

- [基本概念](01-basic-concepts.md)
- [セットアップガイド](03-getting-started.md)
- [簡単なアプリ作成](04-quick-tutorial.md)
- [テスト基礎](05-testing-basics.md)
- [機能概要](02-features/README.md)
- [チャットインターフェース](02-features/chat-interface.md)
- [コード生成](02-features/code-generation.md)
- [ファイル編集](02-features/file-editing.md)
- [スラッシュコマンド](02-features/slash-commands.md)
- [セッション管理](02-features/session-management.md)
- [メモリ管理](02-features/memory-management.md)
- [拡張思考](02-features/extended-thinking.md)
- [サンプル概要](08-examples/README.md)
- [簡単なWebアプリ](08-examples/simple-webapp/README.md)
- [トラブルシューティング](09-troubleshooting.md)
- [IDE統合](11-ide-integration.md)
- [MCP基礎](13-ecosystem/01-mcp-basics.md)
- [スキル基礎](13-ecosystem/04-skills-basics.md)

### #中級者

- [プロジェクトコンテキスト](02-features/project-context.md)
- [デバッグサポート](02-features/debugging-support.md)
- [コードレビュー](02-features/code-review.md)
- [外部ツール連携](02-features/integration-tools.md)
- [開発プロセス概要](06-development-process/README.md)
- [AIと要件定義](06-development-process/01-requirements-with-ai.md)
- [AIと設計](06-development-process/02-design-with-ai.md)
- [設計原則管理](06-development-process/03-design-principles.md)
- [個人設計原則](06-development-process/04-personal-guidelines.md)
- [AI設計レビュー](06-development-process/05-ai-design-review.md)
- [単体テスト](06-development-process/06-unit-testing.md)
- [結合テスト](06-development-process/07-integration-testing.md)
- [E2Eテスト](06-development-process/08-e2e-testing.md)
- [ビルド自動化](06-development-process/09-build-automation.md)
- [チーム開発概要](07-team-development/README.md)
- [チーム環境構築](07-team-development/01-team-setup.md)
- [共有環境管理](07-team-development/02-shared-environment.md)
- [共有コンテキスト管理](07-team-development/03-shared-context.md)
- [GitHub連携](07-team-development/04-github-integration.md)
- [Webアプリの開発ガイド](08-examples/simple-webapp/DEVELOPMENT.md)
- [Messages APIの呼び出し](08-examples/01-messages.md)
- [チーム開発の設計例](08-examples/team-project-template/README.md)
- [エコシステム概要](13-ecosystem/README.md)
- [MCPサーバーの活用](13-ecosystem/02-mcp-servers.md)
- [スキルの自作](13-ecosystem/05-skills-custom.md)
- [フック基礎](13-ecosystem/06-hooks-basics.md)
- [フック実践](13-ecosystem/07-hooks-practice.md)
- [サブエージェント](13-ecosystem/08-subagents.md)
- [スペック駆動開発の概要](14-spec-driven/README.md)
- [.kiroの基礎](14-spec-driven/01-steering-basics.md)
- [requirements.mdの作成](14-spec-driven/02-requirements-spec.md)
- [design.mdの作成](14-spec-driven/03-design-spec.md)
- [tasks.mdの活用](14-spec-driven/04-tasks-spec.md)
- [AIとの協働ワークフロー](14-spec-driven/05-ai-workflow.md)
- [変更の独立評価](14-spec-driven/06-change-review.md)

### #上級者

- [大規模開発テクニック](07-team-development/05-large-scale-techniques.md)
- [上級者向けトピック](10-advanced-topics.md)
- [MCPサーバーの自作](13-ecosystem/03-mcp-custom.md)
- [プラグイン](13-ecosystem/09-plugins.md)

## 話題

2つ以上の文書に付いているタグです。

### #CI/CD

- [外部ツール連携](02-features/integration-tools.md)
- [ビルド自動化](06-development-process/09-build-automation.md)

### #CLAUDE.md

- [メモリ管理](02-features/memory-management.md)
- [設計原則管理](06-development-process/03-design-principles.md)
- [個人設計原則](06-development-process/04-personal-guidelines.md)

### #MCP

- [MCP基礎](13-ecosystem/01-mcp-basics.md)
- [MCPサーバーの活用](13-ecosystem/02-mcp-servers.md)
- [MCPサーバーの自作](13-ecosystem/03-mcp-custom.md)

### #React

- [簡単なWebアプリ](08-examples/simple-webapp/README.md)
- [Webアプリの開発ガイド](08-examples/simple-webapp/DEVELOPMENT.md)

### #サンプル

- [サンプル概要](08-examples/README.md)
- [簡単なWebアプリ](08-examples/simple-webapp/README.md)
- [Webアプリの開発ガイド](08-examples/simple-webapp/DEVELOPMENT.md)

### #スキル

- [スキル基礎](13-ecosystem/04-skills-basics.md)
- [スキルの自作](13-ecosystem/05-skills-custom.md)

### #スペック駆動開発

- [スペック駆動開発の概要](14-spec-driven/README.md)
- [.kiroの基礎](14-spec-driven/01-steering-basics.md)
- [requirements.mdの作成](14-spec-driven/02-requirements-spec.md)
- [design.mdの作成](14-spec-driven/03-design-spec.md)
- [tasks.mdの活用](14-spec-driven/04-tasks-spec.md)
- [AIとの協働ワークフロー](14-spec-driven/05-ai-workflow.md)

### #セキュリティ

- [共有環境管理](07-team-development/02-shared-environment.md)
- [上級者向けトピック](10-advanced-topics.md)

### #チーム開発

- [チーム開発概要](07-team-development/README.md)
- [チーム環境構築](07-team-development/01-team-setup.md)
- [共有環境管理](07-team-development/02-shared-environment.md)
- [共有コンテキスト管理](07-team-development/03-shared-context.md)
- [大規模開発テクニック](07-team-development/05-large-scale-techniques.md)
- [チーム開発の設計例](08-examples/team-project-template/README.md)

### #テスト

- [テスト基礎](05-testing-basics.md)
- [単体テスト](06-development-process/06-unit-testing.md)
- [結合テスト](06-development-process/07-integration-testing.md)
- [E2Eテスト](06-development-process/08-e2e-testing.md)
- [Messages APIの呼び出し](08-examples/01-messages.md)
- [変更の独立評価](14-spec-driven/06-change-review.md)

### #フック

- [フック基礎](13-ecosystem/06-hooks-basics.md)
- [フック実践](13-ecosystem/07-hooks-practice.md)

### #メモリ

- [メモリ管理](02-features/memory-management.md)
- [共有コンテキスト管理](07-team-development/03-shared-context.md)

### #レビュー

- [コードレビュー](02-features/code-review.md)
- [AI設計レビュー](06-development-process/05-ai-design-review.md)

### #問題解決

- [デバッグサポート](02-features/debugging-support.md)
- [トラブルシューティング](09-troubleshooting.md)

### #自動化

- [上級者向けトピック](10-advanced-topics.md)
- [フック基礎](13-ecosystem/06-hooks-basics.md)
- [フック実践](13-ecosystem/07-hooks-practice.md)

### #要件定義

- [AIと要件定義](06-development-process/01-requirements-with-ai.md)
- [requirements.mdの作成](14-spec-driven/02-requirements-spec.md)

### #設計

- [AIと設計](06-development-process/02-design-with-ai.md)
- [設計原則管理](06-development-process/03-design-principles.md)
- [個人設計原則](06-development-process/04-personal-guidelines.md)
- [AI設計レビュー](06-development-process/05-ai-design-review.md)
- [大規模開発テクニック](07-team-development/05-large-scale-techniques.md)
- [design.mdの作成](14-spec-driven/03-design-spec.md)

## タグを付けるとき

1. 難しさのタグを1つ付ける
2. 話題のタグを1〜2個付ける。できるだけ、上にあるものを使う
3. 文書の最後に `**タグ** #中級者 #テスト` の形で書く
4. このページにも追加する

---

**関連ドキュメント:**
- [目次](TABLE_OF_CONTENTS.md) - すべての文書の一覧
- [索引](INDEX.md) - 言葉から探す
- [README](../README.md) - この教材の入口
