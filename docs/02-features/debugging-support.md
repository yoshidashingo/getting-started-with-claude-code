# デバッグサポート機能

エラーや、思ったとおりに動かない原因を、Claudeと一緒に調べる方法を説明します。

## 伝え方

「動きません」だけでは、Claudeは推測するしかありません。次の5つを渡します。

```
タスクを追加すると、画面が真っ白になります。

操作: 「牛乳を買う」と入力して「追加」を押した
期待: 一覧に表示される
実際: 画面全体が白くなる
エラー: [メッセージの全文を貼り付け]
最近変えたこと: 期限の欄を追加した

原因を、根拠になる行を示して説明してください。まだ直さないでください。
```

エラーは要約せず、全文を貼ります。ただし、パスワード、APIキー、個人情報は消します。

## 調べる順番

1. **再現する**: 毎回起きる操作を見つける
2. **絞る**: 関係のない部分を外し、起きる範囲を小さくする
3. **原因を確かめる**: 予想を1つ立て、正しいか調べる
4. **直す**: 原因のところだけを変える
5. **防ぐ**: 同じ間違いを見つけるテストを残す

3を飛ばして直すと、別の場所で同じ問題が起きます。

## エラーの種類

### 構文エラー

書き方の決まりに合っていないエラーです。コードは動き始めません。

```typescript
const users = [
  { id: 1, name: '田中' }
  { id: 2, name: '佐藤' }
];
```

```
error TS1005: ',' expected.
```

1人目の後ろに、区切りのカンマがありません。エラーに書かれた行だけでなく、**その直前の行**も見ます。

### 型エラー

値の種類が合っていないエラーです。TypeScriptでは、動かす前に見つかります。

```typescript
type Product = { name: string; price: number };

function totalPrice(products: Product[]): number {
  let total = '0';
  for (const product of products) total += product.price;
  return total;
}
```

```
error TS2322: Type 'string' is not assignable to type 'number'.
```

`'0'` は文字なので、`+=` は足し算ではなく文字の連結になります。100円と200円なら `'0100200'` です。

```ts
// src/totalPrice.ts
type Product = { name: string; price: number }

export function totalPrice(products: Product[]): number {
  let total = 0
  for (const product of products) total += product.price
  return total
}
```

`as number` や `any` を付けると、エラーは消えても間違いは残ります。「型を変換して黙らせず、原因を直してください」と伝えます。

### 実行中のエラー

動かして初めて起きるエラーです。

```
TypeError: Cannot read properties of undefined (reading 'name')
```

「`undefined` の `name` を読もうとした」という意味です。`find` は、見つからないときに `undefined` を返します。

```ts
// src/userName.ts
type User = { id: string; name: string }

export function userName(users: User[], id: string): string {
  const user = users.find((user) => user.id === id)
  return user?.name ?? '（退会した利用者）'
}
```

何を表示するかは、仕様で決めることです。見つからないはずがないなら、黙って別の文字を出すより、エラーにしたほうが早く気付けます。

### 結果の間違い

エラーは出ないのに、結果が違う、終わらない、という問題です。

```typescript
function fibonacci(n: number): number {
  if (n <= 1) return n;

  let a = 0, b = 1;
  let i = 2;
  while (i <= n) {
    const temp = a + b;
    a = b;
    b = temp;
    // i を増やしていないので、条件がずっと true のまま
  }
  return b;
}
```

```
fibonacci(5) を呼ぶと処理が終わりません。
原因を説明してから修正し、fibonacci(0)、(1)、(5) の結果をテストで確かめてください。
```

```ts
// src/fibonacci.ts
export function fibonacci(n: number): number {
  if (n <= 1) return n

  let a = 0
  let b = 1
  for (let i = 2; i <= n; i++) {
    const temp = a + b
    a = b
    b = temp
  }
  return b
}
```

`for` 文では、くり返しのたびに `i++` が実行されます。くり返しの条件を変える処理が1か所にまとまるので、書き忘れに気付きやすくなります。

## 後片付けの漏れ

画面を閉じても、始めた処理が動き続けることがあります。次の部品は、表示するたびにタイマーが増えます。

