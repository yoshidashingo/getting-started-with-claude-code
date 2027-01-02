# 簡単なアプリ作成チュートリアル

Claude Codeと一緒に、ブラウザで動くタスク管理アプリを作ります。小さく作り、自分の目で確かめ、次へ進む流れを体験します。

> コード例は2027年1月1日に、Node.js 24以降、Vite 8、React 19、TypeScript 7の組み合わせで型チェック・ビルド・テストを通しています。Claudeが作るコードはこの例と同じにはなりません。違っていても、各ステップの「確かめること」を満たせば先へ進めます。

## 作るもの

- タスクを追加、完了、削除できる
- すべて・未完了・完了済みで絞り込める
- ページを開き直してもタスクが残る

データはブラウザの中（localStorage）に保存します。ほかの端末とは共有されません。だれでも読める場所なので、パスワードなどは入れないでください。

## 事前準備

- [ログイン済みのClaude Code](03-getting-started.md)
- [Node.jsのLTS版](https://nodejs.org/)（`node --version` で24以上）
- [Git](https://git-scm.com/)（`git --version` で確認）
- VS Codeなどのエディタ

## ステップ1: 土台を作る

ターミナルで、アプリを置きたいフォルダに移動して実行します。`todo-app` というフォルダが既にあるときは、上書きせずに別の名前にしてください。

```bash
npm create vite@latest todo-app -- --template react-ts
cd todo-app
npm install
npm run dev
```

途中で質問されたら、追加の機能は選ばずに進めます。すぐに起動するか聞かれて「はい」を選んだ場合は、`npm install` と `npm run dev` が自動で行われています。

表示されたURL（通常は `http://localhost:5173/`）をブラウザで開き、最初の画面が出ることを確かめます。サーバーは動かしたまま、**もう1つターミナルを開いて** `todo-app` フォルダに移動してください。

### 元に戻せるようにする

変更を比べたり戻したりできるよう、最初の状態をGitに記録します。

```bash
git init
git status --short
git add .
git commit -m "Viteの初期状態"
```

`git status --short` に `node_modules` が出ていないことを確かめてから `git add` を実行します。名前とメールアドレスの設定を求められたら、[Gitの初期設定](https://git-scm.com/book/ja/v2/使い始める-最初のGitの構成)を行ってください。

## ステップ2: 計画を立てる

`todo-app` フォルダで `claude` を実行します。

### 手動モードに切り替える

この章は、**手動モード**で進めます。確認の回数は増えますが、編集の前に差分が出るので、Claudeが何をどう変えるのかを1つずつ見てから進められるからです。

計画を頼む前に `Shift+Tab` を押し、画面の下を手動（manual mode on）にします。環境によっては、次の自動モードで始まっているためです。

| | 手動モード | 自動モード |
|---|---|---|
| フォルダ内のファイルを読む | 確認なし | 確認なし |
| フォルダ内のファイルを編集する | 差分を見せて確認する | **確認なし** |
| `npm install` などのコマンド、外部との通信 | 多くは確認する | 人の代わりに、別のAIモデルが審査する。通れば確認なしで進む |

表は、許可ルール（allow）を設定していない場合です。許可ルールに当てはまる編集やコマンドは、確認も審査もなく実行されることがあります。

例外もあります。たとえば自動モードでも、`.git` やClaude Codeの設定など、一部の場所への書き込みは審査されます。環境によっては、フォルダ内の編集も審査の対象になります。どちらの場合も、審査するのはあなたではありません。詳しくは[公式の権限モードの説明](https://code.claude.com/docs/en/permission-modes)を見てください（2027年1月2日確認）。

自動モードの審査は、危険な操作を減らすためのものです。**安全を保証するものではなく、作ったものが正しいかも確かめません。** 確認が出なかったことを「問題がなかった」と受け取らないでください。自動モードを使ったときは、終わるたびに次を自分で見ます。

- `git status --short` と `git diff HEAD` で、頼んでいないファイルや行が変わっていないか。`??` が付いたファイルは、開いて中身を読む
- 実行したコマンドと、その結果
- ブラウザで操作した結果（[ステップ5](#ステップ5-自分で確かめる)の表）

### 計画を頼む

次のように頼みます。

```
/plan このフォルダのVite + React + TypeScriptアプリを、タスク管理アプリに作り替えます。

- タスクの追加、完了の切り替え、削除
- すべて・未完了・完了済みの絞り込み
- localStorageに保存し、開き直しても残す
- 保存や読み込みに失敗したら、画面で知らせる

新しいライブラリは追加しません。変更するファイルと順番を教えてください。
```

計画を読み、次の点を確かめます。

- 頼んでいない機能やライブラリが増えていないか
- ファイルが多すぎないか。この大きさなら3つ程度で足ります
- わからない言葉があれば「〇〇とは何ですか」と尋ねる

この章では計画を少しずつ実装するので、計画全体の実行はまだ始めません。計画の承認を求める画面が出たら、`Esc` で閉じます。ここで「auto mode」を含む選択肢を選ぶと、自動モードに切り替わって実装が始まります。計画が画面の横に出る環境では、何も入力せずに `Enter` を押すと実装が始まるので、押さずに次へ進みます。

閉じたら、画面の下が手動（manual mode on）になっているかをもう一度見ます。違っていれば `Shift+Tab` で切り替えます。

## ステップ3: データの扱いを作る

計画に納得したら、画面より先にデータの部分を頼みます。

```
計画の最初の部分だけを実装してください。

- src/todo.ts に、タスクの型、読み込み、保存、絞り込みを書く
- 保存データが壊れているときは、空の一覧として扱わず例外を投げる
- 画面はまだ変えない
```

コードの例です。

```ts
export type Todo = {
  id: string
  title: string
  completed: boolean
}

export type Filter = 'all' | 'active' | 'completed'

const STORAGE_KEY = 'todo-app:todos'

// 保存されている値は壊れている可能性があるので、形を確かめてから使う
function isTodo(value: unknown): value is Todo {
  if (typeof value !== 'object' || value === null) return false
  const todo = value as Record<string, unknown>
  return (
    typeof todo.id === 'string' &&
    typeof todo.title === 'string' &&
    typeof todo.completed === 'boolean'
  )
}

// 読み込めないときは例外を投げる。空の一覧として扱うと、次の保存で元のデータを消してしまう
export function loadTodos(): Todo[] {
  const saved = localStorage.getItem(STORAGE_KEY)
  if (saved === null) return []

  const value: unknown = JSON.parse(saved)
  if (!Array.isArray(value) || !value.every(isTodo)) {
    throw new Error('保存データの形式が正しくありません')
  }
  return value
}

export function saveTodos(todos: Todo[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos))
}

export function filterTodos(todos: Todo[], filter: Filter): Todo[] {
  if (filter === 'active') return todos.filter((todo) => !todo.completed)
  if (filter === 'completed') return todos.filter((todo) => todo.completed)
  return todos
}
```

**確かめること**

- `Todo` に、画面で必要な情報だけが入っている
- 壊れたデータを黙って空にしていない。空として扱うと、次に保存したとき元のデータが消えます

## ステップ4: 画面を作る

```
src/App.tsx を、src/todo.ts を使ったタスク管理の画面に置き換えてください。

- 入力欄には「新しいタスク」というラベルを付ける
- 空白だけのタスクは追加せず、メッセージを出す
- 保存に失敗したら、入力した文字を残したままメッセージを出す
- 別のタブで変更した内容を消さないよう、保存する直前に最新の一覧を読み直す
- キーボードだけでも操作できるよう、button や checkbox など標準の要素を使う
- src/App.css と src/index.css は、この画面に必要なものだけにする
```

<details>
<summary>src/App.tsx の例</summary>

```tsx
import { useState, type SubmitEvent } from 'react'
import { filterTodos, loadTodos, saveTodos, type Filter, type Todo } from './todo'
import './App.css'

const FILTERS: { value: Filter; label: string }[] = [
  { value: 'all', label: 'すべて' },
  { value: 'active', label: '未完了' },
  { value: 'completed', label: '完了済み' },
]

function loadInitialState(): { todos: Todo[]; loadFailed: boolean } {
  try {
    return { todos: loadTodos(), loadFailed: false }
  } catch {
    return { todos: [], loadFailed: true }
  }
}

function App() {
  const [initial] = useState(loadInitialState)
  const [todos, setTodos] = useState(initial.todos)
  const [filter, setFilter] = useState<Filter>('all')
  const [title, setTitle] = useState('')
  const [error, setError] = useState('')

  // 別のタブで変更されているかもしれないので、保存されている最新の一覧を変更する
  // 保存できたときだけ画面を更新し、画面と保存内容がずれないようにする
  function update(change: (latest: Todo[]) => Todo[]): boolean {
    try {
      const next = change(loadTodos())
      saveTodos(next)
      setTodos(next)
    } catch {
      setError('保存できませんでした。ブラウザの設定や空き容量を確認してください。')
      return false
    }
    setError('')
    return true
  }

  function handleAdd(event: SubmitEvent) {
    event.preventDefault()
    const trimmed = title.trim()
    if (trimmed === '') {
      setError('タスクを入力してください。')
      return
    }
    const added = update((latest) => [
      ...latest,
      { id: crypto.randomUUID(), title: trimmed, completed: false },
    ])
    if (added) setTitle('')
  }

  // 反転ではなく、画面で選んだ状態を保存する。別のタブで先に完了にされていても戻らない
  function handleToggle(id: string, completed: boolean) {
    update((latest) =>
      latest.map((todo) => (todo.id === id ? { ...todo, completed } : todo)),
    )
  }

  function handleDelete(id: string) {
    update((latest) => latest.filter((todo) => todo.id !== id))
  }

  if (initial.loadFailed) {
    return (
      <main className="app">
        <h1>タスク管理</h1>
        <p role="alert">
          保存データを読み込めません。元のデータを残すため、操作を止めています。
        </p>
      </main>
    )
  }

  const visibleTodos = filterTodos(todos, filter)

  return (
    <main className="app">
      <h1>タスク管理</h1>

      <form className="add-form" onSubmit={handleAdd}>
        <label htmlFor="new-todo">新しいタスク</label>
        <input
          id="new-todo"
          value={title}
          maxLength={100}
          onChange={(event) => setTitle(event.target.value)}
        />
        <button type="submit">追加</button>
      </form>

      {error && <p role="alert">{error}</p>}

      <div className="filters" role="group" aria-label="表示するタスク">
        {FILTERS.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={filter === value}
            onClick={() => setFilter(value)}
          >
            {label}
          </button>
        ))}
      </div>

      {visibleTodos.length === 0 ? (
        <p>表示するタスクはありません。</p>
      ) : (
        <ul className="todo-list">
          {visibleTodos.map((todo) => (
            <li key={todo.id}>
              <label>
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={(event) => handleToggle(todo.id, event.target.checked)}
                />
                <span>{todo.title}</span>
              </label>
              <button
                type="button"
                aria-label={`${todo.title}を削除`}
                onClick={() => handleDelete(todo.id)}
              >
                削除
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  )
}

export default App
```

</details>

<details>
<summary>src/App.css の例</summary>

```css
.app {
  box-sizing: border-box;
  max-width: 40rem;
  margin: 0 auto;
  padding: 1.5rem;
  text-align: left;
}

.app button,
.app input {
  font: inherit;
}

.add-form {
  display: flex;
  flex-wrap: wrap;
  gap: 0.5rem;
}

.add-form label {
  width: 100%;
}

.add-form input {
  flex: 1;
  min-width: 0;
  padding: 0.5rem;
}

.filters {
  display: flex;
  gap: 0.5rem;
  margin: 1rem 0;
}

.filters button[aria-pressed='true'] {
  font-weight: bold;
  text-decoration: underline;
}

.todo-list {
  padding: 0;
  list-style: none;
}

.todo-list li {
  display: flex;
  justify-content: space-between;
  gap: 1rem;
  padding: 0.5rem 0;
  border-bottom: 1px solid #ccc;
}

.todo-list span {
  overflow-wrap: anywhere;
}

.todo-list input:checked + span {
  text-decoration: line-through;
}
```

</details>

<details>
<summary>src/index.css の例</summary>

```css
:root {
  font-family: system-ui, sans-serif;
  line-height: 1.5;
  color-scheme: light dark;
}

body {
  margin: 0;
}
```

</details>

`src/main.tsx` は最初に作られたまま使います。ブラウザの表示言語を正しく伝えるため、`index.html` の `<html lang="en">` は `<html lang="ja">` に変えます。

保存する直前に読み直すので、別のタブで先に追加したタスクは残ります。2つのタブでまったく同時に保存したときは、片方が消えることがあります。この教材では、そこまでは扱いません。

## ステップ5: 自分で確かめる

ブラウザで次を試します。「動いた」と言われても、必ず自分で見てください。

| 操作 | 期待する結果 |
|---|---|
| 「牛乳を買う」と入力して追加する | 一覧に出て、入力欄が空になる |
| 何も入力せずに追加する | メッセージが出て、一覧は増えない |
| 日本語の変換を `Enter` で確定する | 確定だけが行われ、タスクは追加されない |
| チェックを付け、「未完了」を選ぶ | そのタスクが消える。「完了済み」では出る |
| ページを再読み込みする | タスクと完了の状態が残っている |
| 2つのタブで開き、それぞれでタスクを追加する | 再読み込みすると両方のタスクがある |
| `Tab` と `Space` だけで操作する | 今いる場所が見え、チェックや削除ができる |

ターミナルでは、型の誤りがないことと、公開用のファイルを作れることを確かめます。

```bash
npm run build
npm run lint
```

### うまくいかないとき

画面が真っ白なら、ブラウザの開発者ツールを開き、Consoleの赤いメッセージを見ます。次の情報をまとめてClaudeに渡します。

```
タスクを追加すると画面が真っ白になります。

操作: 「牛乳を買う」と入力して「追加」を押した
期待: 一覧に表示される
実際: 画面全体が白くなる
Consoleのエラー: [メッセージの全文を貼り付け]

原因を説明してから、必要な部分だけ直してください。
```

同じ直し方を2回試しても解決しないときは、「試したことと結果を整理し、別の原因を3つ挙げて」と頼むと、行き詰まりから抜けやすくなります。

## ステップ6: 変更を記録する

```bash
git status --short
git diff
```

変更されたファイルが予定どおりか読みます。終わったら記録します。

```bash
git add src index.html
git commit -m "タスク管理アプリを作成"
```

直前の変更を取り消したいときは、Claude Codeの中で `/rewind` を使うと、Claudeが編集する前の時点に戻せます。コマンドで行った変更は戻らないことがあるので、区切りごとのコミットも続けてください。

## ステップ7: 機能を1つ足す

次の中から**1つだけ**選び、計画、実装、確認、コミットを自分で回してみましょう。

- タスクの文字を後から編集できる
- 完了済みをまとめて削除する（間違えて押したときの戻し方も考える）
- タスクを文字で検索する
- 期限を付ける（期限のない古いデータも読めるようにする）

複数の機能を一度に頼むと、どの変更で問題が起きたか分かりにくくなります。

## 次のステップ

- **[テスト基礎](05-testing-basics.md)** - このアプリに自動テストを付ける
- **[機能概要](02-features/README.md)** - Claude Codeのほかの使い方
- **[デバッグサポート](02-features/debugging-support.md)** - エラーの調べ方
- **[コードレビュー](02-features/code-review.md)** - 変更を見直す

---

**ナビゲーション:**
- ⬅️ 前へ: [セットアップガイド](03-getting-started.md) - 環境構築の詳細
- ➡️ 次へ: [機能概要](02-features/README.md) - Claude Codeの全機能

**関連ドキュメント:**
- [サンプル集](08-examples/README.md) - より多くの実践例
- [開発プロセス](06-development-process/README.md) - 体系的な開発手法

**タグ** #初心者 #チュートリアル
