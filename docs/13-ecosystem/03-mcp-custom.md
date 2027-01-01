# カスタムMCPサーバー

社内の文書を検索する小さなMCPサーバーを作り、Claude Codeから使います。

> 確認日: 2027年1月1日。この章のコードは、Node.js 26とSDK 2.6.0で、単体テストと、SDKのクライアントからの呼び出しを確認しています。

## 作る前に

次の場合は、MCPサーバーを作らずに済みます。

| やりたいこと | 代わりの方法 |
|---|---|
| プロジェクトのファイルを読む | そのままClaudeに頼む |
| 手順を覚えさせる | [スキル](04-skills-basics.md) |
| 決まったコマンドを実行する | `package.json` のスクリプト |
| 有名なサービスにつなぐ | [公式のサーバー](02-mcp-servers.md) |

自社だけの仕組みにつなぐときや、できる操作を絞って渡したいときに作ります。

## 仕組み

MCPサーバーは、主に**ツール**（Claudeが呼び出す関数）を提供します。ツールごとに、名前、説明、入力の形を決めます。Claudeは**説明を読んで**、いつ使うかを判断します。

今回は、Claude Codeが自分のPCで起動するstdio方式で作ります。

## 1. 準備する

Node.js 24の最新版を使います（2027年1月1日時点で24.22.1以上）。サーバー自体は20以降で動きますが、手順5の確認ツールがこの版を求めます。

```bash
mkdir team-docs-mcp
cd team-docs-mcp
npm init -y
npm pkg set type=module scripts.test="node --test"
npm install @modelcontextprotocol/server zod
mkdir docs
```

`docs/change.md` を作ります。

```markdown
# 予約の変更

前日までは画面から変更できます。
当日は電話で受け付けます。
```

> ネット上の例には、`@modelcontextprotocol/sdk` を使うものが多くあります。これは1つ前の世代のSDKで、書き方が違います。

## 2. 検索する処理を書く

通信と関係のない処理を分けておくと、テストしやすくなります。`search.mjs` を作ります。

```javascript
import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

// docsDir の直下にある .md から、keyword を含む行を最大 limit 件返す
export async function searchDocs(docsDir, keyword, limit = 20) {
  // 普通のファイルだけを読む。シンボリックリンクをたどると、docs の外を読んでしまう
  const names = (await readdir(docsDir, { withFileTypes: true }))
    .filter((entry) => entry.isFile() && entry.name.endsWith('.md'))
    .map((entry) => entry.name)
    .sort();
  const hits = [];

  for (const name of names) {
    const lines = (await readFile(path.join(docsDir, name), 'utf8')).split('\n');
    for (const [index, text] of lines.entries()) {
      if (!text.toLowerCase().includes(keyword.toLowerCase())) continue;
      hits.push({ file: name, line: index + 1, text: text.trim() });
      if (hits.length === limit) return hits;
    }
  }
  return hits;
}
```

## 3. テストする

`search.test.mjs` を作ります。

```javascript
import assert from 'node:assert/strict';
import { mkdtemp, rm, symlink, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { after, before, test } from 'node:test';
import { searchDocs } from './search.mjs';

let dir;

before(async () => {
  dir = await mkdtemp(path.join(tmpdir(), 'docs-'));
  await writeFile(path.join(dir, 'a.md'), '# 予約の変更\n\n当日は電話で変更します。\n');
  await writeFile(path.join(dir, 'memo.txt'), '変更');
});

after(() => rm(dir, { recursive: true, force: true }));

test('キーワードを含む行を、行番号と一緒に返す', async () => {
  assert.deepEqual(await searchDocs(dir, '変更'), [
    { file: 'a.md', line: 1, text: '# 予約の変更' },
    { file: 'a.md', line: 3, text: '当日は電話で変更します。' }
  ]);
});

test('件数の上限を守る', async () => {
  assert.equal((await searchDocs(dir, '変更', 1)).length, 1);
});

test('docs の外を指すリンクは読まない', async (t) => {
  const outside = await mkdtemp(path.join(tmpdir(), 'outside-'));
  t.after(() => rm(outside, { recursive: true, force: true }));
  await writeFile(path.join(outside, 'secret.md'), '外部の秘密\n');
  await symlink(path.join(outside, 'secret.md'), path.join(dir, 'link.md'));
  assert.deepEqual(await searchDocs(dir, '秘密'), []);
});

test('見つからないときは空の配列を返す', async () => {
  assert.deepEqual(await searchDocs(dir, '返金'), []);
});
```

