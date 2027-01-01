import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from './App';

const KEY = 'userManagementApp_users';
let stored: Map<string, string>;

const names = (): string[] =>
  JSON.parse(stored.get(KEY) ?? '{"users":[]}').users.map(
    (u: { name: string }) => u.name
  );

const add = async (name: string, email: string): Promise<void> => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText(/^ユーザー名/), name);
  await user.type(screen.getByLabelText(/^メールアドレス/), email);
  await user.click(screen.getByLabelText('ユーザーを追加'));
};

describe('App', () => {
  beforeEach(() => {
    stored = new Map();
    vi.mocked(localStorage.getItem).mockImplementation(
      (key) => stored.get(key) ?? null
    );
    vi.mocked(localStorage.setItem).mockImplementation((key, value) => {
      stored.set(key, value);
    });
  });

  it('adds, searches and deletes users', async () => {
    const user = userEvent.setup();
    render(<App />);
    await add('Alice', 'alice@example.com');
    await add('Bob', 'bob@example.com');
    expect(names()).toEqual(['Alice', 'Bob']);

    await user.type(screen.getByLabelText('検索クエリ'), ' bob ');
    expect(screen.getByText('1 件 / 全 2 件')).toBeVisible();
    expect(screen.queryByLabelText('Aliceを編集')).not.toBeInTheDocument();
    await user.keyboard('{Enter}{Escape}');
    expect(screen.getByLabelText('Aliceを編集')).toBeVisible();

    vi.spyOn(window, 'confirm').mockReturnValueOnce(true);
    await user.click(screen.getByLabelText('Aliceを削除'));
    expect(names()).toEqual(['Bob']);
  });

  it('shows field errors and clears them on reset', async () => {
    const user = userEvent.setup();
    render(<App />);
    await add('Alice', 'not-an-email');
    expect(
      screen.getByText('有効なメールアドレスを入力してください')
    ).toBeVisible();
    expect(names()).toEqual([]);
    await user.type(screen.getByLabelText(/^メールアドレス/), '@example.com');
    expect(
      screen.queryByText('有効なメールアドレスを入力してください')
    ).not.toBeInTheDocument();
    await user.click(screen.getByLabelText('フォームをリセット'));
    expect(screen.getByLabelText(/^ユーザー名/)).toHaveValue('');
  });

  it('does not overwrite a change made in another tab', async () => {
    render(<App />);
    stored.set(
      KEY,
      JSON.stringify({
        users: [
          {
            id: 'other',
            name: 'Other Tab',
            email: 'other@example.com',
            createdAt: '2025-01-01',
            updatedAt: '2025-01-01',
          },
        ],
      })
    );
    await add('Alice', 'alice@example.com');
    expect(
      screen.getByText(/ほかのタブでデータが変更されました/)
    ).toBeVisible();
    expect(screen.getByLabelText(/^ユーザー名/)).toHaveValue('Alice');
    expect(names()).toEqual(['Other Tab']);
  });

  it('detects a change saved right after the first read', async () => {
    const other = JSON.stringify({ users: [] });
    vi.mocked(localStorage.getItem).mockImplementationOnce(() => {
      stored.set(KEY, other);
      return null;
    });
    render(<App />);
    await add('Alice', 'alice@example.com');
    expect(
      screen.getByText(/ほかのタブでデータが変更されました/)
    ).toBeVisible();
    expect(stored.get(KEY)).toBe(other);
  });

  it('checks for other tabs only after getting the lock', async () => {
    const other = JSON.stringify({ users: [] });
    const request = vi.fn(async (_name: string, action: () => unknown) => {
      // ロックを待つ間に、ほかのタブが保存した
      stored.set(KEY, other);
      return action();
    });
    vi.stubGlobal(
      'navigator',
      Object.create(navigator, { locks: { value: { request } } })
    );
    try {
      render(<App />);
      await add('Alice', 'alice@example.com');
      expect(request).toHaveBeenCalledTimes(1);
      expect(
        screen.getByText(/ほかのタブでデータが変更されました/)
      ).toBeVisible();
      expect(stored.get(KEY)).toBe(other);
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('keeps the focus and the draft when saving takes time and fails', async () => {
    const user = userEvent.setup();
    render(<App />);
    await add('Alice', 'alice@example.com');
    await user.click(screen.getByLabelText('Aliceを編集'));
    const input = screen.getByDisplayValue('Alice');
    await user.type(input, 'X');

    let release = (): void => {};
    const request = async (
      _name: string,
      action: () => unknown
    ): Promise<unknown> => {
      await new Promise<void>((resolve) => (release = resolve));
      return action();
    };
    vi.stubGlobal(
      'navigator',
      Object.create(navigator, { locks: { value: { request } } })
    );
    try {
      vi.mocked(localStorage.setItem).mockImplementationOnce(() => {
        throw new Error('Quota');
      });
      await user.keyboard('{Enter}');
      expect(await screen.findByText('保存中...')).toBeVisible();
      // disabledにすると、ブラウザではフォーカスが外れる
      expect(input).toBeEnabled();
      await user.keyboard('{Escape}');
      release();
      expect(await screen.findByText(/データの保存に失敗/)).toBeVisible();
      expect(input).toHaveFocus();
      expect(input).toHaveValue('AliceX');
    } finally {
      vi.unstubAllGlobals();
    }
  });

  it('keeps an edit in progress when deleting another user fails', async () => {
    const user = userEvent.setup();
    render(<App />);
    await add('Alice', 'alice@example.com');
    await add('Bob', 'bob@example.com');
    await user.click(screen.getByLabelText('Aliceを編集'));
    await user.type(screen.getByDisplayValue('Alice'), 'X');

    vi.spyOn(window, 'confirm').mockReturnValueOnce(true);
    vi.spyOn(window, 'alert').mockImplementationOnce(() => {});
    vi.mocked(localStorage.setItem).mockImplementationOnce(() => {
      throw new Error('Quota');
    });
    await user.click(screen.getByLabelText('Bobを削除'));
    expect(await screen.findByText('エラーが発生しました')).toBeVisible();
    expect(screen.getByDisplayValue('AliceX')).toBeVisible();
    expect(screen.getByLabelText('Bobを編集')).toBeVisible();
  });

  it('does not submit the add form while an IME is composing', async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByLabelText(/^メールアドレス/), 'a@example.com');
    const input = screen.getByLabelText(/^ユーザー名/);
    await user.type(input, 'Alice');
    fireEvent.keyDown(input, {
      key: 'Enter',
      ctrlKey: true,
      isComposing: true,
    });
    fireEvent.keyDown(input, { key: 'Enter', ctrlKey: true, keyCode: 229 });
    expect(names()).toEqual([]);
    fireEvent.keyDown(input, { key: 'Enter', ctrlKey: true });
    expect(await screen.findByLabelText('Aliceを編集')).toBeVisible();
  });

  it('does not save while an IME composition is being confirmed', async () => {
    const user = userEvent.setup();
    render(<App />);
    await add('Alice', 'alice@example.com');
    await user.click(screen.getByLabelText('Aliceを編集'));
    const input = screen.getByDisplayValue('Alice');
    await user.type(input, 'X');
    fireEvent.keyDown(input, { key: 'Enter', isComposing: true });
    fireEvent.keyDown(input, { key: 'Enter', keyCode: 229 });
    expect(input).toBeVisible();
    expect(names()).toEqual(['Alice']);
  });

  it('cancels instead of saving when Enter is pressed on the cancel button', async () => {
    const user = userEvent.setup();
    render(<App />);
    await add('Alice', 'alice@example.com');
    await user.click(screen.getByLabelText('Aliceを編集'));
    await user.type(screen.getByDisplayValue('Alice'), 'X');
    screen.getByLabelText('編集をキャンセル').focus();
    await user.keyboard('{Enter}');
    expect(await screen.findByLabelText('Aliceを編集')).toBeVisible();
    expect(names()).toEqual(['Alice']);
  });
});
