# テスト基礎

[チュートリアル](04-quick-tutorial.md)で作ったタスク管理アプリに、自動テストを付けます。一度書いておけば、機能を足すたびに「前に動いていたこと」を数秒で確かめられます。

> 単体・画面テストのコードは2027年1月1日に、チュートリアルのアプリとVitest 5で実行し、11件すべて成功しています。ブラウザテストの例は型だけを確認したもので、実行はしていません。

## テストの種類

| 種類 | 確かめること | この章で使う道具 |
|---|---|---|
| 単体テスト | 1つの関数が正しい結果を返すか | Vitest |
| 画面のテスト | 利用者の操作で画面が正しく変わるか | Vitest + Testing Library |
| E2Eテスト | 本物のブラウザで最初から最後まで動くか | Playwright |

速くて原因を見つけやすい順に並んでいます。最初は上の2つから始めます。

## セットアップ

`todo-app` フォルダで実行します。

```bash
npm install -D vitest jsdom @testing-library/react @testing-library/user-event @testing-library/jest-dom
npm pkg set scripts.test=vitest
```

`vite.config.ts` を次の内容にします。`defineConfig` の読み込み元が `vitest/config` に変わる点に注意してください。

```ts
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vitest/config'

export default defineConfig({
  plugins: [react()],
  test: {
    environment: 'jsdom',
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: './src/test-setup.ts',
  },
})
```

`src/test-setup.ts` を作ります。テストどうしが影響し合わないよう、毎回データを空にします。

```ts
import '@testing-library/jest-dom/vitest'
import { cleanup } from '@testing-library/react'
import { afterEach, beforeEach, vi } from 'vitest'

beforeEach(() => {
  localStorage.clear()
})

afterEach(() => {
  cleanup()
  vi.restoreAllMocks()
})
```

## 単体テスト

`src/todo.test.ts` を作ります。

```ts
import { expect, test } from 'vitest'
import { filterTodos, type Todo } from './todo'

const todos: Todo[] = [
  { id: '1', title: '牛乳を買う', completed: false },
  { id: '2', title: '本を返す', completed: true },
]

test('すべてのタスクを返す', () => {
  expect(filterTodos(todos, 'all')).toEqual(todos)
})

test('未完了のタスクだけを返す', () => {
  expect(filterTodos(todos, 'active')).toEqual([todos[0]])
})

test('完了済みのタスクだけを返す', () => {
  expect(filterTodos(todos, 'completed')).toEqual([todos[1]])
})
```

```bash
npm test -- --run
```

`--run` を付けると1回で終わります。付けないと、ファイルの変更を待って繰り返し実行します（`q` で終了）。

## 画面のテスト

`src/App.test.tsx` を作ります。利用者が見る文字や役割で要素を探すと、内部の作りを変えても壊れにくくなります。

```tsx
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { expect, test, vi } from 'vitest'
import App from './App'

async function addTodo(title: string) {
  await userEvent.type(screen.getByLabelText('新しいタスク'), title)
  await userEvent.click(screen.getByRole('button', { name: '追加' }))
}

test('追加したタスクは、開き直しても残る', async () => {
  const { unmount } = render(<App />)
  await addTodo('牛乳を買う')
  unmount()

  render(<App />)
  expect(screen.getByText('牛乳を買う')).toBeInTheDocument()
})

test('空白だけのタスクは追加しない', async () => {
  render(<App />)
  await addTodo('   ')

  expect(screen.getByRole('alert')).toHaveTextContent('タスクを入力してください')
  expect(screen.queryByRole('listitem')).not.toBeInTheDocument()
})

test('タスクを完了にして絞り込める', async () => {
  render(<App />)
  await addTodo('牛乳を買う')
  await userEvent.click(screen.getByRole('checkbox', { name: '牛乳を買う' }))

  await userEvent.click(screen.getByRole('button', { name: '未完了' }))
  expect(screen.queryByText('牛乳を買う')).not.toBeInTheDocument()

  await userEvent.click(screen.getByRole('button', { name: '完了済み' }))
  expect(screen.getByText('牛乳を買う')).toBeInTheDocument()
})

test('タスクを削除できる', async () => {
  render(<App />)
  await addTodo('牛乳を買う')
  await userEvent.click(screen.getByRole('button', { name: '牛乳を買うを削除' }))

  expect(screen.queryByText('牛乳を買う')).not.toBeInTheDocument()
})

test('保存に失敗したら、入力を残してエラーを表示する', async () => {
  render(<App />)
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('保存できない')
  })
  await addTodo('牛乳を買う')

  expect(screen.getByRole('alert')).toHaveTextContent('保存できませんでした')
  expect(screen.getByLabelText('新しいタスク')).toHaveValue('牛乳を買う')
})

test('別のタブで追加されたタスクを消さない', async () => {
  render(<App />)
  const other = [{ id: 'other', title: '本を返す', completed: false }]
  localStorage.setItem('todo-app:todos', JSON.stringify(other))
  await addTodo('牛乳を買う')

  expect(screen.getByText('本を返す')).toBeInTheDocument()
  expect(screen.getByText('牛乳を買う')).toBeInTheDocument()
})

test('別のタブで完了にしたタスクを、未完了に戻さない', async () => {
  render(<App />)
  await addTodo('牛乳を買う')
  const saved = localStorage.getItem('todo-app:todos') ?? ''
  localStorage.setItem('todo-app:todos', saved.replace('false', 'true'))
  await userEvent.click(screen.getByRole('checkbox', { name: '牛乳を買う' }))

  expect(screen.getByRole('checkbox', { name: '牛乳を買う' })).toBeChecked()
})

test('壊れた保存データを上書きしない', () => {
  localStorage.setItem('todo-app:todos', '{壊れたデータ')
  render(<App />)

  expect(screen.getByRole('alert')).toHaveTextContent('読み込めません')
  expect(localStorage.getItem('todo-app:todos')).toBe('{壊れたデータ')
})
```

