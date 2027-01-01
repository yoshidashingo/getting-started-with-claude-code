# 単体テスト

> コードは2027年1月1日に、Vitest 5とTypeScript 7で実行して確かめています。準備は[テスト基礎](../05-testing-basics.md)を先に行ってください。

単体テストは、関数や部品を1つずつ確かめるテストです。ここでは、**何をテストするかの選び方**を中心に説明します。

## テストする項目を選ぶ

例として、予約の人数を確かめる関数を考えます。「1人から8人まで。整数だけ」という決まりです。

| 種類 | 値 | 期待 |
|---|---|---|
| 普通の値 | 4 | 受け付ける |
| 境界の内側 | 1、8 | 受け付ける |
| 境界の外側 | 0、9 | 断る |
| 形が違う値 | 1.5、数字でない値 | 断る |

間違いは**境界**で起きやすくなります。`>` と `>=` の書き間違いは、4だけのテストでは見つかりません。

## テストを先に書く

テスト駆動開発（TDD）では、次の3つをくり返します。

1. **Red**: 失敗するテストを書き、失敗することを確かめる
2. **Green**: テストが通る、一番単純なコードを書く
3. **Refactor**: テストが通ったまま、読みやすくする

まず、テストだけを頼みます。

```
予約の人数を確かめる isValidPartySize のテストを、src/partySize.test.ts に書いてください。

- 1人から8人までの整数だけを受け付ける
- 普通の値、境界の内側と外側、整数でない値を確かめる

まだ実装は書かないでください。テストを実行し、実装がないために失敗することを見せてください。
```

```ts
// src/partySize.test.ts
import { expect, test } from 'vitest'
import { isValidPartySize } from './partySize'

test.each([1, 4, 8])('%s人は受け付ける', (size) => {
  expect(isValidPartySize(size)).toBe(true)
})

test.each([0, 9, -1, 1.5, NaN])('%s人は断る', (size) => {
  expect(isValidPartySize(size)).toBe(false)
})
```

**期待する値を人が読みます。**ここが間違っていると、間違った実装で合格します。問題がなければ実装を頼みます。

```
このテストが通るように src/partySize.ts を実装してください。テストは変更しないでください。
```

```ts
// src/partySize.ts
export const MAX_PARTY_SIZE = 8

export function isValidPartySize(size: number): boolean {
  return Number.isInteger(size) && size >= 1 && size <= MAX_PARTY_SIZE
}
```

## 外部とのやり取りを置き換える

メールの送信のような処理を、テストのたびに本当に行うわけにはいきません。**外とのやり取りだけ**を偽物にします。

```ts
// src/reserve.ts
import { isValidPartySize } from './partySize'

export type SendMail = (to: string, text: string) => Promise<void>

export async function reserve(
  email: string,
  size: number,
  sendMail: SendMail,
): Promise<{ mailSent: boolean }> {
  if (!isValidPartySize(size)) throw new RangeError('人数は1人から8人までです')

  try {
    await sendMail(email, `${size}名で予約を受け付けました`)
    return { mailSent: true }
  } catch {
    // メールが送れなくても予約は成立する。呼び出し側で知らせる
    return { mailSent: false }
  }
}
```

送る処理を引数で受け取ると、テストでは偽物を渡せます。

```ts
// src/reserve.test.ts
import { expect, test, vi } from 'vitest'
import { reserve, type SendMail } from './reserve'

test('受け付けた人数をメールで知らせる', async () => {
  const sendMail = vi.fn<SendMail>().mockResolvedValue(undefined)

  expect(await reserve('a@example.com', 2, sendMail)).toEqual({ mailSent: true })
  expect(sendMail).toHaveBeenCalledExactlyOnceWith(
    'a@example.com',
    '2名で予約を受け付けました',
  )
})

test('メールが送れなくても、予約は成立する', async () => {
  const sendMail = vi.fn<SendMail>().mockRejectedValue(new Error('送信できない'))

  expect(await reserve('a@example.com', 2, sendMail)).toEqual({ mailSent: false })
})

test('人数が正しくなければ、メールを送らない', async () => {
  const sendMail = vi.fn<SendMail>()

  await expect(reserve('a@example.com', 9, sendMail)).rejects.toThrow(RangeError)
  expect(sendMail).not.toHaveBeenCalled()
})
```

偽物を増やしすぎると、「偽物が動くこと」だけを確かめるテストになります。自分で書いた計算の関数は置き換えず、そのまま使います。データベースを含めて確かめるときは[結合テスト](07-integration-testing.md)にします。

## 足りないテストを探す

カバレッジは、テスト中に実行された行の割合です。測る道具を入れて実行します。

```bash
npm install -D @vitest/coverage-v8
npx vitest run --coverage
```

100%でも、結果を確かめていなければ間違いは見つかりません。割合を目標にせず、**実行されていない行を見つける**ために使います。

```
カバレッジの結果を読み、テストされていない分岐を、壊れたときの影響が大きい順に5つ挙げてください。
それぞれ、どんな不具合を見逃すかを書いてください。数字を上げるだけのテストは不要です。
```

最後に、テストが役に立つかを確かめます。`size >= 1` を `size > 1` に変えると、テストは失敗するはずです。失敗しなければ、境界のテストが足りません。確かめたら元に戻します。

## 次のステップ

単体テストを理解したら：

1. **[結合テスト](07-integration-testing.md)** - システム間連携のテスト
2. **[E2Eテスト](08-e2e-testing.md)** - エンドツーエンドテスト
3. **[ビルド自動化](09-build-automation.md)** - CI/CDでのテスト自動化

---

**関連ドキュメント:**
- [テスト基礎](../05-testing-basics.md) - テスト全般の基礎
- [デバッグサポート](../02-features/debugging-support.md) - テストデバッグ
- [コードレビュー](../02-features/code-review.md) - テスト品質の向上

**タグ** #中級者 #テスト
