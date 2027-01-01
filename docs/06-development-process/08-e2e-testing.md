# E2Eテスト

エンドツーエンドテスト仕様書の作成とClaude Codeを活用したブラウザ自動化テストについて説明します。Playwrightを使ったユーザーシナリオのテストを学習できます。

## E2Eテストとは

E2E（End-to-End）テストは、アプリケーション全体を通してユーザーの実際の操作フローを再現し、システム全体が期待通りに動作することを検証するテストです。フロントエンドからバックエンド、データベースまでの全体的な動作を確認します。

### E2Eテストの特徴

- **ユーザー視点**: 実際のユーザー操作を模擬
- **システム全体**: 全コンポーネントの連携を検証
- **ブラウザ自動化**: 実際のブラウザでの動作確認
- **シナリオベース**: ビジネス要件に基づくテストケース

## Claude CodeでのE2Eテスト設計

### ユーザーシナリオテスト仕様書の作成

**プロンプト例:**
```
ECサイトのE2Eテスト仕様書を作成してください。

対象機能:
- ユーザー登録・ログイン
- 商品検索・閲覧
- カート操作
- 注文処理
- 決済処理

テスト観点:
- ハッピーパス（正常系）
- エラーハンドリング
- ユーザビリティ
- レスポンシブ対応
- アクセシビリティ

各テストケースについて:
- ユーザーストーリー
- 前提条件
- テスト手順
- 期待結果
- 検証ポイント
```

**生成される仕様書:**
```markdown
# ECサイト E2Eテスト仕様書

## テスト概要

### 目的
ECサイトの主要な購買フローがエンドツーエンドで正常に動作することを検証する

### 対象ブラウザ
- Chrome (最新版)
- Firefox (最新版)
- Safari (最新版)
- Edge (最新版)

### テスト環境
- ステージング環境
- テスト用決済システム
- テスト用メールサーバー

## テストシナリオ

### TS001: 新規ユーザー登録から初回購入まで（ハッピーパス）

**ユーザーストーリー**: 
新規ユーザーとして、アカウント作成から商品購入まで一連の流れを完了したい

**前提条件**:
- ブラウザが起動している
- ECサイトのトップページにアクセス可能
- テスト用クレジットカード情報が利用可能

**テスト手順**:
1. トップページにアクセス
2. 「新規登録」ボタンをクリック
3. ユーザー情報を入力して登録
4. メール認証を完了
5. 商品を検索して選択
6. カートに追加
7. 購入手続きを進める
8. 決済情報を入力
9. 注文を確定

**期待結果**:
- 各ステップが正常に完了する
- 注文確認メールが送信される
- 注文履歴に記録される
- 在庫が正しく減算される

**検証ポイント**:
- フォームバリデーションが適切に動作
- ページ遷移がスムーズ
- エラーメッセージが適切に表示
- レスポンス時間が許容範囲内

### TS002: 既存ユーザーのリピート購入

**ユーザーストーリー**: 
既存ユーザーとして、過去の購入履歴を参考に再度商品を購入したい

**前提条件**:
- 既存のユーザーアカウントが存在
- 過去の購入履歴がある
- 保存済みの配送先・決済情報がある

**テスト手順**:
1. ログインページからサインイン
2. マイページで購入履歴を確認
3. 「再度購入」ボタンをクリック
4. カート内容を確認・調整
5. 保存済み情報で決済を完了

**期待結果**:
- ログインが正常に完了
- 購入履歴が正しく表示
- 保存済み情報が適用される
- 決済が正常に処理される

### TS003: カート操作とセッション管理

**ユーザーストーリー**: 
商品をカートに入れた後、一度サイトを離れても情報が保持されていてほしい

**前提条件**:
- ユーザーがログイン済み
- 商品がカートに追加済み

**テスト手順**:
1. 商品をカートに追加
2. ブラウザを閉じる
3. 再度サイトにアクセス
4. ログイン
5. カート内容を確認

**期待結果**:
- カート内容が保持されている
- 商品の価格・在庫状況が最新
- セッションが適切に復元される

### TS004: エラーハンドリング（異常系）

**ユーザーストーリー**: 
システムエラーが発生した場合でも、適切なメッセージが表示され、復旧できる

**前提条件**:
- 決済システムが一時的に利用不可
- または在庫切れ商品をカートに保持

**テスト手順**:
1. 在庫切れ商品で決済を試行
2. 決済エラーが発生
3. エラーメッセージを確認
4. 代替商品を選択
5. 再度決済を実行

**期待結果**:
- 適切なエラーメッセージが表示
- ユーザーが次のアクションを理解できる
- データの整合性が保たれる
- 復旧手順が明確

### TS005: レスポンシブ対応（モバイル）

**ユーザーストーリー**: 
スマートフォンからでも快適に商品を購入したい

**前提条件**:
- モバイルブラウザでアクセス
- タッチ操作が可能

**テスト手順**:
1. モバイルビューでサイトにアクセス
2. ハンバーガーメニューを操作
3. 商品検索・フィルタリング
4. 商品詳細ページでスワイプ操作
5. カート・決済フローを完了

**期待結果**:
- レイアウトが適切に調整される
- タッチ操作が正常に動作
- 文字・ボタンサイズが適切
- スクロール・ズームが快適
```

