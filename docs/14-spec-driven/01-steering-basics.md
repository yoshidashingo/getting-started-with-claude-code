# .kiroの基礎

`.kiro/` の2つのフォルダの役割と、Claude Codeに読み込ませる方法を説明します。

## steeringとspecsの違い

| | `steering/` | `specs/` |
|---|---|---|
| 内容 | プロジェクト全体の前提 | 1つの機能の仕様 |
| 変わる頻度 | あまり変わらない | 機能ごとに増える |
| 例 | 「日時はUTCで保存する」 | 「タスクに期限を付けられる」 |

## steeringを書く

3つのファイルに分けます。どれも1画面に収まる長さで十分です。

### product.md: だれの、何のためのものか

```markdown
# プロダクト

## 目的
1人で使うTodoアプリ。登録なしで、開いたらすぐ使える。

## 使う人
毎日5〜20件の用事を書き出す人。スマートフォンでも使う。

## やらないこと
- 複数人での共有
- 通知の送信
```

「やらないこと」を書くと、Claudeが頼んでいない機能を足すのを防げます。

### tech.md: 使う技術とコマンド

```markdown
# 技術

- React、TypeScript、Vite
- 保存先はブラウザのlocalStorage。サーバーはない
- テストはVitestとTesting Library

## 変更後の確認
`npm run lint`、`npm test -- --run`、`npm run build`
```

版の番号は `package.json` にあるので、書かなくて構いません。

### structure.md: ファイルの置き方

```markdown
# 構成

- `src/App.tsx` 画面と状態
- `src/todo.ts` 型、保存と読み込み、絞り込み。localStorageはここだけで使う
- テストは対象のファイルの隣に `名前.test.ts` で置く
```

## Claude Codeに読み込ませる

Claude Codeは、`.kiro/` を自動では読みません。`CLAUDE.md` に次のように書くと、起動時に読み込まれます。

```markdown
# Todoアプリ

@.kiro/steering/product.md
@.kiro/steering/tech.md
@.kiro/steering/structure.md

機能を変更するときは、先に `.kiro/specs/` の該当する仕様を読む。
```

- `@` は、コードブロックの外に書きます
- 起動してから `/context all` で、読み込まれたことを確かめます
- `specs/` は量が増えるので、`@` で常に読み込まず、必要なときにプロンプトで指定します

```
@.kiro/specs/due-date/requirements.md を読み、分からない点を質問してください。
```

すでに `CLAUDE.md` に同じ内容を書いているなら、`steering/` に分ける必要はありません。**同じことを2か所に書かない**のが大切です。

## 始める

```bash
mkdir -p .kiro/steering .kiro/specs/due-date
```

```
このプロジェクトのコードと package.json を読み、
.kiro/steering/ に product.md、tech.md、structure.md を下書きしてください。

- それぞれ20行以内
- コードから確かめられないことは推測で書かず「要確認」と書く
```

できた下書きの「要確認」を埋め、間違いを直します。

## よくある失敗

| 失敗 | 直し方 |
|---|---|
| 理想を書いてしまい、実際のコードと違う | 今の状態を書く。変えたいことはタスクにする |
| 長すぎて守られない | コードを見れば分かることを消す |
| 更新されない | 技術や構成を変えるプルリクエストで、一緒に直す |
| 秘密情報を書いてしまう | 変数の名前だけを書く |

---

**ナビゲーション:**
- ⬅️ 前へ: [スペック駆動開発の概要](README.md)
- ➡️ 次へ: [requirements.mdの作成](02-requirements-spec.md)

**関連ドキュメント:**
- [メモリ管理](../02-features/memory-management.md) - `CLAUDE.md` の詳しい使い方
- [共有コンテキスト管理](../07-team-development/03-shared-context.md) - 決めたことの残し方

**タグ** #中級者 #スペック駆動開発
