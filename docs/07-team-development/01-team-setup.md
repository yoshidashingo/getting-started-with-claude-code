# チーム開発セットアップ

チームでClaude Codeを使うときに、最初にそろえるものを決めます。全部を一度に標準化する必要はありません。**動かし方・規約・権限**の3つから始めます。

## 概要

| そろえるもの | 置き場所 | 効果 |
|---|---|---|
| 動かし方（Node.jsの版、コマンド） | `package.json`、`.nvmrc` | 「自分のPCでは動く」を減らす |
| 規約と構成の説明 | `CLAUDE.md` | Claudeにも新しいメンバーにも同じ説明が届く |
| 許可する操作 | `.claude/settings.json` | 確認の手間と、危険な操作を減らす |
| コードの整形 | Prettier、ESLintの設定 | 見た目の違いによる差分を減らす |

これらは**プロジェクトのリポジトリ**に置きます。設定だけを別のリポジトリに分けてコピーする方法は、更新の漏れと上書きが起きやすいため、最初は勧めません。

## ステップ1: 動かし方をそろえる

使うNode.jsの版を決め、ファイルに書きます。

```bash
echo "24" > .nvmrc
npm pkg set engines.node=">=24"
```

`package-lock.json` もGitに入れ、メンバーは `npm ci` で同じ版を入れます。

`package.json` に、確認用のコマンドをそろえます。実在する道具に合わせてください。

```json
{
  "scripts": {
    "dev": "vite",
    "build": "tsc -b && vite build",
    "lint": "eslint .",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "test": "vitest",
    "check": "npm run lint && npm run format:check && npm test -- --run && npm run build"
  }
}
```

ライブラリの版を記事から書き写すと古くなります。新しく作るときは `npm create vite@latest` のような公式の作成コマンドを使い、作られた `package-lock.json` をチームの基準にします。

## ステップ2: CLAUDE.mdを作る

プロジェクトのフォルダで `/init` を実行し、下書きをチームで直します。

```markdown
# 予約管理アプリ

## コマンド
- 開発: `npm run dev`
- 変更後の確認: `npm run check`

## 構成
- `src/features/` 機能ごとの画面と処理
- `src/shared/` 2つ以上の機能で使うもの

## 約束
- 日時はUTCで保存し、表示するときに日本時間へ変える
- 新しいライブラリを入れる前に、理由を説明して確認を取る
- 仕様が曖昧なら、推測で実装せず質問する
```

「きれいなコードを書く」のような言葉は、人によって受け取り方が違います。確かめられる形で書きます。整形の規則は、文章ではなくPrettierやESLintに任せます。

`CLAUDE.md` もコードと同じようにプルリクエストで変更します。Claudeが同じ間違いを2回したら、追記を検討する合図です。

## ステップ3: 権限をそろえる

`.claude/settings.json` に、チームで共有する権限を書きます。

```json
{
  "$schema": "https://json.schemastore.org/claude-code-settings.json",
  "permissions": {
    "allow": ["Bash(npm run check)", "Bash(npm run lint)", "Bash(npm test *)"],
    "ask": ["Bash(git push *)"],
    "deny": ["Read(./.env)", "Read(./.env.*)"]
  }
}
```

個人の設定は `.claude/settings.local.json` に書き、`.gitignore` に追加します。守れる範囲は[設定ファイル詳細](../12-configuration.md#守れる範囲を知っておく)を読んでください。

## ステップ4: エディタの設定をそろえる

`.editorconfig` は、多くのエディタが対応しています。

```ini
root = true

[*]
charset = utf-8
end_of_line = lf
insert_final_newline = true
indent_style = space
indent_size = 2
trim_trailing_whitespace = true

[*.md]
trim_trailing_whitespace = false
```

VS Codeを使うチームは `.vscode/settings.json` も共有できます。

```json
{
  "editor.formatOnSave": true,
  "editor.defaultFormatter": "esbenp.prettier-vscode",
  "editor.codeActionsOnSave": {
    "source.fixAll.eslint": "explicit"
  }
}
```

## ステップ5: コミット前に確認する

`package.json` に `pre-commit` と書くだけでは、Gitのコミット時に実行されません。Huskyなどを使います。

```bash
npm install -D husky lint-staged
npx husky init
```

作られた `.husky/pre-commit` の中身を、次の1行に置き換えます。

```sh
npx lint-staged
```

`package.json` に対象を書きます。

```json
{
  "lint-staged": {
    "*.{ts,tsx}": ["eslint --fix", "prettier --write"],
    "*.{json,md,css}": "prettier --write"
  }
}
```

コミット前の確認は省略できてしまいます。最後の確認は[CI](../06-development-process/09-build-automation.md)で行います。

## よく使う依頼を共有する

同じ依頼文を何度も使うなら、スキルとして保存します。`.claude/skills/review-checklist/SKILL.md` の例です。

```markdown
---
name: review-checklist
description: チームの観点で、mainとの差分を確認する
---

mainブランチとの差分を読み、次の順に確認してください。ファイルは変更しません。

1. 仕様と違う動作になる入力
2. エラーが起きたときに、利用者が次に何をすればよいか分かるか
3. 追加したテストが、変更した動作を確かめているか

問題ごとに、ファイルと行、起こること、直し方を示してください。
```

チームのだれもが `/review-checklist` で呼び出せます。`.claude/templates/` のような独自の場所に置いたファイルは、自動では読み込まれません。

## 新しいメンバーの最初の日

1. リポジトリを取得し、`npm ci` と `npm run check` が成功することを確かめる
2. `CLAUDE.md` を読む。分からない言葉があれば、そこが直すべき箇所
3. Claude Codeで「このプロジェクトの構成と、変更してから公開するまでの流れを説明して」と頼み、`CLAUDE.md` と見比べる
4. 小さな修正を1つ選び、プルリクエストまで進める

詰まった点は、本人がその場でドキュメントを直すと、次の人が同じところで止まりません。

## うまくいかないとき

| 症状 | 確認すること |
|---|---|
| 人によって整形の結果が違う | PrettierがdevDependenciesに入っているか。エディタ側の別の整形機能が動いていないか |
| Claudeが規約を守らない | `/context all` に `CLAUDE.md` が出ているか。書き方が具体的か |
| 権限が反映されない | `/status` で読み込まれた設定を確かめる |

## 次のステップ

1. **[共有環境管理](02-shared-environment.md)** - 秘密情報、MCP、コンテナ
2. **[共有コンテキスト管理](03-shared-context.md)** - 決めたことの残し方
3. **[GitHub連携](04-github-integration.md)** - プルリクエストの流れ

---

**関連ドキュメント:**
- [チーム開発概要](README.md) - チーム開発の全体像
- [設計原則管理](../06-development-process/03-design-principles.md) - 設計原則の詳細

**タグ** #中級者 #チーム開発
