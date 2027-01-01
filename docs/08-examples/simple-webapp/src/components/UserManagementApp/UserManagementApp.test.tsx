import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { vi, it, expect } from 'vitest';
import { UserManagementApp } from './UserManagementApp';

it('keeps the draft visible after a storage failure and allows retry', async () => {
  const user = userEvent.setup();
  vi.mocked(localStorage.getItem).mockReturnValue(
    JSON.stringify({
      users: [
        {
          id: '1',
          name: 'John',
          email: 'john@example.com',
          createdAt: '2025-01-01',
          updatedAt: '2025-01-01',
        },
      ],
    })
  );
  render(<UserManagementApp />);
  await user.click(screen.getByLabelText('Johnを編集'));
  const input = screen.getByDisplayValue('John');
  await user.clear(input);
  await user.type(input, 'Jane');
  vi.mocked(localStorage.setItem).mockImplementationOnce(() => {
    throw new Error('Quota');
  });
  await user.click(screen.getByLabelText('変更を保存'));
  expect(await screen.findByText(/データの保存に失敗/)).toBeVisible();
  expect(screen.getByDisplayValue('Jane')).toBeVisible();
  await user.click(screen.getByLabelText('変更を保存'));
  expect(await screen.findByLabelText('Janeを編集')).toBeVisible();
});
