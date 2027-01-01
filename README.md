# Claude Code 初心者ガイド

Claude Codeを初めて使う人のための、日本語の教材です。インストールから、アプリ作り、テスト、チームでの使い方までを、手を動かしながら学べます。

## Claude Codeとは

Anthropicが提供する、AIを使った開発ツールです。日本語で頼むと、プロジェクトのファイルを読み、コードを書き換え、コマンドを実行します。

できたものが正しいとは限りません。この教材では、**頼み方と同じくらい、確かめ方を大切にします**。

## はじめる

1. [セットアップガイド](docs/03-getting-started.md)に沿ってインストールする
2. [簡単なアプリ作成](docs/04-quick-tutorial.md)で、Todoアプリを作る
3. [機能概要](docs/02-features/README.md)で、ほかにできることを知る

必要なもの:

- macOS、Windows、Linuxのどれか
- Claudeの有料プラン、またはAPIの利用契約
- アプリ作りに進むときは、Node.js 24とGit

プログラミングの経験は、少しあると進めやすくなります。

## 読む順番

### 初めて使う

1. [基本概念](docs/01-basic-concepts.md)
2. [セットアップガイド](docs/03-getting-started.md)
3. [簡単なアプリ作成](docs/04-quick-tutorial.md)
4. [チャットインターフェース](docs/02-features/chat-interface.md)
5. [メモリ管理](docs/02-features/memory-management.md)

### 自分の開発で使う

1. [テスト基礎](docs/05-testing-basics.md)
2. [簡単なWebアプリ](docs/08-examples/simple-webapp/README.md)
3. [開発プロセス概要](docs/06-development-process/README.md)
4. [コードレビュー](docs/02-features/code-review.md)
5. [スペック駆動開発の概要](docs/14-spec-driven/README.md)

### チームで使う

1. [チーム環境構築](docs/07-team-development/01-team-setup.md)
2. [共有環境管理](docs/07-team-development/02-shared-environment.md)
3. [GitHub連携](docs/07-team-development/04-github-integration.md)
4. [エコシステム概要](docs/13-ecosystem/README.md)

## 目次

### はじめに

- [基本概念](docs/01-basic-concepts.md) - できることと、用語
- [セットアップガイド](docs/03-getting-started.md) - インストールと最初の起動
- [簡単なアプリ作成](docs/04-quick-tutorial.md) - Todoアプリを作る
- [テスト基礎](docs/05-testing-basics.md) - 単体、画面、ブラウザのテスト

### 機能

- [機能概要](docs/02-features/README.md) - 機能の一覧と学ぶ順番
- [チャットインターフェース](docs/02-features/chat-interface.md) - 伝わる頼み方
- [コード生成](docs/02-features/code-generation.md) - 新しいコードを作る
- [ファイル編集](docs/02-features/file-editing.md) - 今あるコードを直す
- [プロジェクトコンテキスト](docs/02-features/project-context.md) - プロジェクトを理解してもらう
- [デバッグサポート](docs/02-features/debugging-support.md) - エラーの原因を探す
- [コードレビュー](docs/02-features/code-review.md) - 差分を見直す
- [外部ツール連携](docs/02-features/integration-tools.md) - Git、CI、テスト
- [スラッシュコマンド](docs/02-features/slash-commands.md) - `/` で始まる命令
- [セッション管理](docs/02-features/session-management.md) - 会話の中断、再開、整理
- [メモリ管理](docs/02-features/memory-management.md) - `CLAUDE.md` と自動メモリ
- [拡張思考](docs/02-features/extended-thinking.md) - 難しい問題を考えさせる

### 開発プロセス

- [開発プロセス概要](docs/06-development-process/README.md) - 要件からリリースまで
- [AIと要件定義](docs/06-development-process/01-requirements-with-ai.md) - 決めることを引き出す
- [AIと設計](docs/06-development-process/02-design-with-ai.md) - 設計の案を比べる
- [設計原則管理](docs/06-development-process/03-design-principles.md) - `CLAUDE.md` に約束を書く
- [個人設計原則](docs/06-development-process/04-personal-guidelines.md) - 自分用の指示
- [AI設計レビュー](docs/06-development-process/05-ai-design-review.md) - 設計の問題を探す
- [単体テスト](docs/06-development-process/06-unit-testing.md) - 関数と部品を確かめる
- [結合テスト](docs/06-development-process/07-integration-testing.md) - つながりを確かめる
- [E2Eテスト](docs/06-development-process/08-e2e-testing.md) - 利用者の操作を確かめる
- [ビルド自動化](docs/06-development-process/09-build-automation.md) - CIとデプロイ

