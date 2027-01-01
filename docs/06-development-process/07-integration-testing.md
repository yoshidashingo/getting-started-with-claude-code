# 結合テスト

> コードは2027年1月1日に、Node.js 26、Hono 5、Vitest 5で実行し、6件すべて成功しています。

結合テストは、複数の部品をつないだときに正しく動くかを確かめるテストです。単体テストではすべて成功していても、つなぎ目で間違うことがあります。

- 送る側は `partySize`、受け取る側は `size` という名前で待っている
- データベースの制約で失敗したのに、画面には成功と表示される
- ログインしていない人の依頼が通ってしまう

## 何を確かめるか

組み合わせをすべて試すと、遅くて直しにくいテストになります。細かい条件は[単体テスト](06-unit-testing.md)に任せ、**つないで初めて分かること**を選びます。

| 確かめること | 例 |
|---|---|
| 正しく保存される | 予約を送ると、データベースに1件増える |
| 断るべきものを断る | 形の違う依頼は400、重複は409になる |
| 失敗したときに変わらない | 断った依頼で、データが増えていない |
| 権限 | ほかの人の予約を読めない |

```
src/app.ts のAPIについて、結合テストの項目を表にしてください。

- 依頼の内容、期待する状態コード、データベースに残る内容を列にする
- 単体テストで足りるものは除く
- 正しい動作がコードから決められないものは、質問として分ける

まだテストは書かないでください。
```

## 動かしてみる

予約を1件受け付ける、小さなAPIをテストします。[Hono](https://hono.dev/)は、サーバーを起動しなくても依頼を試せるWebの道具です。データベースは、Node.jsに入っているSQLiteを使います。Node.js 24以降で試してください。

```bash
mkdir reservation-api
cd reservation-api
npm init -y
npm pkg set type=module scripts.test=vitest
npm install hono
npm install -D vitest typescript @types/node
```

`src/app.ts` を作ります。

```ts
// src/app.ts
import type { DatabaseSync } from 'node:sqlite'
import { Hono } from 'hono'

export function createApp(db: DatabaseSync) {
  // 同じ日時の予約は、データベースの制約で防ぐ
  db.exec('CREATE TABLE IF NOT EXISTS reservations (slot TEXT PRIMARY KEY, size INTEGER NOT NULL)')

  const app = new Hono()

  app.post('/reservations', async (c) => {
    const body: unknown = await c.req.json().catch(() => null)
    if (!isReservation(body)) return c.json({ error: '入力が正しくありません' }, 400)

    const result = db
      .prepare('INSERT INTO reservations (slot, size) VALUES (?, ?) ON CONFLICT DO NOTHING')
      .run(body.slot, body.size)
    if (result.changes === 0) return c.json({ error: 'その時間は予約済みです' }, 409)

    return c.json({ slot: body.slot, size: body.size }, 201)
  })

  return app
}

function isReservation(value: unknown): value is { slot: string; size: number } {
  if (typeof value !== 'object' || value === null) return false
  const { slot, size } = value as Record<string, unknown>
  return (
    isSlot(slot) &&
    Number.isInteger(size) &&
    Number(size) >= 1 &&
    Number(size) <= 8
  )
}

function isSlot(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(value)) return false
  // 2月30日や99時のような、ない日時を断る
  const date = new Date(`${value}Z`)
  return !Number.isNaN(date.getTime()) && date.toISOString().startsWith(value)
}
```

`src/app.test.ts` を作ります。テストごとに、メモリの中に新しいデータベースを作ります。前のテストの結果が残らず、本物のデータにも触れません。

```ts
// src/app.test.ts
import { DatabaseSync } from 'node:sqlite'
import { beforeEach, expect, test } from 'vitest'
import { createApp } from './app'

let db: DatabaseSync
let app: ReturnType<typeof createApp>

beforeEach(() => {
  db = new DatabaseSync(':memory:')
  app = createApp(db)
})

const slot = '2027-02-01T18:00'

const post = (body: string) =>
  app.request('/reservations', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body,
  })

const count = () => db.prepare('SELECT count(*) AS n FROM reservations').get()?.n

test('予約を保存する', async () => {
  const response = await post(JSON.stringify({ slot, size: 2 }))

  expect(response.status).toBe(201)
  expect({ ...db.prepare('SELECT * FROM reservations').get() }).toEqual({ slot, size: 2 })
})

test('同じ時間の予約は断り、最初の予約を残す', async () => {
  await post(JSON.stringify({ slot, size: 2 }))
  const response = await post(JSON.stringify({ slot, size: 4 }))

  expect(response.status).toBe(409)
  expect(db.prepare('SELECT size FROM reservations').get()?.size).toBe(2)
})

test('人数が正しくなければ、保存しない', async () => {
  const response = await post(JSON.stringify({ slot, size: 9 }))

  expect(response.status).toBe(400)
  expect(count()).toBe(0)
})

test.each(['2027-02-30T18:00', '2027-99-99T99:99'])('ない日時 %s は、保存しない', async (slot) => {
  const response = await post(JSON.stringify({ slot, size: 2 }))

  expect(response.status).toBe(400)
  expect(count()).toBe(0)
})

test('JSONとして読めない依頼を断る', async () => {
  expect((await post('{壊れたJSON')).status).toBe(400)
  expect(count()).toBe(0)
})
```

```bash
npm test -- --run
```

状態コードだけでなく、**データベースに残った内容**も確かめているところが大切です。

## 本番と同じデータベースで確かめる

SQLiteとPostgreSQLでは、型や同時に更新したときの動作が違います。本番がPostgreSQLなら、最後は同じ種類、同じ版のデータベースでも確かめます。手元では[Docker](../07-team-development/02-shared-environment.md#docker活用)で、テスト専用のものを用意します。

この場合、テストはデータを消します。接続先を間違えると本物のデータが消えるので、初期化の前に必ず確かめます。

```ts
// src/assertTestDatabase.ts
export function assertTestDatabase(databaseUrl: string): void {
  const url = new URL(databaseUrl)
  const isLocal = ['localhost', '127.0.0.1'].includes(url.hostname)
  if (!isLocal || !url.pathname.endsWith('_test')) {
    throw new Error('テスト専用のデータベースではないため中止しました')
  }
}
```

データを作る関数と消す関数は、最初にこの関数を呼びます。

## 外部のサービスとつなぐとき

決済や地図など、自分で管理していないサービスには、毎回のテストで接続しません。

- 普段のテストでは、返ってくる内容を偽物にする。成功だけでなく、時間切れとエラーも試す
- サービスが用意したテスト用の環境では、回数を絞って確かめる
- 偽物の内容は、公式の資料か実際の応答から作る。Claudeの推測で作ると、両方とも間違ったまま成功する

## 次のステップ

結合テストを理解したら：

1. **[E2Eテスト](08-e2e-testing.md)** - エンドツーエンドテスト
2. **[テスト基礎](../05-testing-basics.md)** - Playwright MCPでの自動テスト
3. **[ビルド自動化](09-build-automation.md)** - CI/CDパイプライン

---

**関連ドキュメント:**
- [単体テスト](06-unit-testing.md) - 単体テストとの組み合わせ
- [デバッグサポート](../02-features/debugging-support.md) - 結合テストのデバッグ
- [統合ツール](../02-features/integration-tools.md) - 外部システム連携

**タグ** #中級者 #テスト
