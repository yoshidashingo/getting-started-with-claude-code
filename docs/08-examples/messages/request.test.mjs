import test from 'node:test';
import assert from 'node:assert/strict';
import { ask } from './request.mjs';

test('模擬サーバーが認証・版・モデルと本文を確認する', async () => {
  async function send(url, { method, headers, body }) {
    assert.equal(url, 'https://api.anthropic.com/v1/messages');
    assert.equal(method, 'POST');
    assert.equal(headers['anthropic-version'], '2023-06-01');
    assert.equal(headers['x-api-key'], 'dummy');
    assert.equal(headers['content-type'], 'application/json');
    const data = JSON.parse(body);
    assert.equal(data.model, 'mock-model');
    assert.equal(data.messages[0].role, 'user');
    assert.ok(data.max_tokens > 0);
    return Response.json({ content: [{ type: 'text', text: 'こんにちは' }] });
  }
  assert.equal(await ask({ apiKey: 'dummy', model: 'mock-model', send }), 'こんにちは');
});

test('旧教材の提供終了モデルは通信前に拒否する', async () => {
  await assert.rejects(ask({
    apiKey: 'dummy', model: 'claude-3-sonnet-20240229',
    send: () => assert.fail('通信は禁止'),
  }), /提供終了/);
});
