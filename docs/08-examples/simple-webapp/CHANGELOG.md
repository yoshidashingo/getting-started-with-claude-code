# Changelog

All notable changes to the simple-webapp-example project will be documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.0.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

### Added
- 別のタブで変更されたデータを上書きしないための競合検出
- 確認と保存の間にほかのタブが割り込まないようにする排他（Web Locks API）
- アプリ全体・エラー境界・日本語入力のテスト、80%のカバレッジ閾値

### Changed
- Vite 8、Vitest 5、typescript-eslint 8へ更新し、Node.js 24/26を対象にした
- Docker、Nginx、Netlify、Vercel、GitHub Actionsの設定を、静的アプリに必要な範囲へ縮小
- ボタンの背景色を濃くし、白文字とのコントラスト比を4.5:1以上にした

### Removed
- 保存のたびに一覧を隠していた読み込み表示。保存中もフォーカスと編集中の入力を保つ
- どこからも使われていなかったフック（`useLocalStorage`、`useAccessibility`、`usePerformance`）、ユーティリティ、`LoadingSpinner`
- 二重になっていた `GlobalErrorBoundary`、古い調査用スクリプト

### Fixed
- 削除に失敗すると一覧が消え、別のユーザーの編集中の入力が失われる問題
- 追加フォームで、変換中のCtrl+Enterでも送信される問題
- ダークモードと高コントラストを同時に使うと、文字や枠が背景に埋もれる問題
- Safariでの変換確定を含め、変換確定のEnterやキャンセルボタン上のEnterで編集内容が保存される問題
- 前後に空白がある検索語のハイライト範囲

## [1.0.0] - 2024-01-07

- React + TypeScriptによるユーザー管理アプリの初版（追加・編集・削除・検索、LocalStorage保存）

---

## Contributing

This project serves as an educational example for the Claude Code beginner's guide. Contributions that improve the learning experience or demonstrate additional best practices are welcome.

### How to Contribute
1. Fork the repository
2. Create a feature branch
3. Make your changes with appropriate tests
4. Ensure all quality checks pass
5. Submit a pull request with a clear description

### Code Standards
- Follow the established TypeScript and React patterns
- Maintain test coverage above 80%
- Ensure accessibility compliance
- Update documentation for new features

---

## Acknowledgments

- **Claude Code Team**: For providing the AI-assisted development platform
- **React Team**: For the excellent React framework and documentation
- **TypeScript Team**: For the robust type system
- **Vite Team**: For the fast build tool
- **Testing Library Team**: For the excellent testing utilities
- **Playwright Team**: For the comprehensive E2E testing framework

---

**Note**: This changelog follows semantic versioning. Major version changes indicate breaking changes, minor versions add new features, and patch versions include bug fixes and improvements.