import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { checkDocs, slugify } from './check-docs.mjs';

function check(files) {
  const dir = mkdtempSync(path.join(tmpdir(), 'check-docs-'));
  try {
    for (const [name, text] of Object.entries(files)) writeFileSync(path.join(dir, name), text);
    return checkDocs(dir).problems;
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
}

test('日本語の見出しをGitHubと同じIDにする', () => {
  assert.equal(slugify('ステップ5: コミット前に確認する'), 'ステップ5-コミット前に確認する');
  assert.equal(slugify('`CLAUDE.md` の例（基本）'), 'claudemd-の例基本');
});

test('正しいリンクと、2つ目の同名の見出しは通す', () => {
  const problems = check({
    'a.md': '# A\n\n[b](b.md#例-1) [自分](#a) [外](https://example.com/)\n',
    'b.md': '# B\n\n## 例\n\n## 例\n'
  });
  assert.deepEqual(problems, []);
});

test('リンク先と見出しがないことを、行番号と一緒に報告する', () => {
  const problems = check({ 'a.md': '# A\n\n[x](none.md)\n[y](#none)\n' });
  assert.deepEqual(problems, ['a.md:3 リンク先がない: none.md', 'a.md:4 見出しがない: #none']);
});

test('コードの中のリンクは調べない', () => {
  assert.deepEqual(check({ 'a.md': '# A\n\n`[x](none.md)`\n\n```md\n[x](none.md)\n```\n' }), []);
});

test('壊れたコードブロックと、飛ばした見出しを報告する', () => {
  assert.equal(check({ 'a.md': '# A\n\n```md\n```js\n```\n' }).length, 1);
  assert.equal(check({ 'a.md': '# A\n\n```md\ntext\n' }).length, 1);
  assert.equal(check({ 'a.md': '# A\n\n````md\n```js\n```\n````\n' }).length, 0);
  assert.equal(check({ 'a.md': '# A\n\n### B\n' }).length, 1);
});
