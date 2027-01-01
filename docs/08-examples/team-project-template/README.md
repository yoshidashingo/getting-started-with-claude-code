# チーム開発プロジェクトの設計例

フロントエンド、バックエンド、共有コードを1つのリポジトリで扱うときの構成例です。

> **動かせるファイル一式は含みません。** 自分のプロジェクトを作るときに、Claude Codeへ渡す条件の見本として使ってください。動くサンプルは[simple-webapp](../simple-webapp/README.md)にあります。

## 向いている場面

- 画面とAPIを、同じチームが一緒に変更する
- 画面とAPIで、同じ型や検証の規則を使いたい

画面だけのアプリや、1人で作る小さなアプリには必要ありません。

## 構成

```
my-team-app/
├── package.json              # 全体のコマンドとworkspacesの設定
├── package-lock.json         # ここに1つだけ置く
├── .nvmrc
├── CLAUDE.md
├── compose.yaml              # 開発用のデータベース
├── .env.example
├── .claude/
│   ├── settings.json         # 共有する権限
│   └── rules/
│       └── api.md            # apps/api だけの規約
├── .github/workflows/ci.yml
├── apps/
│   ├── web/                  # 画面
│   └── api/                  # API
└── packages/
    └── shared/               # 両方で使う型と検証
```

### 一番上のpackage.json

npm workspacesを使うと、`npm ci` を1回実行するだけで全体の準備ができます。

```json
{
  "name": "my-team-app",
  "private": true,
  "engines": { "node": ">=24" },
  "workspaces": ["packages/*", "apps/*"],
  "scripts": {
    "lint": "npm run lint --workspaces --if-present",
    "test": "npm test --workspaces --if-present",
    "build": "npm run build --workspaces --if-present",
    "check": "npm run lint && npm run build && npm test"
  }
}
```

- `packages/*` を先に書くと、共有コードから順にビルドされます
- 各パッケージの `test` は、`vitest run` のように1回で終わるコマンドにします
- 1つだけ動かすときは `npm run dev --workspace apps/web` と書きます

### 守る約束

| 約束 | 理由 |
|---|---|
| `apps/web` から `apps/api` を直接読み込まない | サーバーの処理や秘密情報が、画面のコードに混ざるのを防ぐ |
| `packages/shared` には、両方で使うものだけを置く | 何でも入る場所にしない |
| 入力の検証は、画面だけでなくAPIでも行う | 画面を通さずに送られる場合がある |
| 秘密情報は `apps/api` だけで読む | 画面のコードは、だれでも中身を見られる |

## Claude Codeで作る

空のフォルダでGitを始め、手動モードで進めます。

### 1. 計画する

```
次の条件で、チーム開発用のリポジトリを作る計画を立ててください。まだファイルは作らないでください。

- npm workspaces。apps/web（React + Vite）、apps/api（Node.js）、packages/shared（TypeScript）
- 開発用のPostgreSQLは compose.yaml。ポートは 127.0.0.1 だけに公開する
- 最初に作る機能は「お知らせの一覧を表示する」だけ
- 使うライブラリは、現在の公式ドキュメントで版と作成方法を確かめる

作るファイルの一覧、順番、それぞれの確かめ方を示してください。
決めないと進めないことがあれば質問してください。
```

### 2. 1つずつ作る

次の順で進めると、問題の場所が分かりやすくなります。1つ終わるたびに確かめ、コミットします。

1. 一番上の `package.json` と `packages/shared`
2. `apps/api`: 固定のお知らせを返す。テストを付ける
3. `apps/web`: お知らせを表示する。読み込み中、0件、失敗の表示も作る
4. データベースにつなぐ
5. CIを作る。手元と同じ `npm run check` を実行する

### 3. 別のフォルダで確かめる

作った人のPCだけで動く状態を防ぎます。変更をコミットしてから、作ったリポジトリの一番上のフォルダで実行します。コミットしていないファイルはコピーされません。

```bash
git clone . /tmp/my-team-app-check
cd /tmp/my-team-app-check
npm ci
npm run check
```

## 増やすのは必要になってから

次のものは、最初から入れると管理の手間が先に増えます。

- 監視やログの専用の仕組み
- Kubernetes
- サービスの分割
- 独自の同期スクリプト

## 各部分の作り方

| 知りたいこと | 参照先 |
|---|---|
| `CLAUDE.md`、権限、コミット前の確認 | [チーム開発セットアップ](../../07-team-development/01-team-setup.md) |
| 秘密情報、Docker、MCP | [共有環境管理](../../07-team-development/02-shared-environment.md) |
| PRとレビュー | [GitHub連携](../../07-team-development/04-github-integration.md) |
| CIとデプロイ | [ビルド自動化](../../06-development-process/09-build-automation.md) |

---

**ナビゲーション:**
- ⬅️ 前へ: [簡単なWebアプリ](../simple-webapp/README.md)
- ➡️ 次へ: [トラブルシューティング](../../09-troubleshooting.md)

**関連ドキュメント:**
- [チーム開発](../../07-team-development/README.md)
- [大規模開発テクニック](../../07-team-development/05-large-scale-techniques.md)

**タグ** #中級者 #チーム開発 #設計例
