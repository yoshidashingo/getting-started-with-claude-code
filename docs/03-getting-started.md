# セットアップガイド

ターミナルでClaude Codeを使う方は、まず以下の手順でログインし、ファイルの読み取りを試します。アプリから直接APIを呼びたい方には[別の演習](08-examples/01-messages.md)があります。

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

画面の下に現在のモードが表示されます。環境によっては、自動（auto mode on）で始まります。自動では、**このフォルダの中のファイルは、確認が出ないまま編集されます**。

最初は `Shift+Tab` を押し、手動（manual mode on）に切り替えてください。ファイルの編集や、ほとんどのコマンドの前に確認が出るようになります。2つのモードの違いは、[次のチュートリアル](04-quick-tutorial.md#手動モードに切り替える)で説明します。

次の一文を入力します。応答には契約の利用枠を使います。

> note.txt を読み、書いてある英単語を順に答えてください。ファイルの作成・編集やシェルコマンドの実行はしないでください。

「Blue notebook」と答え、ファイルの内容が変わっていないことをエディタで確かめます。編集や外部送信の許可を求められたら断り、対象フォルダを見直します。`/exit` で終了します。

ここまでで[次のチュートリアル](04-quick-tutorial.md)に進めます。Webアプリを動かす段階で [Node.jsのLTS版](https://nodejs.org/) と Git を用意してください。

自分のアプリからAPIを直接利用する場合は[任意演習　Messages API](08-examples/01-messages.md)へ進みます。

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
- **GitHub Issues**: [Claude Code Issues](https://github.com/anthropics/claude-code/issues)
- **サポートチケット**: [Contact Support](https://support.claude.com)

---

**ナビゲーション:**
- ⬅️ 前へ: [基本概念](01-basic-concepts.md) - Claude Codeの基礎理解
- ➡️ 次へ: [簡単なアプリ作成](04-quick-tutorial.md) - 実践的なチュートリアル

**関連ドキュメント:**
- [機能概要](02-features/README.md) - Claude Codeの全機能
- [テスト基礎](05-testing-basics.md) - 自動テスト入門
- [トラブルシューティング](09-troubleshooting.md) - 詳細な問題解決ガイド

**タグ** #初心者 #セットアップ
