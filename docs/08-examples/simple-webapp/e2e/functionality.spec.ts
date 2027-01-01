import { test, expect } from '@playwright/test';

test.describe('User Management Functionality Test', () => {
  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    // LocalStorageをクリア
    await page.evaluate(() => localStorage.clear());
    await page.reload();
  });

  test('should add a user and see it in the list', async ({ page }) => {
    // ユーザーを追加
    await page.getByPlaceholder('ユーザー名を入力', { exact: true }).fill('Test User');
    await page.getByPlaceholder('メールアドレスを入力', { exact: true }).fill('test@example.com');
    await page.getByRole('button', { name: 'ユーザーを追加', exact: true }).click();
    
    // ユーザーが表示されることを確認
    await expect(page.locator('text=Test User')).toBeVisible();
    await expect(page.locator('text=test@example.com')).toBeVisible();
    
    console.log('✅ ユーザー追加機能が正常に動作しました');
  });
  
  test('should show validation errors for empty form', async ({ page }) => {
    // 空のフォームではボタンが無効。送信ショートカットでも検証する。
    await expect(page.getByRole('button', { name: 'ユーザーを追加', exact: true })).toBeDisabled();
    await page.getByLabel('メールアドレス').press('Control+Enter');
    
    // バリデーションエラーが表示されることを確認
    await expect(page.getByText('ユーザー名は必須です', { exact: true })).toBeVisible();
    
    console.log('✅ フォームバリデーション機能が正常に動作しました');
  });
});
