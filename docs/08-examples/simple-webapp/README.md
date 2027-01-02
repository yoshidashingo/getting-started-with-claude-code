# 簡単なWebアプリケーション

React + TypeScriptで作られた、ユーザー管理のWebアプリケーションです。すでに動いているアプリを読み、Claude Codeで変更を加える[演習](#演習-既存のアプリに並べ替えを足す)に使います。

## 📋 プロジェクト概要

### 🎯 機能
- ✅ ユーザー一覧表示
- ✅ ユーザー追加・編集・削除（CRUD操作）
- ✅ リアルタイム検索・フィルタリング
- ✅ ローカルストレージでのデータ永続化
- ✅ レスポンシブデザイン（モバイル・タブレット・デスクトップ対応）
- ✅ ダークモード対応
- ✅ アクセシビリティへの配慮（ラベル、キーボード操作、コントラスト。WCAG適合の監査は受けていません）
- ✅ エラーハンドリングとローディング状態
- ✅ パフォーマンス最適化

### 🛠️ 技術スタック
- **フロントエンド**: React 18 + TypeScript 5.2+
- **ビルドツール**: Vite 8
- **スタイリング**: CSS Modules + CSS Variables
- **状態管理**: React Hooks（useState, useEffect, useCallback, useMemo）
- **データ永続化**: Browser LocalStorage API
- **開発ツール**: ESLint, Prettier, TypeScript Compiler

### 🎓 学習目標
- 自分が書いていないコードを読み、説明の根拠を確かめる
- 影響を調べてから変更し、前からの動きと保存済みのデータが壊れていないことを確かめる
- TypeScriptの実践的な使用方法
- モダンなコンポーネント設計パターン
- カスタムフックによる状態管理
- アクセシビリティとパフォーマンスのベストプラクティス

## 🖼️ 完成イメージ

```
┌─────────────────────────────────────────────────────────┐
│ ユーザー管理システム                                      │
│ Claude Codeで作成したシンプルなWebアプリケーション          │
├─────────────────────────────────────────────────────────┤
│ 新しいユーザーを追加                                      │
│ ┌─────────────────┐ ┌─────────────────┐ ┌──────┐        │
│ │ ユーザー名       │ │ メールアドレス   │ │ 追加 │        │
│ └─────────────────┘ └─────────────────┘ └──────┘        │
├─────────────────────────────────────────────────────────┤
│ 統計情報: 👥 3 ユーザー                                   │
├─────────────────────────────────────────────────────────┤
│ ユーザー検索                                              │
│ 🔍 ┌─────────────────────────────────┐ 3 件 / 全 3 件    │
│    │ ユーザー名またはメールアドレス... │                   │
│    └─────────────────────────────────┘                   │
├─────────────────────────────────────────────────────────┤
│ ユーザー一覧                                              │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ John Doe                                  ✏️ 🗑️    │ │
│ │ john@example.com                                    │ │
│ │ 作成: 2時間前                                        │ │
│ └─────────────────────────────────────────────────────┘ │
│ ┌─────────────────────────────────────────────────────┐ │
│ │ Jane Smith                                ✏️ 🗑️    │ │
│ │ jane@example.com                                    │ │
│ │ 作成: 1日前                                          │ │
│ └─────────────────────────────────────────────────────┘ │
└─────────────────────────────────────────────────────────┘
```

## 🚀 クイックスタート

### 前提条件
- サポート中のLTS版のNode.js（24.15以降の24系、または26系。[リリース一覧](https://nodejs.org/en/about/previous-releases)）
- npm（Node.jsに付属）
- モダンなWebブラウザ（Chrome, Firefox, Safari, Edge）

### インストールと起動

```bash
# プロジェクトディレクトリに移動
cd docs/08-examples/simple-webapp

# 依存関係のインストール（package-lock.json のとおりに入れる）
npm ci

# 開発サーバーの起動
npm run dev

# ブラウザで http://localhost:3000 を開く
```

### ビルドとプレビュー

```bash
# プロダクション用ビルド
npm run build

# ビルド結果のプレビュー
npm run preview
```

## 📁 プロジェクト構造

```
src/
├── components/                 # Reactコンポーネント
│   ├── ErrorBoundary/         # エラーバウンダリ
│   ├── SearchBar/             # 検索バー
│   ├── UserCard/              # ユーザーカード
│   ├── UserForm/              # ユーザーフォーム
│   ├── UserList/              # ユーザーリスト
│   ├── UserStats/             # 統計情報
│   └── UserManagementApp/     # メインアプリ
├── hooks/                     # カスタムフック
│   └── useUsers.ts            # ユーザー管理
├── types/                     # TypeScript型定義
│   └── user.ts                # ユーザー関連の型
├── utils/                     # ユーティリティ関数
│   ├── storage.ts             # データ操作
│   └── validation.ts          # バリデーション
├── test/                      # テスト共通設定
├── App.tsx                    # アプリケーションルート
├── App.css                    # アプリケーションスタイル
├── index.css                  # グローバルスタイル・CSS変数
└── main.tsx                   # エントリーポイント
```

## 演習: 既存のアプリに並べ替えを足す

自分が書いていないコードを読み、今の動きを壊さずに機能を1つ足します。題材は「ユーザー一覧を名前順に並べ替える」です。このアプリはすでに動いているので、作り直しは頼みません。

始める前に、リポジトリを `git clone` した手元のコピーで練習用のブランチを作ります。`git status --short` に何か表示されたら、先にコミットするか、別の場所にクローンし直してください。

```bash
git status --short
git switch -c practice/sort-users
```

以下のコマンドは `docs/08-examples/simple-webapp` で実行します。[クイックスタート](#-クイックスタート)の `npm ci` を済ませておいてください。

### ステップ1: 読ませて、根拠を確かめる

このフォルダで `claude` を起動し、説明を頼みます。

```
このアプリを初めて読みます。まだ何も変更しないでください。

- 画面に一覧が出るまでに、データがどのファイルをどの順に通るか
- 一覧の並び順を決めている場所
- データを保存している場所と、保存の形式

それぞれに、根拠のファイル名と行番号を付けてください。
確かめていないことは「未確認」と書いてください。
```

説明のうち**2つを選び、示されたファイルを自分で開きます**。説明と行が合っているかを見ます。合わなければ、その行を示して聞き直します。

選ぶ場所に迷ったら、次の2つを確かめてください。

- 並び順は、`src/components/UserList/UserList.tsx` が作成日時の新しい順に決めている
- 保存は、`src/utils/storage.ts` が `userManagementApp_users` という名前で行っている

### ステップ2: 変更前の結果を控える

変更したあとに比べられるよう、今の結果をメモに残します。

```bash
npm test -- --run src
npm run build
npm run lint
```

テストの途中に `Error: boom` などの長いエラーが出ますが、エラー画面を試すテストがわざと起こしたものです。最後の `Test Files` と `Tests` の行を見てください。

| 確かめること | 変更前 | 変更後 |
|---|---|---|
| 成功したテストの数 / 失敗した数 | | |
| ビルド（成功・失敗） | | |
| リント（成功・失敗） | | |

**変更前から失敗しているものがあれば、ここで止まります。** 先に原因を調べないと、自分の変更で壊れたのか区別できません。

続いて、変更前のアプリで保存したデータを用意します。

1. `npm run dev` を実行し、`http://localhost:3000` を開く。前に登録したユーザーが残っている場合は、新しいブラウザプロファイルで開く
2. 「あおき」「さとう」の順に、架空のユーザーを2人追加する。メールアドレスは `sato@example.com` のような見本を使う
3. 一覧で「さとう」が上に出る（新しい順）ことを見る
4. ブラウザの開発者ツールのConsoleで次を実行し、表示された文字をメモに貼る

```js
localStorage.getItem('userManagementApp_users')
```

このデータはステップ5で使います。ブラウザのデータは消さないでください。

### ステップ3: 変えないものと対象外を書く

頼む前に、自分で決めます。次は例です。

| 決めること | 例 |
|---|---|
| やりたいこと | 一覧を「新しい順」と「名前順」で切り替えられる |
| 終わりの条件 | 名前順を選ぶと「あおき」「さとう」の順に並ぶ |
| 変えないもの | 最初の並び順（新しい順）、検索、保存の形式とキー名、既存のテスト |
| 対象外 | 選んだ並び順の保存、漢字を読みの順に並べること |

漢字を対象外にしたのは、名前の文字だけでは読みが分からないためです。読みの順に並べるには、ふりがなの項目を足す必要があります。

### ステップ4: 影響を挙げさせてから、実装する

まず、調べるところまでを頼みます。

```
ユーザー一覧を「新しい順」と「名前順」で切り替えられるようにしたいです。
まだ変更しないでください。

- 変えないもの: 最初の並び順（新しい順）、検索、保存の形式とキー名、既存のテスト
- 対象外: 選んだ並び順の保存、漢字を読みの順に並べること

次を教えてください。
1. 変更するファイルと、その理由
2. 変更しないが、影響を受けるかもしれないファイルと、その確かめ方
3. 使えそうな既存の関数と、今どこから呼ばれているか
4. 決まっていないこと
```

答えを読み、次を確かめます。

- `UserList.tsx` が挙がっているか。一覧は表示の直前にここで並べ直されるので、手前の `useUsers.ts` で並べ替えても画面は変わりません
- `storage.ts` の `sortUsers` に気付いているか。テスト付きの関数がすでにあり、画面からはまだ使われていません
- 保存の処理を変える案になっていないか。表示の順番を変えるだけなら、保存には触れません

納得したら実装を頼みます。

```
挙げたファイルだけを変更して、実装してください。ほかのファイルが必要になったら、変更する前に理由を教えてください。

- 先に、新しい順と名前順を確かめるテストを追加し、失敗することを見せる
- 実装後に npm test -- --run src と npm run build と npm run lint を実行し、結果を見せる
- 既存のテストは変更しない
```

### ステップ5: 新しい動きと、前からの動きを確かめる

まず差分を読みます。

```bash
git status --short
git diff HEAD
```

`git diff HEAD` には、`git add` していない新しいファイルの中身は出ません。`??` が付いたファイルは、エディタで開いて読みます。ステップ4で挙がらなかったファイルが変わっていたら、理由を聞きます。

次に、ステップ2と同じ3つのコマンドを自分で実行し、表の「変更後」を埋めます。失敗は0件のまま、成功したテストの数は追加した分だけ増えるはずです。減っていたら、テストが消されていないかを差分で確かめます。

最後に、ステップ2と**同じブラウザ、同じURL**で画面を再読み込みします。ポート番号が違うと、別の保存場所になり、データが消えたように見えます。

| 操作 | 期待する結果 | 種類 |
|---|---|---|
| 再読み込みする | 変更前に追加した2人が、新しい順で出る | 保存済みのデータ |
| 名前順を選ぶ | 「あおき」「さとう」の順になる | 新しい動き |
| 新しい順に戻す | 「さとう」「あおき」の順に戻る | 新しい動き |
| Consoleで `localStorage.getItem('userManagementApp_users')` を実行する | ステップ2のメモと同じ | 保存済みのデータ |
| 「さとう」を検索する | 1人だけ出る | 前からの動き |
| 名前を編集し、再読み込みする | 編集した名前が残る | 前からの動き |

このアプリには、もっと古い形式の保存データもあります。それを読めることは、既存のテストで確かめられます。

```bash
npm test -- --run src/utils/storage.test.ts -t "legacy"
```

`1 passed` と出れば、古い形式も読めています。

すべて合っていたらコミットします。やり直したいときは、変更をコミットしてから `git switch -` で元のブランチに戻れば、練習前の状態に戻ります。もう一度練習するときは、`git switch -c practice/sort-users-2` のように、別のブランチ名を使います。

## 🔧 主要機能の詳細

### ユーザー管理（CRUD操作）

```typescript
// ユーザーの追加
const handleAddUser = async (userData: CreateUserInput) => {
  const result = await addUser(userData);
  if (result.success) {
    // 成功処理
  }
};

// ユーザーの更新
const handleUpdateUser = async (id: string, userData: UpdateUserInput) => {
  const result = await updateUser(id, userData);
  // 結果処理
};

// ユーザーの削除
const handleDeleteUser = async (id: string) => {
  const confirmed = window.confirm('削除しますか？');
  if (confirmed) {
    await deleteUser(id);
  }
};
```

### リアルタイム検索

```typescript
// 検索クエリの状態管理
const [searchQuery, setSearchQuery] = useState('');

// フィルタリングされたユーザーリスト
const filteredUsers = useMemo(() => {
  return filterUsers(users, searchQuery);
}, [users, searchQuery]);
```

### アクセシビリティ対応

```typescript
// キーボードナビゲーション
const handleKeyDown = (event: React.KeyboardEvent) => {
  // 日本語入力の変換確定では保存しない（229はSafari向け）
  if (event.nativeEvent.isComposing || event.keyCode === 229) return;
  switch (event.key) {
    case 'Enter':
      handleSubmit();
      break;
    case 'Escape':
      handleCancel();
      break;
  }
};

// スクリーンリーダー対応
<button
  aria-label={`${user.name}を削除`}
  onClick={handleDelete}
>
  削除
</button>
```

## 🎯 学習ポイント

### 1. TypeScriptの活用
- 厳密な型定義による開発効率向上
- インターフェースとユニオン型の実践的使用
- ジェネリクスを使った再利用可能なコード

### 2. Reactのモダンパターン
- 関数コンポーネント + Hooks
- カスタムフックによるロジック分離
- メモ化によるパフォーマンス最適化

### 3. アクセシビリティ
- WCAG 2.1を目安にした実装
- キーボードナビゲーション
- スクリーンリーダー対応

### 4. パフォーマンス最適化
- useCallback, useMemo

## 🚀 機能拡張のアイデア

### 基本拡張
- [ ] ユーザーアバター画像の追加
- [ ] 更新日時での並べ替え（名前順は[演習](#演習-既存のアプリに並べ替えを足す)で扱います）
- [ ] ページネーション
- [ ] データのエクスポート機能（CSV, JSON）
- [ ] 一括操作（複数選択・削除）

### 中級拡張
- [ ] バックエンドAPIとの連携
- [ ] 認証機能の追加
- [ ] ユーザーロール・権限管理
- [ ] 履歴・監査ログ機能
- [ ] 高度な検索・フィルタリング

### 上級拡張
- [ ] リアルタイム更新（WebSocket）
- [ ] オフライン対応（Service Worker）
- [ ] PWA化（Progressive Web App）
- [ ] 国際化対応（i18n）
- [ ] テーマカスタマイズ機能

## 🐛 トラブルシューティング

### よくある問題と解決方法

#### 1. TypeScriptエラー
```
Property 'id' does not exist on type 'User'
```
**解決方法**: 
- `src/types/user.ts`の型定義を確認
- インポート文が正しいかチェック
- TypeScriptコンパイラの再起動

#### 2. LocalStorageエラー
```
Cannot read properties of undefined (reading 'getItem')
```
**解決方法**:
LocalStorageはブラウザの機能です。Node.jsで直接実行していないか確認します。保存の失敗（容量不足やブラウザ設定による禁止）は `setItem` が例外を出すので、`try/catch` で受け止めて画面に表示します。

#### 複数タブで開いたとき
別のタブで変更したあとに保存すると「ほかのタブでデータが変更されました」と表示され、上書きを止めます。ページを再読み込みしてからやり直してください。確認と保存はWeb Locks APIでまとめて行い、途中でほかのタブが割り込まないようにしています。このAPIが使えない環境（`http://` で公開したときなど）では確認だけを行うため、同時に保存すると一方が消えることがあります。

#### 3. CSS Modulesが適用されない
**解決方法**:
- ファイル名が `.module.css` になっているか確認
- インポート方法: `import styles from './Component.module.css'`
- クラス名の使用: `className={styles.className}`

#### 4. パフォーマンス問題
**解決方法**:
- React DevTools Profilerで分析
- 不要な再レンダリングをuseCallback/useMemoで最適化
- 大量データの場合は仮想化を検討

### デバッグのヒント

```typescript
// 開発環境でのデバッグ情報表示
if (import.meta.env.DEV) {
  console.log('Debug info:', { users, searchQuery, stats });
}

// パフォーマンス測定
const start = performance.now();
// 処理
const end = performance.now();
console.log(`処理時間: ${end - start}ms`);
```

## 📦 デプロイメント

デプロイするとインターネットに公開されます。この例のデータは各ブラウザのLocalStorageに保存され、サーバーには送られません。実在の個人情報は入力しないでください。

### Vercelでのデプロイ

```bash
# 確認用（Preview）にデプロイ
npx vercel

# 確認できたら本番へ
npx vercel --prod
```

### Netlifyでのデプロイ

```bash
# ビルド
npm run build

# 確認用のURLにデプロイ。問題なければ --prod を付けて本番へ
npx netlify-cli deploy --dir=dist
```

### GitHub Pagesでのデプロイ

```bash
# gh-pagesパッケージのインストール
npm install --save-dev gh-pages

# リポジトリ名を付けた公開先（https://<ユーザー名>.github.io/<リポジトリ名>/）に合わせてビルド
npx tsc
npx vite build --base=/<リポジトリ名>/

# デプロイ実行
npx gh-pages -d dist
```

最初の1回だけ、GitHubのリポジトリで公開を有効にします。**Settings → Pages** を開き、**Source** で「Deploy from a branch」、**Branch** で `gh-pages` と `/ (root)` を選んで保存します。

## 📚 学習リソース

### 公式ドキュメント
- [React公式ドキュメント](https://react.dev/) - Reactの最新ドキュメント
- [TypeScript公式ドキュメント](https://www.typescriptlang.org/) - 型システムの詳細
- [Vite公式ドキュメント](https://vitejs.dev/) - 高速ビルドツール

### 追加学習
- [React Hooks完全ガイド](https://react.dev/reference/react) - フックの詳細
- [CSS Modules入門](https://github.com/css-modules/css-modules) - スタイリング手法
- [Web Accessibility Guidelines](https://www.w3.org/WAI/WCAG21/quickref/) - アクセシビリティ

### コミュニティ
- [React Community](https://react.dev/community) - Reactコミュニティ
- [TypeScript Community](https://www.typescriptlang.org/community/) - TypeScriptコミュニティ

## 🤝 コントリビューション

このサンプルプロジェクトの改善にご協力ください：

1. 問題を発見した場合はIssueを作成
2. 機能追加や改善のPull Requestを歓迎
3. ドキュメントの改善提案
4. 学習体験の向上提案

## 📄 ライセンス

教材リポジトリの[README](../../../README.md)の記載に従います。

---

演習を終えたら、[変更の独立評価](../../14-spec-driven/06-change-review.md)で、この例を使った検証の演習に進みます。

**関連ドキュメント:**
- [Claude Code基本概念](../../01-basic-concepts.md) - 基礎理解
- [機能概要](../../02-features/README.md) - 全機能の詳細
- [テスト基礎](../../05-testing-basics.md) - テスト手法

**タグ** #初心者 #サンプル #React