```bash
npm test
```

4件とも成功すれば次へ進みます。Windowsでは、リンクを作る権限がなくて4件目が失敗することがあります。その場合は、開発者モードを有効にするか、WSLで実行します。

## 4. サーバーにする

`server.mjs` を作ります。

```javascript
import { fileURLToPath } from 'node:url';
import { McpServer } from '@modelcontextprotocol/server';
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import * as z from 'zod';
import { searchDocs } from './search.mjs';

const docsDir = fileURLToPath(new URL('./docs', import.meta.url));

function buildServer() {
  const server = new McpServer({ name: 'team-docs', version: '1.0.0' });

  server.registerTool(
    'search_docs',
    {
      title: '社内文書の検索',
      description:
        '予約や支払いの手順など、チームの文書からキーワードを含む行を探す。ファイル名と行番号を返す。',
      inputSchema: z.object({
        keyword: z.string().trim().min(1).max(100).describe('探す言葉。例: 変更')
      }),
      annotations: { readOnlyHint: true, openWorldHint: false }
    },
    async ({ keyword }) => {
      const hits = await searchDocs(docsDir, keyword);
      const text =
        hits.length === 0
          ? `「${keyword}」を含む行は見つかりませんでした。`
          : hits.map((hit) => `${hit.file}:${hit.line} ${hit.text}`).join('\n');
      return { content: [{ type: 'text', text }] };
    }
  );

  return server;
}

serveStdio(buildServer, { onerror: (error) => console.error('team-docs:', error) });
// 標準出力は通信に使うため、ログは必ず標準エラーに出す
console.error('team-docs: 起動しました');
```

ポイントは3つです。

- **`console.log` を使わない**: 標準出力はClaude Codeとの通信に使うため、混ざると壊れます
- **入力を絞る**: 読むフォルダを固定し、リンクはたどりません。ファイルのパスを入力として受け取ると、`../` で外のファイルを読まれるおそれがあります
- **`readOnlyHint`**: 読むだけだと伝える目印です。実際に書き込みを防ぐ力はありません

## 5. 単体で動かす

公式の確認ツールで、ツールの一覧を取り出します。

```bash
npx @modelcontextprotocol/inspector --cli node server.mjs --method tools/list
```

`search_docs` が表示されれば、サーバーは動いています。

## 6. Claude Codeにつなぐ

使いたいプロジェクトのフォルダで登録します。パスは、自分の環境の絶対パスに変えてください。

```bash
claude mcp add team-docs -- node /Users/あなた/team-docs-mcp/server.mjs
claude mcp list
```

```
team-docs で、予約を当日に変更する方法を調べてください。根拠の文書名も教えてください。
```

## 広げるとき

### 書き込むツールを足す

- 「何でも実行できるツール」ではなく、`create_reservation` のように1つの操作に絞る
- 同じ内容で2回呼ばれても困らないようにする
- サーバー側でも、権限と入力を必ず確かめる。Claudeの確認画面だけに頼らない

### データベースにつなぐ

- SQLをそのまま受け取らず、決まった検索だけを用意する
- 値は文字列の連結ではなく、`$1` のようなプレースホルダーで渡す
- 読み取りだけのアカウントを使う

### ほかの人に使ってもらう

HTTPで公開すると、インストールなしで使えるようになります。代わりに、認証、HTTPS、接続元（Origin）の確認、回数の制限が必要です。[公式のSDKの説明](https://ts.sdk.modelcontextprotocol.io/v2/)を読んでから始めてください。社内の数人で使うなら、stdioのまま[プラグイン](09-plugins.md)で配るほうが簡単です。

## うまくいかないとき

| 症状 | 確認すること |
|---|---|
| 接続に失敗する | `node /絶対パス/server.mjs` を直接実行し、エラーを読む |
| 途中で通信が壊れる | `console.log` が残っていないか |
| ツールが使われない | 説明に「いつ使うか」が書いてあるか。プロンプトでサーバーの名前を出す |
| 変更が反映されない | `/mcp` でつなぎ直す |

## 次のステップ

1. **[プラグイン開発](09-plugins.md)** - サーバーをまとめて配る
2. **[公式のサーバー開発ガイド](https://modelcontextprotocol.io/docs/develop/build-server)** - ほかの機能と言語

---

**関連ドキュメント:**
- [MCP基礎](01-mcp-basics.md) - つなぎ方と認証
- [テスト作成](../05-testing-basics.md) - テストの基本

**タグ** #上級者 #MCP #開発