### チーム開発

- [チーム開発概要](docs/07-team-development/README.md) - チームで使うときの全体像
- [チーム環境構築](docs/07-team-development/01-team-setup.md) - 設定をそろえる
- [共有環境管理](docs/07-team-development/02-shared-environment.md) - 秘密情報とMCP
- [共有コンテキスト管理](docs/07-team-development/03-shared-context.md) - 決めたことを残す
- [GitHub連携](docs/07-team-development/04-github-integration.md) - Issue、PR、Actions
- [大規模開発テクニック](docs/07-team-development/05-large-scale-techniques.md) - 人とコードが増えたときの進め方

### サンプル

- [サンプル概要](docs/08-examples/README.md) - サンプルの一覧
- [簡単なWebアプリ](docs/08-examples/simple-webapp/README.md) - Reactのユーザー管理アプリ
- [Webアプリの開発ガイド](docs/08-examples/simple-webapp/DEVELOPMENT.md) - コードの構成と変更のしかた
- [Messages APIの呼び出し](docs/08-examples/01-messages.md) - 模擬テストと実際の送信（任意）
- [チーム開発の設計例](docs/08-examples/team-project-template/README.md) - 構成案。動くファイルは含まない

### 困ったときと設定

- [トラブルシューティング](docs/09-troubleshooting.md) - よくある問題と直し方
- [上級者向けトピック](docs/10-advanced-topics.md) - 長い作業、同時進行、自動実行
- [IDE統合](docs/11-ide-integration.md) - VS CodeとJetBrains
- [設定ファイル詳細](docs/12-configuration.md) - 権限と環境変数

### エコシステム

- [エコシステム概要](docs/13-ecosystem/README.md) - どの仕組みを選ぶか
- [MCP基礎](docs/13-ecosystem/01-mcp-basics.md) - 外部のサービスとつなぐ仕組み
- [MCPサーバーの活用](docs/13-ecosystem/02-mcp-servers.md) - 公開されているサーバーを使う
- [MCPサーバーの自作](docs/13-ecosystem/03-mcp-custom.md) - 小さなサーバーを作る
- [スキル基礎](docs/13-ecosystem/04-skills-basics.md) - 手順を再利用する
- [スキルの自作](docs/13-ecosystem/05-skills-custom.md) - 引数、補助ファイル、共有
- [フック基礎](docs/13-ecosystem/06-hooks-basics.md) - 決まったときに自動で動かす
- [フック実践](docs/13-ecosystem/07-hooks-practice.md) - 整形、保護、テストの例
- [サブエージェント](docs/13-ecosystem/08-subagents.md) - 別の会話に任せる
- [プラグイン](docs/13-ecosystem/09-plugins.md) - まとめて配る

### スペック駆動開発

- [スペック駆動開発の概要](docs/14-spec-driven/README.md) - 仕様を残して進める
- [.kiroの基礎](docs/14-spec-driven/01-steering-basics.md) - 置き場所と読み込ませ方
- [requirements.mdの作成](docs/14-spec-driven/02-requirements-spec.md) - 受け入れ基準を書く
- [design.mdの作成](docs/14-spec-driven/03-design-spec.md) - 変えにくいことを決める
- [tasks.mdの活用](docs/14-spec-driven/04-tasks-spec.md) - 確かめられる大きさに分ける
- [AIとの協働ワークフロー](docs/14-spec-driven/05-ai-workflow.md) - 期限機能を最初から最後まで作る
- [変更の独立評価](docs/14-spec-driven/06-change-review.md) - 「できた」を別の目で確かめる演習

言葉から探すときは[索引](docs/INDEX.md)、難しさから探すときは[タグ](docs/TAGS.md)を使ってください。

## 内容の新しさ

Claude Codeは頻繁に更新されます。主な機能と設定は、2027年1月1日に公式の情報と照らして見直しました。画面や動作が違うときは、[公式ドキュメント](https://code.claude.com/docs/en/overview)を優先してください。

この教材は個人が作成したもので、Anthropicの公式の資料ではありません。

## 貢献について

誤りの報告や改善の提案は、[貢献ガイド](CONTRIBUTING.md)を見てください。

## ライセンス

このドキュメントは[MITライセンス](LICENSE)の下で公開されています。
