# プラグイン開発

プラグインは、スキル、サブエージェント、フック、MCPサーバーの設定をまとめて配る仕組みです。

> 確認日: 2027年1月1日。Claude Codeは更新が速いため、手元と違うときは[公式ドキュメント](https://code.claude.com/docs/en/plugins/overview)を優先してください。
> この章のマニフェストとマーケットプレイスの例は、Claude Code 2.1.351の `claude plugin validate` で確認しています。

## 必要になるとき

1つのプロジェクトだけで使うなら、`.claude/` に置いてGitで共有すれば十分です。次の場合に、プラグインを考えます。

- 複数のプロジェクトで同じ設定を使いたい
- 版を付けて更新を配りたい
- 社外の人にも使ってもらいたい

## 使う

Claude Codeの中で `/plugin` を開くと、公開されているプラグインを探せます。名前が分かっているときは、直接入れられます。

```
/plugin install commit-commands@claude-plugins-official
```

`@` のうしろは、配布元（マーケットプレイス）の名前です。プラグインはフックやMCPサーバーを動かせるため、**入れる前に、何が追加されるかと作成者を確かめます**。

| やりたいこと | ターミナルのコマンド |
|---|---|
| 一覧を見る | `claude plugin list` |
| 一時的に止める | `claude plugin disable 名前` |
| 更新する | `claude plugin update 名前` |
| 消す | `claude plugin uninstall 名前` |

## 作る

### 1. フォルダを作る

```bash
mkdir -p team-tools/.claude-plugin team-tools/skills/change-summary
```

```
team-tools/
├── .claude-plugin/
│   └── plugin.json         # このフォルダには plugin.json だけを置く
├── skills/
│   └── change-summary/
│       └── SKILL.md
├── agents/                 # 必要なときだけ
│   └── change-reviewer.md
├── hooks/
│   └── hooks.json          # 必要なときだけ
└── .mcp.json               # 必要なときだけ
```

### 2. plugin.jsonを書く

`team-tools/.claude-plugin/plugin.json` に保存します。

```json
{
  "name": "team-tools",
  "description": "チームで使う手順をまとめたプラグイン",
  "version": "1.0.0",
  "author": { "name": "開発チーム" }
}
```

必須なのは `name` だけです。`skills/` や `agents/` は決まった場所に置けば見つかるので、一覧を書く必要はありません。

### 3. スキルを入れる

[スキル基礎](04-skills-basics.md)で作った `SKILL.md` を、`team-tools/skills/change-summary/` にコピーします。

### 4. 調べて、試す

```bash
claude plugin validate ./team-tools
claude --plugin-dir ./team-tools
```

`--plugin-dir` を付けると、インストールせずに、その回だけ読み込みます。プラグインのスキルには、名前が前に付きます。

```
/team-tools:change-summary
```

### フックを入れるとき

`hooks/hooks.json` の形は、`settings.json` の `hooks` と同じです。スクリプトの場所は `${CLAUDE_PLUGIN_ROOT}` で指定します。

```json
{
  "hooks": {
    "PostToolUse": [
      {
        "matcher": "Edit|Write",
        "hooks": [
          {
            "type": "command",
            "command": "node",
            "args": ["${CLAUDE_PLUGIN_ROOT}/scripts/format.mjs"]
          }
        ]
      }
    ]
  }
}
```

## チームに配る

プラグインの一覧を載せたリポジトリ（マーケットプレイス）を作ります。

```
our-plugins/
├── .claude-plugin/
│   └── marketplace.json
└── plugins/
    └── team-tools/
```

`marketplace.json` を書きます。`source` は、リポジトリの一番上からの場所です。

```json
{
  "name": "our-team",
  "description": "開発チームのプラグイン",
  "owner": { "name": "開発チーム" },
  "plugins": [
    {
      "name": "team-tools",
      "source": "./plugins/team-tools",
      "description": "チームで使う手順をまとめたプラグイン"
    }
  ]
}
```

手元で確かめます。

```bash
claude plugin validate ./our-plugins
claude plugin marketplace add ./our-plugins
claude plugin install team-tools@our-team
```

GitHubに置いたあとは、メンバーが次のように入れます。

```
/plugin marketplace add 組織名/our-plugins
/plugin install team-tools@our-team
```

### 更新する

`plugin.json` に `version` を書いた場合、**番号を上げるまで、利用者には新しい内容が届きません**。変更のたびに上げます。使い方が変わるときは、何が変わったかも書きます。

## 配る前の確認

- [ ] `claude plugin validate` が成功する
- [ ] 何もない別のプロジェクトで、インストールから試した
- [ ] 秘密情報、社内のURL、自分のPCのパスが入っていない
- [ ] フックとMCPサーバーが何をするか、READMEに書いた
- [ ] `allowed-tools` を広げすぎていない

## うまくいかないとき

| 症状 | 確認すること |
|---|---|
| スキルが見つからない | `skills/` を `.claude-plugin/` の中に入れていないか |
| `/change-summary` で動かない | `/team-tools:change-summary` のように、名前を付けたか |
| 更新が届かない | `version` を上げたか |
| フックのファイルが見つからない | `${CLAUDE_PLUGIN_ROOT}` を使っているか |

詳しくは[公式の作成ガイド](https://code.claude.com/docs/en/plugins/create)を参照してください。

## 次のステップ

- **[共有環境管理](../07-team-development/02-shared-environment.md)** - プロジェクトでの共有と比べて選ぶ
- **[仕様駆動開発](../14-spec-driven/README.md)** - 仕様から開発を進める

---

**関連ドキュメント:**
- [スキル基礎](04-skills-basics.md) - プラグインに入れるスキル
- [フック実践](07-hooks-practice.md) - プラグインに入れるフック
- [サブエージェント活用](08-subagents.md) - プラグインに入れる担当

**タグ** #上級者 #プラグイン