## Claudeにテストを頼む

手で書いてみたあと、続きを頼みます。

```
src/todo.ts の loadTodos にテストを追加してください。

- 何も保存されていないときは空の配列を返す
- 必要な項目が欠けたデータでは例外を投げる

src/todo.ts は変更しないでください。終わったらテストを実行し、結果を見せてください。
```

### テストが役に立つか確かめる

通るテストが、間違いを見つけられるとは限りません。わざと壊して確かめます。

1. `filterTodos` の `!todo.completed` から `!` を消す
2. `npm test -- --run` で、テストが**失敗する**ことを確かめる
3. 元に戻し、もう一度実行して成功することを確かめる

2で失敗しなければ、そのテストは絞り込みを確かめられていません。

### 失敗したとき

```
npm test -- --run を実行し、失敗したテストの原因を調べてください。
テストの期待が正しいか、実装が正しいかを先に説明してください。
テストを消したり、条件を緩めたりして通さないでください。
```

仕様を変えたときはテストの期待も変わります。どちらを直すかを決めるのは、仕様を知っている人です。

## ブラウザでのテスト

jsdomは本物のブラウザではないため、見た目やページの再読み込みまでは確かめられません。大切な流れを1つか2つ、Playwrightで確かめます。

```bash
npm init playwright@latest
```

質問には、TypeScript、テストの場所 `e2e`、ブラウザのインストール「はい」と答えます。GitHub Actionsの設定は、あとで必要になってからで構いません。

作られた `playwright.config.ts` の `use` に接続先を加え、`webServer` を追加します。

```ts
  // playwright.config.ts の defineConfig({ ... }) の中（抜粋）
  use: {
    baseURL: 'http://localhost:5173',
    trace: 'on-first-retry',
  },
  webServer: {
    command: 'npm run dev -- --port 5173 --strictPort',
    url: 'http://localhost:5173',
    reuseExistingServer: !process.env.CI,
  },
```

見本の `e2e/example.spec.ts` は外部のサイトを開くので削除し、`e2e/todo.spec.ts` を作ります。

```ts
import { expect, test } from '@playwright/test'

test('タスクを完了し、再読み込みしても残る', async ({ page }) => {
  await page.goto('/')

  await page.getByLabel('新しいタスク').fill('牛乳を買う')
  await page.getByRole('button', { name: '追加' }).click()
  await page.getByRole('checkbox', { name: '牛乳を買う' }).check()

  await page.reload()
  await expect(page.getByRole('checkbox', { name: '牛乳を買う' })).toBeChecked()
})
```

```bash
npx playwright test --project=chromium
npx playwright test --project=chromium --ui   # 画面で1手ずつ確かめる
npx playwright show-report                    # 結果を見る
```

Playwrightはテストごとに新しいブラウザの状態を使うので、前のテストのタスクは残りません。

### 不安定なテストを避ける

- `waitForTimeout(3000)` のように決まった時間だけ待たない。`await expect(...)` は条件を満たすまで待ってくれる
- CSSのクラス名ではなく、`getByRole` や `getByLabel` で探す
- 確認ダイアログが出る操作では、**クリックする前に** `page.once('dialog', (dialog) => dialog.accept())` を書く

## Claudeにブラウザを操作させる

Playwright MCPを使うと、Claudeがブラウザを開いて画面を調べられます。上のテストとは別の道具で、くり返し実行するテストの代わりにはなりません。

```bash
claude mcp add playwright -- npx -y @playwright/mcp@latest
```

Claude Codeを起動し直し、`/mcp` で接続を確かめてから頼みます。

```
Playwright MCPで http://localhost:5173 を開き、タスクの追加と削除を試してください。
気付いた問題を報告してください。コードは変更しないでください。
```

ブラウザはClaudeの指示で動きます。ログイン中の業務システムではなく、手元の開発用の画面で使ってください。MCPについては[MCP基礎](13-ecosystem/01-mcp-basics.md)で説明します。

## CIで実行する

テストが安定したら、GitHubに送るたびに自動で実行できます。設定は[外部ツール連携](02-features/integration-tools.md#cicd連携)を参照してください。このアプリには `type-check` コマンドがないので、その行は消します（`npm run build` が型チェックも行います）。

## 次のステップ

1. **[単体テスト](06-development-process/06-unit-testing.md)** - テストする項目の選び方
2. **[結合テスト](06-development-process/07-integration-testing.md)** - APIやデータベースとの組み合わせ
3. **[E2Eテスト](06-development-process/08-e2e-testing.md)** - ブラウザテストを増やすとき

---

**ナビゲーション:**
- ⬅️ 前へ: [機能概要](02-features/README.md) - Claude Codeの全機能
- ➡️ 次へ: [開発プロセス](06-development-process/README.md) - 体系的な開発手法

**関連ドキュメント:**
- [簡単なアプリ作成](04-quick-tutorial.md) - テスト対象アプリの作成
- [デバッグサポート](02-features/debugging-support.md) - エラーの調べ方

**タグ** #初心者 #テスト