```tsx
useEffect(() => {
  setInterval(() => setCount((count) => count + 1), 1000);
}, []);
```

`useEffect` から、止める処理を返します。

```tsx
// src/Timer.tsx
import { useEffect, useState } from 'react'

export function Timer() {
  const [count, setCount] = useState(0)

  useEffect(() => {
    const timer = setInterval(() => setCount((count) => count + 1), 1000)
    return () => clearInterval(timer)
  }, [])

  return <p>{count}秒</p>
}
```

`addEventListener` や通信の接続も同じです。**始めたら、止める処理も書きます。**

## 遅いとき

直す前に、どこに時間がかかっているかを測ります。

```
一覧に文字を入力すると、表示が遅れます。データは約3000件です。
React DevToolsのProfilerで測る手順を教えてください。
結果を貼るので、原因が分かるまで直さないでください。
```

原因によって、直し方は変わります。計算が重いなら結果を使い回し、描画する行が多いなら一度に出す数を減らします。測らずに `useMemo` などを足すと、読みにくくなるだけのことがあります。

## ログで調べる

どこまで進んだか分からないときは、途中の値を記録します。

```
予約の保存が、ときどき失敗します。
失敗した場所と原因が分かるように、最小限のログを足してください。

- 依頼ごとの番号、処理の名前、エラーの内容を記録する
- 依頼の本文（req.body）、名前、メールアドレス、パスワードは記録しない
- 調べ終わったら消すログには、あとで探せる目印を付ける
```

利用者に見せる画面には、エラーの詳しい内容を出しません。内部の構成が分かってしまうためです。依頼の番号だけを見せると、問い合わせのときにログを探せます。

## テストで再発を防ぐ

直す前に、問題を再現するテストを書きます。**失敗することを確かめてから**直します。最初から通るテストでは、バグを捕まえられているか分かりません。

```
消費税を足した合計が、1円ずれることがあります。
まず、ずれることを示すテストを書いて失敗させてください。そのあとで直してください。
```

コンピューターの小数は近似値で、`0.1 + 0.2` は `0.30000000000000004` になります。計算の誤りではなく、数の表し方の性質です。先に「何を正しい結果とするか」を決めます。

| 用途 | 対処 |
|---|---|
| 金額 | 円やセントなど、最小単位の整数で計算する。端数の処理（切り捨てなど）を決める |
| 測定値など | 近い値なら合格とする。Vitestなら `toBeCloseTo` を使う |

```ts
// src/addYen.ts
export function addYen(a: number, b: number): number {
  if (!Number.isSafeInteger(a) || !Number.isSafeInteger(b)) {
    throw new RangeError('金額は整数で指定してください')
  }
  return a + b
}
```

```ts
// src/addYen.test.ts
import { expect, test } from 'vitest'
import { addYen } from './addYen'

test('整数の金額を足す', () => {
  expect(addYen(100, 200)).toBe(300)
})

test('小数の金額を受け付けない', () => {
  expect(() => addYen(0.1, 0.2)).toThrow(RangeError)
})
```

## 行き詰まったら

同じ直し方を2回試しても解決しないときは、会話を続けるより整理します。

```
ここまでに試したことと、分かったことを表にしてください。
そのうえで、まだ確かめていない原因を3つ、調べやすい順に挙げてください。
```

`/rewind` で試す前の状態に戻すか、`/clear` で会話を新しくして、分かったことだけを伝えるのも有効です。

## 次のステップ

デバッグサポート機能を理解したら：

1. **[コードレビュー](code-review.md)** - 品質向上と予防的デバッグ
2. **[外部ツール連携](integration-tools.md)** - デバッグツールとの連携
3. **[テスト基礎](../05-testing-basics.md)** - 自動テストによる品質保証

---

**関連ドキュメント:**
- [ファイル編集](file-editing.md) - エラー修正の実践
- [プロジェクトコンテキスト](project-context.md) - 大規模プロジェクトでのデバッグ
- [単体テスト](../06-development-process/06-unit-testing.md) - テスト駆動デバッグ

**タグ** #中級者 #問題解決
