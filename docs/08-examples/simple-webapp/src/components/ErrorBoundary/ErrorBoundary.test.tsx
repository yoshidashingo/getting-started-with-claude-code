import { act, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { ErrorBoundary, ErrorRecovery } from '.';

let broken = true;
const Child = (): JSX.Element => {
  if (broken) throw new Error('boom');
  return <p>復旧しました</p>;
};

afterEach(() => {
  broken = true;
  vi.useRealTimers();
});

it('shows the fallback and recovers after the cause is fixed', async () => {
  const user = userEvent.setup();
  const onError = vi.fn();
  render(
    <ErrorBoundary onError={onError}>
      <Child />
    </ErrorBoundary>
  );
  expect(screen.getByText('申し訳ございません')).toBeVisible();
  expect(onError).toHaveBeenCalledTimes(1);
  await user.click(screen.getByText('エラー詳細を表示'));
  broken = false;
  await user.click(screen.getByText('再試行'));
  expect(screen.getByText('復旧しました')).toBeVisible();
});

it('stops automatic retries at the limit', () => {
  vi.useFakeTimers();
  render(
    <ErrorRecovery
      recoveryConfig={{ strategy: 'retry', maxRetries: 2, retryDelay: 10 }}
    >
      <Child />
    </ErrorRecovery>
  );
  for (let i = 0; i < 5; i += 1)
    act(() => {
      vi.advanceTimersByTime(10);
    });
  expect(screen.getByText(/2回自動回復を試行しました/)).toBeVisible();
  expect(vi.getTimerCount()).toBe(0);
});

it('uses the fallback component and allows a manual retry', () => {
  render(
    <ErrorRecovery
      recoveryConfig={{
        strategy: 'fallback',
        fallbackComponent: <p>代替表示</p>,
      }}
    >
      <Child />
    </ErrorRecovery>
  );
  expect(screen.getByText('代替表示')).toBeVisible();
  broken = false;
  act(() => screen.getByText('再試行').click());
  expect(screen.getByText('復旧しました')).toBeVisible();
});
