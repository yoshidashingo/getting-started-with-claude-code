# コード生成機能

作りたいものを文で伝えて、Claudeに新しいコードを書いてもらう方法を説明します。

JavaScript、TypeScript、Python、Java、C#、SQL、CSSなど、広く使われている言語やフレームワークなら対応できます。新しい版や利用者の少ないライブラリでは、古い書き方や、実際にはない機能が出てくることがあります。**必ず動かして確かめます。**

## 頼み方

次の4つを伝えると、やり直しが減ります。

| 伝えること | 例 |
|---|---|
| 何を作るか | 名前から、丸いアイコンに出す文字を作る関数 |
| 正しい結果 | 「山田 太郎」なら「山」。空なら「?」 |
| 合わせるもの | 既にある `src/format.ts` の書き方 |
| しないこと | ライブラリを追加しない |

```
src/initial.ts に、名前からアイコン用の1文字を作る関数 initialOf を作ってください。

- 前後の空白を除いた、最初の1文字を返す
- 英字は大文字にする
- 空の名前では「?」を返す
- 絵文字が途中で切れないようにする
- ライブラリは追加しない

src/initial.test.ts に上の条件のテストを書き、実行して結果を見せてください。
```

**正しい結果の例**を書くのが、一番効きます。

## 例1: 関数

上の依頼でできるコードの例です。

```ts
// src/initial.ts
export function initialOf(name: string): string {
  // 国旗や家族の絵文字は、見た目は1文字でも複数の文字でできている
  const segmenter = new Intl.Segmenter('ja', { granularity: 'grapheme' })
  const [first] = segmenter.segment(name.trim())
  return first?.segment.toUpperCase() ?? '?'
}
```

```ts
// src/initial.test.ts
import { expect, test } from 'vitest'
import { initialOf } from './initial'

test.each([
  ['山田 太郎', '山'],
  ['  alice', 'A'],
  ['', '?'],
  ['   ', '?'],
  ['😀smile', '😀'],
  ['🇯🇵太郎', '🇯🇵'],
  ['👨‍👩‍👧‍👦家', '👨‍👩‍👧‍👦'],
])('「%s」は「%s」になる', (name, expected) => {
  expect(initialOf(name)).toBe(expected)
})
```

短い処理でも、`name[0]` や `[...name][0]` と書くと、絵文字が途中で切れることがあります。条件を伝えてテストすると、このような違いに気付けます。

## 例2: 画面の部品

```
src/Avatar.tsx に、利用者のアイコンを表示する部品を作ってください。

- 画像があれば画像を、なければ src/initial.ts の文字を表示する
- 画像を読み込めなかったときも、文字に切り替える
- 画面を読み上げる人にも名前が伝わるようにする
```

```tsx
// src/Avatar.tsx
import { useState } from 'react'
import { initialOf } from './initial'

type Props = { name: string; imageUrl?: string }

export function Avatar({ name, imageUrl }: Props) {
  const [failedUrl, setFailedUrl] = useState<string>()

  if (imageUrl && imageUrl !== failedUrl) {
    return <img src={imageUrl} alt={name} onError={() => setFailedUrl(imageUrl)} />
  }
  return (
    <span role="img" aria-label={name}>
      {initialOf(name)}
    </span>
  )
}
```

```tsx
// src/Avatar.test.tsx
import { fireEvent, render, screen } from '@testing-library/react'
import { expect, test } from 'vitest'
import { Avatar } from './Avatar'

test('画像を読み込めなければ、文字を表示する', () => {
  render(<Avatar name="山田 太郎" imageUrl="/missing.png" />)
  fireEvent.error(screen.getByRole('img', { name: '山田 太郎' }))

  expect(screen.getByRole('img', { name: '山田 太郎' })).toHaveTextContent('山')
})
```

これらのコードは2027年1月1日に、[テスト基礎](../05-testing-basics.md)の準備をしたアプリで実行して確かめています。

## 大きなものを作るとき

「ログイン機能を作って」のように一度に頼むと、確かめきれない量のコードができます。

1. 作る前に、計画と、決まっていないことを挙げてもらう
2. 一番小さく動く範囲を作る
3. 自分で動かして確かめ、コミットする
4. 次の範囲に進む

```
メモを保存するAPIを作りたいです。まだコードは書かないでください。

- 既にあるAPIを1つ選び、合わせるべき書き方を説明する
- 作る順番を、1回で確かめられる大きさに分ける
- 動作が決まっていないところを質問する
```

APIやデータベースを使うコードでは、特に次を確かめます。

- 項目が**ない**ときと、**空（null）**のときの動作が決まっている
- ほかの人のデータを読んだり変えたりできない
- パスワードやAPIキーが、コードやログに入っていない

## できたコードを確かめる

- [ ] 自分で動かした。失敗する操作も試した
- [ ] 何をしているか説明できる。分からない行は質問した
- [ ] 頼んでいない機能やライブラリが増えていない
- [ ] 型チェック、lint、テストが通る

```
このコードを、プログラミングを始めたばかりの人に説明してください。
特に、失敗したときに何が起きるかを教えてください。
```

## よくある問題

### 複雑すぎる

「将来の拡張に備えて」と余分な仕組みが入ることがあります。

```
今の条件だけを満たす、一番短い形に直してください。
使っていない引数、設定、クラスは消してください。
```

### プロジェクトの書き方と違う

合わせるファイルを1つ示します。「`src/format.ts` と同じ書き方で」と伝えるほうが、規則を長く説明するより確実です。毎回伝えることは[CLAUDE.md](memory-management.md)に書きます。

### ない機能やライブラリを使っている

```
この機能が、package.json に書かれた版で使えるかを、公式の資料か node_modules の型で確かめてください。
```

知らないライブラリを入れる前に、名前のつづり、公式のリポジトリ、更新の時期を自分で確かめます。

## 次のステップ

コード生成機能を理解したら：

1. **[ファイル編集](file-editing.md)** - 既存コードの編集方法を学習
2. **[プロジェクトコンテキスト](project-context.md)** - 大規模プロジェクトでの活用
3. **[簡単なアプリ作成](../04-quick-tutorial.md)** - 実践的なチュートリアル

---

**関連ドキュメント:**
- [チャットインターフェース](chat-interface.md) - 効果的なプロンプト作成
- [ファイル編集](file-editing.md) - 既存コードの修正
- [デバッグサポート](debugging-support.md) - エラー解決

**タグ** #初心者 #コード生成
