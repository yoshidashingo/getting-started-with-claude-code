import { test, expect } from '@playwright/test';

test.describe('User Management App', () => {
  test.beforeEach(async ({ page }) => {
    // 各テスト前にページを訪問し、LocalStorageをクリア
    await page.goto('/');
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('should display the main interface correctly', async ({ page }) => {
    await expect(page.locator('h1')).toContainText('ユーザー管理システム');
    await expect(page.getByRole('region', { name: '新しいユーザーを追加', exact: true })).toBeVisible();
    await expect(page.getByRole('region', { name: '統計情報', exact: true })).toBeVisible();
    await expect(page.getByRole('region', { name: 'ユーザー検索', exact: true })).toBeVisible();
  });

  test('should add a new user successfully', async ({ page }) => {
    // フォームに入力
    await page.getByPlaceholder('ユーザー名を入力', { exact: true }).fill('John Doe');
    await page.getByPlaceholder('メールアドレスを入力', { exact: true }).fill('john@example.com');
    
    // 追加ボタンをクリック
    await page.getByRole('button', { name: 'ユーザーを追加', exact: true }).click();
    
    // ユーザーが追加されたことを確認
    await expect(page.locator('text=John Doe')).toBeVisible();
    await expect(page.locator('text=john@example.com')).toBeVisible();
    
    // 統計が更新されたことを確認
    await expect(page.getByLabel('ユーザー数: 1件', { exact: true })).toBeVisible();
  });

  test('should validate form inputs', async ({ page }) => {
    // 空のフォームで送信を試行
    const submit = page.getByRole('button', { name: 'ユーザーを追加', exact: true });
    await expect(submit).toBeDisabled();
    await page.getByLabel('メールアドレス').press('Control+Enter');
    
    // バリデーションエラーが表示されることを確認
    await expect(page.locator('text=ユーザー名は必須です')).toBeVisible();
    await expect(page.locator('text=メールアドレスは必須です')).toBeVisible();
    
    // 無効なメールアドレスでテスト
    await page.getByPlaceholder('ユーザー名を入力', { exact: true }).fill('John Doe');
    await page.getByPlaceholder('メールアドレスを入力', { exact: true }).fill('invalid-email');
    await submit.click();
    
    await expect(page.locator('text=有効なメールアドレスを入力してください')).toBeVisible();
  });

  test('should search users correctly', async ({ page }) => {
    // 複数のユーザーを追加
    const users = [
      { name: 'John Doe', email: 'john@example.com' },
      { name: 'Jane Smith', email: 'jane@example.com' },
      { name: 'Bob Johnson', email: 'bob@test.com' },
    ];

    for (const user of users) {
      await page.getByPlaceholder('ユーザー名を入力', { exact: true }).fill(user.name);
      await page.getByPlaceholder('メールアドレスを入力', { exact: true }).fill(user.email);
      await page.getByRole('button', { name: 'ユーザーを追加', exact: true }).click();
      
      // フォームがクリアされるまで待機
      await expect(page.getByPlaceholder('ユーザー名を入力', { exact: true })).toHaveValue('');
    }

    // 検索機能をテスト
    // John は Bob Johnson にも一致するため、John Doe に固有の部分で検索する。
    await page.getByRole('textbox', { name: '検索クエリ' }).fill('John Do');
    
    // 検索の反映を待ち、表示件数も確認
    await expect(page.getByText('1 件 / 全 3 件', { exact: true })).toBeVisible();

    // 検索結果を確認
    await expect(page.locator('text=John Doe')).toBeVisible();
    await expect(page.locator('text=Jane Smith')).not.toBeVisible();
    await expect(page.locator('text=Bob Johnson')).not.toBeVisible();
    
    // 検索をクリア
    await page.getByRole('button', { name: '検索をクリア', exact: true }).click();
    
    // すべてのユーザーが再表示されることを確認
    await expect(page.locator('text=John Doe')).toBeVisible();
    await expect(page.locator('text=Jane Smith')).toBeVisible();
    await expect(page.locator('text=Bob Johnson')).toBeVisible();
  });

  test('should edit user information', async ({ page }) => {
    // ユーザーを追加
    await page.getByPlaceholder('ユーザー名を入力', { exact: true }).fill('John Doe');
    await page.getByPlaceholder('メールアドレスを入力', { exact: true }).fill('john@example.com');
    await page.getByRole('button', { name: 'ユーザーを追加', exact: true }).click();
    
    // 編集ボタンをクリック
    await page.getByRole('button', { name: 'John Doeを編集' }).click();
    
    // 編集フォームが表示されることを確認
    const name = page.getByRole('textbox', { name: 'ユーザー名を編集' });
    const email = page.getByRole('textbox', { name: 'メールアドレスを編集' });
    await expect(name).toBeVisible();
    await expect(name).toHaveValue('John Doe');
    await expect(email).toBeVisible();
    await expect(email).toHaveValue('john@example.com');
    
    // 名前とメールアドレスを変更
    await name.fill('John Smith');
    await email.fill('jsmith@example.com');
    
    // 保存ボタンをクリック
    await page.getByRole('button', { name: '変更を保存' }).click();
    
    // 変更が反映されることを確認
    await expect(page.locator('text=John Smith')).toBeVisible();
    await expect(page.locator('text=John Doe')).not.toBeVisible();
    await page.reload();
    await expect(page.getByText('John Smith', { exact: true })).toBeVisible();
    await expect(page.getByText('jsmith@example.com', { exact: true })).toBeVisible();
    await expect(page.getByText('John Doe', { exact: true })).toHaveCount(0);
  });

  test('should delete user with confirmation', async ({ page }) => {
    // ユーザーを追加
    await page.getByPlaceholder('ユーザー名を入力', { exact: true }).fill('John Doe');
    await page.getByPlaceholder('メールアドレスを入力', { exact: true }).fill('john@example.com');
    await page.getByRole('button', { name: 'ユーザーを追加', exact: true }).click();

    // 確認を受け取ってから承認する。
    const confirmation = page.waitForEvent('dialog').then(async dialog => {
      const message = dialog.message();
      await dialog.accept();
      return message;
    });

    // 削除ボタンをクリック
    const [message] = await Promise.all([
      confirmation,
      page.getByRole('button', { name: 'John Doeを削除' }).click(),
    ]);
    expect(message).toContain('John Doe');
    expect(message).toContain('削除しますか');
    
    // ユーザーが削除されることを確認
    await expect(page.locator('text=John Doe')).not.toBeVisible();
    await expect(page.getByLabel('ユーザー数: 0件', { exact: true })).toBeVisible();
    await page.reload();
    await expect(page.getByRole('heading', { name: 'ユーザーがいません', exact: true })).toBeVisible();
    await expect(page.getByLabel('ユーザー数: 0件', { exact: true })).toBeVisible();
  });

  test('should cancel delete when confirmation is rejected', async ({ page }) => {
    // ユーザーを追加
    await page.getByPlaceholder('ユーザー名を入力', { exact: true }).fill('John Doe');
    await page.getByPlaceholder('メールアドレスを入力', { exact: true }).fill('john@example.com');
    await page.getByRole('button', { name: 'ユーザーを追加', exact: true }).click();
    
    // 削除ダイアログをキャンセル
    const cancellation = page.waitForEvent('dialog').then(dialog => dialog.dismiss());
    
    // 削除ボタンをクリック
    await Promise.all([
      cancellation,
      page.getByRole('button', { name: 'John Doeを削除' }).click(),
    ]);
    
    // ユーザーが削除されないことを確認
    await expect(page.locator('text=John Doe')).toBeVisible();
    await expect(page.getByLabel('ユーザー数: 1件', { exact: true })).toBeVisible();
  });

  test('should persist data in localStorage', async ({ page }) => {
    // ユーザーを追加
    await page.getByPlaceholder('ユーザー名を入力', { exact: true }).fill('John Doe');
    await page.getByPlaceholder('メールアドレスを入力', { exact: true }).fill('john@example.com');
    await page.getByRole('button', { name: 'ユーザーを追加', exact: true }).click();
    await expect(page.getByText('John Doe', { exact: true })).toBeVisible();
    
    // ページをリロード
    await page.reload();
    
    // データが保持されていることを確認
    await expect(page.locator('text=John Doe')).toBeVisible();
    await expect(page.locator('text=john@example.com')).toBeVisible();
    await expect(page.getByLabel('ユーザー数: 1件', { exact: true })).toBeVisible();
  });

  test('should handle keyboard navigation', async ({ page }) => {
    // ユーザーを追加
    await page.getByPlaceholder('ユーザー名を入力', { exact: true }).fill('John Doe');
    await page.getByPlaceholder('メールアドレスを入力', { exact: true }).fill('john@example.com');
    
    // Enterキーで送信
    await page.getByPlaceholder('メールアドレスを入力', { exact: true }).press('Enter');
    
    // ユーザーが追加されることを確認
    await expect(page.locator('text=John Doe')).toBeVisible();
  });

  test('should be responsive on mobile devices', async ({ page }) => {
    // モバイルビューポートに設定
    await page.setViewportSize({ width: 375, height: 667 });
    
    // 基本的な要素が表示されることを確認
    await expect(page.locator('h1')).toBeVisible();
    await expect(page.getByRole('region', { name: '新しいユーザーを追加', exact: true })).toBeVisible();
    
    // フォームが使用可能であることを確認
    await page.getByPlaceholder('ユーザー名を入力', { exact: true }).fill('Mobile User');
    await page.getByPlaceholder('メールアドレスを入力', { exact: true }).fill('mobile@example.com');
    await page.getByRole('button', { name: 'ユーザーを追加', exact: true }).click();
    
    await expect(page.locator('text=Mobile User')).toBeVisible();
  });

  test('should show empty state when no users exist', async ({ page }) => {
    // 空状態のメッセージが表示されることを確認
    await expect(page.getByRole('heading', { name: 'ユーザーがいません', exact: true })).toBeVisible();
    await expect(page.getByText('新しいユーザーを追加して始めましょう。上のフォームからユーザー情報を入力できます。', { exact: true })).toBeVisible();
  });

  test('should show search empty state', async ({ page }) => {
    // ユーザーを追加
    await page.getByPlaceholder('ユーザー名を入力', { exact: true }).fill('John Doe');
    await page.getByPlaceholder('メールアドレスを入力', { exact: true }).fill('john@example.com');
    await page.getByRole('button', { name: 'ユーザーを追加', exact: true }).click();
    
    // 存在しないユーザーを検索
    await page.getByRole('textbox', { name: '検索クエリ' }).fill('NonExistent');
    
    // 検索結果なしのメッセージが表示されることを確認
    await expect(page.getByRole('heading', { name: '検索結果が見つかりません', exact: true })).toBeVisible();
  });

  test('should handle duplicate email validation', async ({ page }) => {
    // 最初のユーザーを追加
    await page.getByPlaceholder('ユーザー名を入力', { exact: true }).fill('John Doe');
    await page.getByPlaceholder('メールアドレスを入力', { exact: true }).fill('john@example.com');
    await page.getByRole('button', { name: 'ユーザーを追加', exact: true }).click();
    
    // 同じメールアドレスで別のユーザーを追加しようとする
    await page.getByPlaceholder('ユーザー名を入力', { exact: true }).fill('Jane Doe');
    await page.getByPlaceholder('メールアドレスを入力', { exact: true }).fill('john@example.com');
    await page.getByRole('button', { name: 'ユーザーを追加', exact: true }).click();
    
    // 重複エラーが表示されることを確認
    await expect(page.locator('text=このメールアドレスは既に使用されています')).toBeVisible();
    await expect(page.getByText('John Doe', { exact: true })).toBeVisible();
    await expect(page.getByText('Jane Doe', { exact: true })).toHaveCount(0);
  });
});
