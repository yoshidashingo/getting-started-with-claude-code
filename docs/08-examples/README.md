# コード例とサンプル

手元で動かせる例と、チーム開発の設計例を置いています。

## 動かせるサンプル

### 1. [簡単なWebアプリケーション](simple-webapp/README.md)
- **対象**: 初心者
- **技術スタック**: React + TypeScript + Vite
- **機能**: ユーザー管理（追加・編集・削除・検索）、ブラウザ内への保存
- **学習目標**: 小さなアプリの構成とテストを読み、Claude Codeで変更を加える
- **所要時間**: 2〜3時間

### 2. [アプリからMessages APIを呼び出す（任意）](01-messages.md)
- **対象**: 中級者
- **技術スタック**: Node.js
- **学習目標**: APIの呼び出し方と、課金なしで確認できる模擬テスト

## 読むための設計例

### 3. [チーム開発テンプレート](team-project-template/README.md)
- **対象**: 中級者以上
- **内容**: フロントエンド・バックエンド・共有コードを1つのリポジトリで扱うときの構成案
- **注意**: 動かせるファイル一式は含みません。Claude Codeに依頼して自分のプロジェクトを作るときの参考にします

## 進め方

1. [simple-webappのREADME](simple-webapp/README.md)に沿って起動し、画面を操作する
2. [開発ガイド](simple-webapp/DEVELOPMENT.md)を見ながらコードとテストを読む
3. Claude Codeに小さな変更を依頼し、差分を読んでテストを実行する
4. [変更の独立評価](../14-spec-driven/06-change-review.md)で、失敗の再現と確認を練習する

REST APIやデータ分析のサンプルはまだありません。

---

**ナビゲーション:**
- ⬅️ 前へ: [チーム開発](../07-team-development/README.md)
- ➡️ 次へ: [簡単なWebアプリ](simple-webapp/README.md)

**関連ドキュメント:**
- [簡単なアプリ作成](../04-quick-tutorial.md)
- [開発プロセス](../06-development-process/README.md)

**タグ** #初心者 #サンプル
