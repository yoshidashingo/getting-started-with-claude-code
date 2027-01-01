# CLAUDE.md

Claude Codeを初めて使う人に向けた、日本語の教材です。日本語で応答してください。

@.kiro/steering/structure.md
@.kiro/steering/tech.md

## 文書を変更するとき

- 先に `.kiro/steering/editorial-policy.md` を読む
- Claude Codeの機能、設定、コマンドは、記憶で書かない。[公式ドキュメント](https://code.claude.com/docs/en/overview)で確かめる
- 手順は実際に動かす。動かせなかったものは、そう報告する
- 読者は初学者。危険な操作の前に注意を書く
- 文書を追加・削除したら、目次とタグも直す

## サンプルアプリを変更するとき

`docs/08-examples/simple-webapp/` はReactのユーザー管理アプリです。

- `src/hooks/useUsers.ts` が一覧の状態と、追加・変更・削除を受け持つ
- `src/utils/storage.ts` だけがlocalStorageに触れる
- 保存に成功してから画面の状態を変える。読み込みに失敗したデータを上書きしない
- 説明しているコードを変えたら、同じフォルダの `README.md` と `DEVELOPMENT.md`、`docs/14-spec-driven/06-change-review.md` の演習も確かめる

## やらないこと

- `.kiro/specs/` を現在の仕様として扱わない。作成当時の計画である
- 存在しないファイルやコマンドを、あるように書かない
- 「完全」「包括的」「最新」を、根拠なしに書かない
