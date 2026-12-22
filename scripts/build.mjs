// Builds site/data/content.js and site/index.html from content/ and src/shell.html,
// and fails on broken math, unknown ids, malformed quizzes or dead internal links.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import katex from 'katex';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');
const errors = [];
const warnings = [];
const err = (where, msg) => errors.push(`${where}: ${msg}`);
const LANGS = ['vi', 'en'];

const config = JSON.parse(read('content/config.json'));
const modules = JSON.parse(read('content/modules.json'));
const library = JSON.parse(read('content/library.json'));

// ---------- parsing helpers ----------
function parseHeader(text) {
  const meta = {};
  for (const line of text.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    const i = line.indexOf(':');
    if (i < 0) continue;
    meta[line.slice(0, i).trim()] = line.slice(i + 1).replace(/\s+#\s.*$/, '').trim();
  }
  return meta;
}

function splitLangs(body, where) {
  const marks = [...body.matchAll(/^::: (vi|en)[ \t]*$/gm)];
  const out = {};
  marks.forEach((m, i) => {
    const end = i + 1 < marks.length ? marks[i + 1].index : body.length;
    out[m[1]] = body.slice(m.index + m[0].length, end).trim();
  });
  for (const l of LANGS) if (!out[l]) err(where, `missing "::: ${l}" section`);
  return out;
}

const list = (s) => (s ? s.split(',').map((x) => x.trim()).filter(Boolean) : []);

// Blank out fenced code and inline code so math scanning ignores them.
function stripCode(md) {
  return md
    .replace(/^(```|~~~)[^\n]*\n[\s\S]*?^\1[ \t]*$/gm, (m) => m.replace(/[^\n]/g, ' '))
    .replace(/`[^`\n]+`/g, (m) => ' '.repeat(m.length));
}

// Same inline-dollar rule as site/app.js (Pandoc style).
function inlineDollarAt(src, i) {
  if (src[i] !== '$' || src[i + 1] === '$' || src[i - 1] === '\\') return null;
  if (!src[i + 1] || /\s/.test(src[i + 1])) return null;
  let j = i + 1;
  while (j < src.length) {
    const c = src[j];
    if (c === '\\') { j += 2; continue; }
    if (c === '\n' && src[j + 1] === '\n') return null;
    if (c === '$') {
      if (/\s/.test(src[j - 1]) || /\d/.test(src[j + 1] || '')) return null;
      return { end: j + 1, tex: src.slice(i + 1, j) };
    }
    j++;
  }
  return null;
}

function mathSegments(md) {
  const src = stripCode(md);
  const segs = [];
  const taken = new Array(src.length).fill(false);
  const take = (s, e) => { for (let k = s; k < e; k++) taken[k] = true; };
  for (const re of [/\$\$([\s\S]+?)\$\$/g, /\\\[([\s\S]+?)\\\]/g, /\\\(([\s\S]+?)\\\)/g]) {
    for (const m of src.matchAll(re)) {
      if (taken[m.index]) continue;
      segs.push({ tex: m[1], display: !m[0].startsWith('\\('), at: m.index });
      take(m.index, m.index + m[0].length);
    }
  }
  for (let i = 0; i < src.length; i++) {
    if (taken[i]) continue;
    const r = inlineDollarAt(src, i);
    if (r) { segs.push({ tex: r.tex, display: false, at: i }); take(i, r.end); i = r.end - 1; }
  }
  return segs;
}

function lineOf(md, at) { return md.slice(0, at).split('\n').length; }

// ---------- glossary ----------
const glossary = {};
const glossaryDir = path.join(ROOT, 'content/glossary');
for (const file of fs.readdirSync(glossaryDir).filter((f) => f.endsWith('.md')).sort()) {
  const src = fs.readFileSync(path.join(glossaryDir, file), 'utf8');
  const heads = [...src.matchAll(/^## ([a-z0-9-]+)[ \t]*$/gm)];
  heads.forEach((h, i) => {
    const id = h[1];
    const where = `glossary/${file}#${id}`;
    if (glossary[id]) err(where, 'duplicate glossary id');
    const chunk = src.slice(h.index + h[0].length, i + 1 < heads.length ? heads[i + 1].index : src.length);
    const firstLang = chunk.search(/^::: (vi|en)[ \t]*$/m);
    const meta = parseHeader(firstLang < 0 ? chunk : chunk.slice(0, firstLang));
    const body = splitLangs(firstLang < 0 ? '' : chunk.slice(firstLang), where);
    const entry = {
      id,
      cat: meta.cat || file.replace('.md', ''),
      aliases: list(meta.aliases),
      codes: list(meta.codes),
      related: list(meta.related),
      links: (meta.links || '').split(' ; ').map((x) => x.trim()).filter(Boolean).map((x) => {
        const [label, url] = x.split('|');
        if (!/^https:\/\//.test(url || '')) err(where, `bad link "${x}"`);
        return { label: label.trim(), url: (url || '').trim() };
      }),
      tex: meta.tex || '',
      vi: { title: meta['vi.title'] || '', short: meta['vi.short'] || '', body: body.vi || '' },
      en: { title: meta['en.title'] || '', short: meta['en.short'] || '', body: body.en || '' },
      lessons: [],
    };
    for (const l of LANGS) {
      if (!entry[l].title) err(where, `missing ${l}.title`);
      if (!entry[l].short) err(where, `missing ${l}.short`);
    }
    glossary[id] = entry;
  });
}

// ---------- lessons ----------
const lessons = [];
const lessonDir = path.join(ROOT, 'content/lessons');
for (const mod of fs.readdirSync(lessonDir).sort()) {
  const dir = path.join(lessonDir, mod);
  if (!fs.statSync(dir).isDirectory()) continue;
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.md')).sort()) {
    const where = `lessons/${mod}/${file}`;
    const src = fs.readFileSync(path.join(dir, file), 'utf8');
    const fm = /^---\n([\s\S]*?)\n---\n/.exec(src);
    if (!fm) { err(where, 'missing front matter'); continue; }
    const meta = parseHeader(fm[1]);
    const body = splitLangs(src.slice(fm[0].length), where);
    for (const k of ['id', 'module', 'order', 'minutes', 'vi.title', 'en.title', 'vi.summary', 'en.summary']) {
      if (!meta[k]) err(where, `missing front matter key "${k}"`);
    }
    lessons.push({
      id: meta.id,
      module: meta.module,
      order: Number(meta.order),
      minutes: Number(meta.minutes),
      terms: list(meta.terms),
      labs: list(meta.labs),
      vi: { title: meta['vi.title'], summary: meta['vi.summary'], md: body.vi || '' },
      en: { title: meta['en.title'], summary: meta['en.summary'], md: body.en || '' },
      file: where,
    });
  }
}
lessons.sort((a, b) => modules.findIndex((m) => m.id === a.module) - modules.findIndex((m) => m.id === b.module) || a.order - b.order);

// ---------- validation ----------
const lessonIds = new Set(lessons.map((l) => l.id));
const specialRoutes = new Set(config.routes);
const LABS = new Set(['correlation', 'ic', 'overfit', 'stationarity', 'decay', 'fitness']);
const katexOpts = (display) => ({ displayMode: display, throwOnError: true, strict: 'ignore', macros: { ...config.macros } });

for (const l of lessons) if (!modules.some((m) => m.id === l.module)) err(l.file, `unknown module ${l.module}`);
if (lessonIds.size !== lessons.length) err('lessons', 'duplicate lesson id');
for (const id of lessonIds) {
  if (specialRoutes.has(id) || id.startsWith('term-')) err('lessons', `lesson id "${id}" collides with a route`);
  if (!/^[a-z0-9-]+$/.test(id)) err('lessons', `lesson id "${id}" must be ASCII letters, digits, hyphens`);
}

function checkMarkdown(md, where) {
  for (const s of mathSegments(md)) {
    let tex = s.tex;
    const tag = /^\s*\[\[(f-[a-z0-9-]+)\]\]/.exec(tex);
    if (tag) {
      tex = tex.slice(tag[0].length);
      if (!glossary[tag[1]]) err(where, `line ${lineOf(md, s.at)}: unknown formula id ${tag[1]}`);
    }
    try { katex.renderToString(tex, katexOpts(s.display)); } catch (e) {
      err(where, `line ${lineOf(md, s.at)}: KaTeX: ${e.message.split('\n')[0]}`);
    }
  }
  const noCode = stripCode(md);
  for (const m of noCode.matchAll(/\]\(#([^)\s]+)\)/g)) {
    const t = m[1];
    const ok = lessonIds.has(t) || specialRoutes.has(t) || (t.startsWith('term-') && glossary[t.slice(5)]);
    if (!ok) err(where, `line ${lineOf(md, m.index)}: dead internal link #${t}`);
  }
  for (const m of md.matchAll(/^```quiz[ \t]*\n([\s\S]*?)^```[ \t]*$/gm)) {
    const qs = m[1].split(/\n\s*\n/).map((q) => q.trim()).filter(Boolean);
    if (!qs.length) err(where, 'empty quiz');
    qs.forEach((q, qi) => {
      const lines = q.split('\n');
      if (!lines[0].startsWith('? ')) err(where, `quiz question ${qi + 1} must start with "? "`);
      const right = lines.filter((x) => x.startsWith('+ ')).length;
      const opts = lines.filter((x) => /^[+-] /.test(x)).length;
      if (right !== 1 || opts < 2) err(where, `quiz question ${qi + 1}: needs >=2 options and exactly one "+"`);
      for (const line of lines) {
        for (const s of mathSegments(line.replace(/^[?+\->] /, ''))) {
          try { katex.renderToString(s.tex, katexOpts(false)); } catch (e) { err(where, `quiz ${qi + 1}: KaTeX: ${e.message.split('\n')[0]}`); }
        }
      }
    });
  }
  for (const m of md.matchAll(/^```lab[ \t]*\n([\s\S]*?)^```[ \t]*$/gm)) {
    if (!LABS.has(m[1].trim())) err(where, `unknown lab "${m[1].trim()}"`);
  }
  if (/^## /m.test(md) && where.startsWith('glossary')) err(where, 'glossary bodies must not use "## " headings');
}

for (const l of lessons) {
  for (const lang of LANGS) checkMarkdown(l[lang].md, `${l.file} [${lang}]`);
  for (const t of l.terms) if (!glossary[t]) err(l.file, `unknown term "${t}" in terms`);
  for (const lab of l.labs) if (!LABS.has(lab)) err(l.file, `unknown lab "${lab}"`);
}
for (const g of Object.values(glossary)) {
  for (const lang of LANGS) checkMarkdown(g[lang].body, `glossary#${g.id} [${lang}]`);
  if (g.tex) { try { katex.renderToString(g.tex, katexOpts(true)); } catch (e) { err(`glossary#${g.id}`, `tex: ${e.message.split('\n')[0]}`); } }
  for (const r of g.related) if (!glossary[r]) err(`glossary#${g.id}`, `unknown related "${r}"`);
}
for (const s of library) {
  if (!/^https:\/\//.test(s.url)) err(`library ${s.title}`, 'url must be https');
  for (const m of s.modules || []) if (!modules.some((x) => x.id === m)) err(`library ${s.title}`, `unknown module ${m}`);
}

// ---------- term usage: which lessons mention which glossary terms ----------
function aliasesOf(g) {
  return [...new Set([g.id.replace(/-/g, ' '), g.vi.title, g.en.title, ...g.aliases].map((a) => a.normalize('NFC').toLowerCase()).filter((a) => a.length > 1))];
}
const aliasToId = new Map();
for (const g of Object.values(glossary)) for (const a of aliasesOf(g)) if (!aliasToId.has(a)) aliasToId.set(a, g.id);
const escapeRe = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const aliasRe = new RegExp(`(?<![\\p{L}\\p{N}_])(${[...aliasToId.keys()].sort((a, b) => b.length - a.length).map(escapeRe).join('|')})(?![\\p{L}\\p{N}_])`, 'giu');
const codeToId = new Map();
for (const g of Object.values(glossary)) for (const c of g.codes) if (!codeToId.has(c.toLowerCase())) codeToId.set(c.toLowerCase(), g.id);
const codeRe = new RegExp(`(?<![A-Za-z0-9_])(${[...codeToId.keys()].sort((a, b) => b.length - a.length).map(escapeRe).join('|')})(?![A-Za-z0-9_])`, 'gi');
const codeText = (md) => [...md.matchAll(/^(```|~~~)[^\n]*\n([\s\S]*?)^\1[ \t]*$/gm)].map((m) => m[2]).join('\n') + [...md.matchAll(/`([^`\n]+)`/g)].map((m) => m[1]).join(' ');
for (const l of lessons) {
  const seen = new Set(l.terms);
  for (const lang of LANGS) for (const m of stripCode(l[lang].md).normalize('NFC').matchAll(aliasRe)) seen.add(aliasToId.get(m[1].toLowerCase()));
  for (const m of codeText(l.en.md).matchAll(codeRe)) seen.add(codeToId.get(m[1].toLowerCase()));
  for (const id of seen) if (glossary[id] && !glossary[id].lessons.includes(l.id)) glossary[id].lessons.push(l.id);
}
const stubs = lessons.filter((l) => ['STUB', 'Bản nháp tạm.'].includes(l.vi.summary)).map((l) => l.id);
if (stubs.length) warnings.push(`${stubs.length} lessons are still stubs: ${stubs.join(', ')}`);
const unused = Object.values(glossary).filter((g) => !g.lessons.length && g.cat !== 'formula').map((g) => g.id);
if (unused.length) warnings.push(`glossary terms not mentioned in any lesson: ${unused.join(', ')}`);

// ---------- output ----------
if (errors.length) {
  console.error(`\n${errors.length} error(s):\n- ${errors.join('\n- ')}`);
  process.exit(1);
}

const builtAt = new Date().toISOString();
const data = {
  builtAt,
  config,
  modules,
  lessons: lessons.map(({ file, ...rest }) => rest),
  glossary,
  library,
};
fs.mkdirSync(path.join(ROOT, 'site/data'), { recursive: true });
fs.writeFileSync(
  path.join(ROOT, 'site/data/content.js'),
  `// Generated by scripts/build.mjs on ${builtAt}. Do not edit; edit content/ instead.\nwindow.ATLAS = ${JSON.stringify(data).replace(/\u2028/g, '\\u2028').replace(/\u2029/g, '\\u2029')};\n`,
);

const shell = read('src/shell.html');
const [head, bodyPart] = shell.split('<!-- @BODY -->');
if (bodyPart === undefined) { console.error('src/shell.html needs a <!-- @BODY --> marker'); process.exit(1); }
fs.writeFileSync(
  path.join(ROOT, 'site/index.html'),
  `<!doctype html>\n<html lang="vi">\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">\n${head.trim()}\n</head>\n<body>\n${bodyPart.trim()}\n</body>\n</html>\n`,
);
// Hosted build: adds the local-only host adapter (src/host-adapter.js, not in the repo) and its head tags.
fs.mkdirSync(path.join(ROOT, 'build'), { recursive: true });
const hostHead = path.join(ROOT, 'src/host-head.html');
const hostAdapter = path.join(ROOT, 'src/host-adapter.js');
if (fs.existsSync(hostAdapter)) {
  const extraHead = fs.existsSync(hostHead) ? fs.readFileSync(hostHead, 'utf8').trim() : '';
  const [titleLine, ...restHead] = head.trim().split('\n');
  const body = bodyPart.trim().replace('<script src="app.js"></script>', '<script src="host-adapter.js"></script>\n<script src="app.js"></script>');
  fs.writeFileSync(path.join(ROOT, 'build/artifact.html'), `${[titleLine, extraHead, ...restHead].filter(Boolean).join('\n')}\n${body}\n`);
  fs.copyFileSync(hostAdapter, path.join(ROOT, 'build/host-adapter.js'));
}

const words = lessons.reduce((n, l) => n + l.vi.md.split(/\s+/).length + l.en.md.split(/\s+/).length, 0);
console.log(`OK  ${modules.length} modules, ${lessons.length} lessons, ${Object.keys(glossary).length} glossary entries, ${library.length} sources, ~${words} words`);
for (const w of warnings) console.log(`warn: ${w}`);
