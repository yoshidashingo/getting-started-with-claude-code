# 構成

```
.
├── README.md                   # 入口
├── CLAUDE.md                   # Claude Codeへの指示
├── CONTRIBUTING.md             # 貢献のしかた
├── .claude/
│   ├── agents/                 # 編集長サブエージェント
│   └── rules/                  # Markdownの規約
├── .kiro/
│   ├── steering/               # 全体の方針
│   └── specs/                  # 作成当時の計画
├── docs/
│   ├── 01-basic-concepts.md
│   ├── 02-features/
│   ├── 03-getting-started.md
│   ├── 04-quick-tutorial.md
│   ├── 05-testing-basics.md
│   ├── 06-development-process/
│   ├── 07-team-development/
│   ├── 08-examples/            # 動くアプリはsimple-webapp/
│   ├── 09-troubleshooting.md
│   ├── 10-advanced-topics.md
│   ├── 11-ide-integration.md
│   ├── 12-configuration.md
│   ├── 13-ecosystem/
│   ├── 14-spec-driven/
│   ├── TABLE_OF_CONTENTS.md    # 目次
│   ├── INDEX.md                # 用語の索引
│   └── TAGS.md                 # タグの一覧
└── tools/
    ├── quality-check/          # リンクなどを調べるスクリプト
    └── feedback-system/        # フィードバックの受け付け方
```

番号は章の番号です。読む順番は[README](../../README.md)と[目次](../../docs/TABLE_OF_CONTENTS.md)に書きます。

## 文書の形

1. タイトルと、何ができるようになるか
2. 前提（あれば）
3. 本文
4. 前後の文書へのリンク
5. 関連ドキュメント
6. タグ

## 追加するとき

1. 同じ内容がないか探す。あれば、そこを直す
2. 章のフォルダにkebab-caseの名前で置く
3. 章の `README.md`、`TABLE_OF_CONTENTS.md`、`TAGS.md` に追加する。調べる言葉が増えるなら `INDEX.md` にも追加する
4. `node tools/quality-check/check-docs.mjs` を実行する

## 消すとき

ほかの文書からのリンクを探し、同じ変更で直します。古い内容はGitの履歴に残るので、保管用のフォルダは作りません。