## Playwrightでの自動化

### 準備

[テスト基礎](../05-testing-basics.md#ブラウザでのテスト)の手順でPlaywrightを導入し、`baseURL` と `webServer` を設定します。テストには自分の開発環境かテスト環境を使い、本番のサイトで登録や注文を繰り返さないでください。

Playwright MCPは、Claudeがブラウザを操作して画面を調べるための道具です。調べた結果をもとにテストを書いてもらい、**くり返しの実行は `npx playwright test`** で行います。

**プロンプト例:**
```
上の仕様書の TS001 を、Playwright Test のテストにしてください。

- 実際の画面を調べ、存在するラベルやボタンの名前で要素を探す
- テストごとに新しいアカウントを作り、ほかのテストの結果に頼らない
- 決まった時間の待機（waitForTimeout）は使わない
- 終わったらテストを実行し、失敗したら原因を説明する
```

### テストの例

次の例は、想定したECサイトの画面に合わせた見本です。要素の名前は、自分のアプリに合わせて変えてください。

```typescript
// e2e/fixtures.ts
import { test as base, expect, type Page } from '@playwright/test';

// テストごとに、ほかと重ならないアカウントを作って登録を済ませる
export const test = base.extend<{ shopPage: Page }>({
  shopPage: async ({ page }, use) => {
    const email = `e2e-${crypto.randomUUID()}@example.com`;

    await page.goto('/signup');
    await page.getByLabel('メールアドレス').fill(email);
    await page.getByLabel('パスワード', { exact: true }).fill('Test-Passw0rd!');
    await page.getByLabel('利用規約に同意する').check();
    await page.getByRole('button', { name: '登録' }).click();
    await expect(page.getByRole('heading', { name: 'ようこそ' })).toBeVisible();

    await use(page);
  },
});

export { expect };
```

```typescript
// e2e/cart.spec.ts
import { test, expect } from './fixtures';

test('カートの数量を変えると合計が変わる', async ({ shopPage: page }) => {
  await page.goto('/products');
  await page.getByRole('link', { name: 'ノートブック' }).first().click();
  await page.getByRole('button', { name: 'カートに追加' }).click();
  await page.goto('/cart');

  // 変更する前の金額を確かめてから操作する
  const total = page.getByTestId('cart-total');
  await expect(total).toHaveText('500円');

  await page.getByLabel('数量').fill('2');
  await expect(total).toHaveText('1,000円');
});

test('再読み込みしてもカートが残る', async ({ shopPage: page }) => {
  await page.goto('/products');
  await page.getByRole('link', { name: 'ノートブック' }).first().click();
  await page.getByRole('button', { name: 'カートに追加' }).click();

  await page.goto('/cart');
  await page.reload();
  await expect(page.getByRole('listitem')).toHaveCount(1);
});
```

`await expect(...)` は、条件を満たすまで自動で待ちます。金額を変数に取り出して比べると、画面が変わる途中の値を読んでしまうことがあります。

作ったアカウントや注文は、テスト環境ごと初期化するか、テストのあとに削除します。

### 決済のテスト

本物のカード番号は使いません。決済サービスが公開しているテスト用の番号と環境を使います。有効期限は、固定の年を書くといつか切れるので、計算で作ります。

```typescript
const year = String((new Date().getFullYear() + 2) % 100).padStart(2, '0');
await page.getByLabel('有効期限').fill(`12/${year}`);
```

### ビジュアルリグレッションテスト

画面の画像を保存し、次回との違いを調べます。

```typescript
test('商品一覧の見た目', async ({ page }) => {
  await page.goto('/products');
  await expect(page.getByRole('heading', { name: '商品一覧' })).toBeVisible();
  await expect(page).toHaveScreenshot('products.png', {
    mask: [page.getByTestId('current-time')], // 毎回変わる部分を除く
  });
});
```

初回は比べる画像がないため失敗し、画像が作られます。内容を目で確かめてからコミットします。文字の描き方はOSで違うので、画像を作る環境と比べる環境をそろえてください。意図した変更なら `npx playwright test --update-snapshots` で更新します。

### アクセシビリティテスト

```bash
npm install -D @axe-core/playwright
```

```typescript
import AxeBuilder from '@axe-core/playwright';
import { test, expect } from '@playwright/test';

test('自動で見つかるアクセシビリティの問題がない', async ({ page }) => {
  await page.goto('/signup');
  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations).toEqual([]);
});

test('キーボードだけで登録画面を操作できる', async ({ page }) => {
  await page.goto('/signup');
  const email = page.getByLabel('メールアドレス');
  await email.focus();
  await page.keyboard.press('Tab');
  await expect(page.getByLabel('パスワード', { exact: true })).toBeFocused();
});
```

`<nav>` や `<ul>` は、`role` 属性を書かなくても役割が伝わります。属性があるかどうかではなく、`getByRole('navigation')` で見つかるかを確かめます。

自動の検査で見つかるのは問題の一部です。キーボードでの操作と、読み上げソフトでの確認も行ってください。

## パフォーマンステスト

Googleが利用者の体験の目安として示しているCore Web Vitalsは、次の3つです。

| 指標 | 意味 | 良好の目安 |
|---|---|---|
| LCP | 主な内容が表示されるまでの時間 | 2.5秒以下 |
| INP | 操作してから画面が反応するまでの時間 | 200ミリ秒以下 |
| CLS | 表示中のレイアウトのずれ | 0.1以下 |

以前のFIDは、2024年3月にINPへ置き換わりました。

手元での確認には、ChromeのLighthouseを使います。INPは実際の操作が必要なので、Lighthouseの結果だけでは分かりません。公開後に `web-vitals` ライブラリなどで、利用者の環境での値を集めます。最新の定義は[web.dev](https://web.dev/articles/vitals)で確認してください。

E2Eテストの中で時間を測ると、実行する機械の混み具合で結果が変わります。機能が動くかを確かめるテストとは分けてください。

## 次のステップ

E2Eテストを理解したら：

1. **[テスト基礎](../05-testing-basics.md)** - Playwright MCPの詳細設定
2. **[ビルド自動化](09-build-automation.md)** - CI/CDでのテスト実行
3. **[チーム開発](../07-team-development/README.md)** - チームでのテスト運用

---

**関連ドキュメント:**
- [結合テスト](07-integration-testing.md) - 結合テストとの組み合わせ
- [単体テスト](06-unit-testing.md) - テストピラミッドの理解
- [統合ツール](../02-features/integration-tools.md) - Playwright MCP連携

**タグ** #中級者 #テスト
