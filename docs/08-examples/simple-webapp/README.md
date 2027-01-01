# 簡単なWebアプリケーション

Claude Codeを使ってReact + TypeScriptで作る、ユーザー管理機能付きのシンプルなWebアプリケーションです。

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
- Claude Codeでの効率的なReact開発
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

## 🎨 Claude Codeでの開発手順

### ステップ1: プロジェクト基盤の構築

**プロンプト:**
```
React + TypeScript + Viteでユーザー管理アプリを作成します。
以下の基盤を構築してください：

1. TypeScript型定義（User, CreateUserInput, UpdateUserInput等）
2. プロジェクト設定（tsconfig.json, eslint, prettier）
3. 基本的なディレクトリ構造

要件：
- 厳密な型安全性
- モダンなReact開発環境
- 保守性の高いコード構造
```

### ステップ2: データ管理層の実装

**プロンプト:**
```
ユーザーデータの管理機能を実装してください：

1. LocalStorage操作ユーティリティ
2. データバリデーション関数
3. useUsersカスタムフック（CRUD操作）

要件：
- エラーハンドリング
- 型安全性
- パフォーマンス最適化
- データ永続化
```

### ステップ3: UIコンポーネントの作成

**プロンプト:**
```
以下のUIコンポーネントを作成してください：

1. UserForm - ユーザー追加フォーム
   - リアルタイムバリデーション
   - アクセシビリティ対応
   - エラー表示

2. UserCard - ユーザー情報カード
   - インライン編集機能
   - 削除確認ダイアログ
   - 検索ハイライト

3. SearchBar - 検索機能
   - リアルタイム検索
   - 統計情報表示
   - キーボードショートカット

各コンポーネントにCSS Modulesでスタイリングを適用してください。
```

### ステップ4: 高度な機能の実装

**プロンプト:**
```
以下の高度な機能を実装してください：

1. エラーバウンダリ - アプリケーション全体のエラーキャッチ
2. ローディングスピナー - 非同期処理の状態表示
3. アクセシビリティ機能 - WCAG準拠の支援機能
4. パフォーマンス最適化 - メモ化、デバウンス等

要件：
- ユーザビリティの向上
- 堅牢性の確保
- パフォーマンスの最適化
```

### ステップ5: 統合とテスト

**プロンプト:**
```
全コンポーネントを統合してメインアプリケーションを完成させてください：

1. UserManagementApp - メインコンポーネント
2. エラーハンドリングの統合
3. レスポンシブデザインの実装
4. ダークモード対応

最終的な動作確認とブラウザテストも含めてください。
```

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
- [ ] ソート機能（名前、作成日時、更新日時）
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

**🎉 完成おめでとうございます！**

このサンプルを通じて、Claude Codeを使った効率的なReact開発の基礎を学習できました。次は[変更の独立評価](../../14-spec-driven/06-change-review.md)で、この例を使った検証の演習に進みましょう。

**関連ドキュメント:**
- [Claude Code基本概念](../../01-basic-concepts.md) - 基礎理解
- [機能概要](../../02-features/README.md) - 全機能の詳細
- [テスト基礎](../../05-testing-basics.md) - テスト手法

**タグ** #初心者 #サンプル #React
