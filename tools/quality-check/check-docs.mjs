// Markdownのリンク、見出し、コードブロックを調べる。
// 使い方: node tools/quality-check/check-docs.mjs [フォルダ]
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const SKIP_DIRS = new Set(['node_modules', '.git', 'dist', 'coverage']);

function findMarkdown(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) return SKIP_DIRS.has(entry.name) ? [] : findMarkdown(full);
    return entry.name.endsWith('.md') ? [full] : [];
  });
}

// コードブロックの外の行だけを返し、フェンスの問題を errors に足す
function parse(text) {
  const prose = [];
  const errors = [];
  let open = null;

  for (const [index, line] of text.split('\n').entries()) {
    const number = index + 1;
    const fence = line.match(/^\s*(?:>\s*)*(`{3,}|~{3,})(.*)$/);

    if (!fence) {
      if (!open) prose.push({ number, line });
      continue;
    }
    const [, mark, info] = fence;
    if (!open) {
      open = { mark, number };
    } else if (mark[0] === open.mark[0] && mark.length >= open.mark.length) {
      if (info.trim() === '') open = null;
      else {
        errors.push({
          number,
          message: `${open.number}行目のコードブロックの中で、同じ長さのフェンスが始まっている。外側を長くする`
        });
      }
    }
  }
  if (open) errors.push({ number: open.number, message: 'コードブロックが閉じられていない' });
  return { prose, errors };
}

// GitHubが見出しに付けるIDと同じ規則
export function slugify(heading) {
  return heading
    .replace(/!?\[([^\]]*)\]\([^)]*\)/g, '$1')
    .split(/(`[^`]*`)/)
    // _強調_ の記号は消す。コードの中と、snake_case の _ は残す
    .map((part, index) =>
      index % 2 === 1 ? part : part.replace(/(?<![\p{L}\p{N}_])(_+)([^_]+)\1(?![\p{L}\p{N}_])/gu, '$2')
    )
    .join('')
    .replace(/[`*]/g, '')
    .trim()
    .toLowerCase()
    .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, '')
    .replaceAll(' ', '-');
}

function headingsOf(prose) {
  const seen = new Map();
  return prose.flatMap(({ number, line }) => {
    const match = line.match(/^(#{1,6})\s+(.+?)\s*#*$/);
    if (!match) return [];
    const base = slugify(match[2]);
    const count = seen.get(base) ?? 0;
    seen.set(base, count + 1);
    return [{ number, level: match[1].length, id: count === 0 ? base : `${base}-${count}` }];
  });
}

// 「/」で始まるリンクの基準になる、リポジトリの一番上のフォルダ
function repositoryRoot(dir) {
  for (let current = path.resolve(dir); ; current = path.dirname(current)) {
    if (existsSync(path.join(current, '.git'))) return current;
    if (current === path.dirname(current)) return path.resolve(dir);
  }
}

// %E3... を元の文字に戻す。正しくない書き方なら null
function decode(text) {
  try {
    return decodeURIComponent(text);
  } catch {
    return null;
  }
}

export function checkDocs(root) {
  const problems = [];
  const top = repositoryRoot(root);
  const docs = new Map(
    findMarkdown(root).map((file) => {
      const { prose, errors } = parse(readFileSync(file, 'utf8'));
      return [file, { prose, errors, headings: headingsOf(prose) }];
    })
  );

  for (const [file, doc] of docs) {
    const report = (number, message) =>
      problems.push(`${path.relative(root, file)}:${number} ${message}`);

    for (const { number, message } of doc.errors) report(number, message);

    let previous = 0;
    for (const { number, level } of doc.headings) {
      if (previous > 0 && level > previous + 1) report(number, `見出しの階層を飛ばしている（${previous}→${level}）`);
      previous = level;
    }

    for (const { number, line } of doc.prose) {
      const withoutCode = line.replace(/(`+)(?:(?!\1).)+\1/g, '');
      for (const [, target] of withoutCode.matchAll(/\]\(<?([^)\s>]+)>?(?:\s+"[^"]*")?\)/g)) {
        if (/^[a-z][a-z0-9+.-]*:/i.test(target)) continue; // 外部のURL
        const [pathPart, fragment = ''] = target.split('#').map(decode);
        if (pathPart === null || fragment === null) {
          report(number, `リンクの%の書き方が正しくない: ${target}`);
          continue;
        }
        const base = pathPart.startsWith('/') ? top : path.dirname(file);
        const resolved = pathPart ? path.join(base, pathPart) : file;

        if (!existsSync(resolved)) {
          report(number, `リンク先がない: ${target}`);
          continue;
        }
        if (!fragment) continue;
        const page = statSync(resolved).isDirectory() ? path.join(resolved, 'README.md') : resolved;
        const targetDoc = docs.get(page);
        if (targetDoc && !targetDoc.headings.some(({ id }) => id === fragment)) {
          report(number, `見出しがない: ${target}`);
        }
      }
    }
  }
  return { count: docs.size, problems };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const root = path.resolve(process.argv[2] ?? '.');
  const { count, problems } = checkDocs(root);
  for (const problem of problems) console.error(problem);
  console.log(`${count}ファイルを調べました。問題: ${problems.length}件`);
  process.exit(count > 0 && problems.length === 0 ? 0 : 1);
}
