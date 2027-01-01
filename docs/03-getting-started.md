# セットアップガイド

ターミナルでClaude Codeを使う方は、まず以下の手順でログインし、ファイルの読み取りを試します。アプリから直接APIを呼びたい方には最後に別の演習があります。

## Claude Codeを起動する

### 1. ネイティブ版をインストールする

[公式のセットアップ手順](https://code.claude.com/docs/en/setup)で対応OSとコマンドの配布元を確認し、自分の環境のコマンドだけを実行してください。組織で管理されたPCでは指定の導入手順を優先します。

macOS、Linux、WSL のターミナル

```sh
curl -fsSL https://claude.ai/install.sh | bash
```

Windows の PowerShell

```powershell
irm https://claude.ai/install.ps1 | iex
```

ターミナルを開き直して `claude --version` でバージョンを確認します。見つからないときは[インストールとログインのトラブルシューティング](https://code.claude.com/docs/en/troubleshoot-install)で PATH を確認します。ネイティブ版の起動に Node.js は不要です。

### 2. 練習用フォルダでログインする

自分で管理する場所に新しい空のフォルダを用意します。同名のフォルダがあれば別名にしてください。

```sh
mkdir claude-first-read
```

作成に失敗したらここで止めます。成功したらエディタでその新しいフォルダに `note.txt` を作り、`Blue notebook` と入力して保存します。そのフォルダ内でターミナルを開き、`claude` を実行します。自分で作ったフォルダか確かめてから信頼の確認に答えます。初回はブラウザの案内に従い、Claude Codeを利用できる個人プランや組織アカウントでログインします。組織の認証方法は[公式の認証ガイド](https://code.claude.com/docs/en/authentication)で確認してください。APIキーの利用を求められたら、契約と課金先を確認してから選びます。プランでログインするために独自のAPIキーを作る必要はありません。

### 3. 読み取りだけ試す

次の一文を入力します。応答には契約の利用枠を使います。

> note.txt を読み、書いてある英単語を順に答えてください。ファイルの作成・編集やシェルコマンドの実行はしないでください。

「Blue notebook」と答え、ファイルの内容が変わっていないことをエディタで確かめます。編集や外部送信の許可を求められたら断り、対象フォルダを見直します。`/exit` で終了します。

ここまでで[次のチュートリアル](04-quick-tutorial.md)に進めます。Webアプリを動かす段階で [Node.jsのLTS版](https://nodejs.org/) と Git を用意してください。

## 任意演習　アプリからMessages APIを呼び出す

コードからAPIを利用する場合は別途APIの認証と従量課金が関係します。Claude Codeのログインとは別に扱いましょう。

Webで読んでいる場合は、Gitを用意して空の作業場所で `git clone https://github.com/yoshidashingo/getting-started-with-claude-code.git` を実行し、`cd getting-started-with-claude-code` で教材ルートへ移動します。

まず Node.js 22 以降で教材のルートから次を実行します。テストは模擬応答を使い、実キーも課金も必要ありません。

```sh
node --test docs/08-examples/messages/request.test.mjs
```

[リクエストの実装](08-examples/messages/request.mjs)と[テスト](08-examples/messages/request.test.mjs)を照合してください。`anthropic-version` の行を外すと1件目が失敗します。戻して2件とも通ることを確認します。2件目は2025年7月21日に終了した旧教材のモデルを検出します。ほかのモデルの提供状況は自動判定しません。

実際に送る場合は[提供中のモデル](https://platform.claude.com/docs/en/about-claude/models/overview)と[終了予定](https://platform.claude.com/docs/en/about-claude/model-deprecations)を確認し、自分の契約で使えるモデルIDを `ANTHROPIC_MODEL`、APIキーを `ANTHROPIC_API_KEY` としてシークレット管理機能から対象プロセスだけに渡します。キーを会話、ソース、コマンド履歴、画面出力に残さないでください。次のコマンドは固定した挨拶の依頼を1回送信します。

```sh
node --input-type=module -e "import { ask } from './docs/08-examples/messages/request.mjs'; console.log(await ask({model:process.env.ANTHROPIC_MODEL, apiKey:process.env.ANTHROPIC_API_KEY}))"
```

401なら認証設定、404ならモデルIDと利用権限、429なら利用上限を確認し、原因が分かるまで再送を止めます。[Messages APIの仕様](https://platform.claude.com/docs/en/api/messages/create)も参照してください。

## 次のステップ

セットアップが完了したら、次の学習ステップに進みましょう：

### 初心者向け
1. **[簡単なアプリ作成](04-quick-tutorial.md)** - 実践的なチュートリアル
2. **[機能概要](02-features/README.md)** - Claude Codeの全機能を把握
3. **[チャットインターフェース](02-features/chat-interface.md)** - 効果的な対話方法

### 経験者向け
1. **[プロジェクトコンテキスト](02-features/project-context.md)** - 大規模プロジェクト対応
2. **[外部ツール連携](02-features/integration-tools.md)** - 開発ツールとの統合
3. **[体系的な開発プロセス](06-development-process/README.md)** - 本格的な開発手法

## サポート

問題が解決しない場合は、以下のリソースを活用してください：

- **公式ドキュメント**: [Claude Code Docs](https://code.claude.com/docs/en/overview)
- **コミュニティフォーラム**: [Claude Community](https://community.claude.ai)
- **GitHub Issues**: [Claude Code Issues](https://github.com/anthropic/claude-code/issues)
- **サポートチケット**: [Contact Support](https://support.claude.ai)

---

**ナビゲーション:**
- ⬅️ 前へ: [基本概念](01-basic-concepts.md) - Claude Codeの基礎理解
- ➡️ 次へ: [簡単なアプリ作成](04-quick-tutorial.md) - 実践的なチュートリアル

**関連ドキュメント:**
- [機能概要](02-features/README.md) - Claude Codeの全機能
- [テスト基礎](05-testing-basics.md) - 自動テスト入門
- [トラブルシューティング](09-troubleshooting.md) - 詳細な問題解決ガイド