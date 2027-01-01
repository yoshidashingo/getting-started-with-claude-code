// Node.js 22以降。関数を読み込んだだけでは通信しない。
export async function ask({ model, apiKey, send = fetch }) {
  if (!apiKey || !model) throw new Error('モデルとAPIキーを設定してください');
  if (model === 'claude-3-sonnet-20240229') throw new Error('提供終了モデルです');
  const response = await send('https://api.anthropic.com/v1/messages', {
    method: 'POST',
    signal: AbortSignal.timeout(30_000),
    headers: {
      'content-type': 'application/json',
      'anthropic-version': '2023-06-01',
      'x-api-key': apiKey,
    },
    body: JSON.stringify({
      model, max_tokens: 64,
      messages: [{ role: 'user', content: '日本語で一言あいさつしてください。' }],
    }),
  });
  if (!response.ok) throw new Error(`HTTP ${response.status}`);
  const { content } = await response.json();
  return content.filter(block => block.type === 'text').map(block => block.text).join('\n');
}
