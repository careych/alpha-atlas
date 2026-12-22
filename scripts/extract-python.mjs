// Writes every ```python block of every lesson to scripts/pycheck/blocks/ so run_blocks.py can execute them.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const out = path.join(ROOT, 'scripts/pycheck/blocks');
fs.rmSync(out, { recursive: true, force: true });
fs.mkdirSync(out, { recursive: true });
const seen = new Set();
let n = 0;
const dir = path.join(ROOT, 'content/lessons');
for (const mod of fs.readdirSync(dir).sort()) {
  for (const file of fs.readdirSync(path.join(dir, mod)).filter((f) => f.endsWith('.md')).sort()) {
    const src = fs.readFileSync(path.join(dir, mod, file), 'utf8');
    const id = /^id:\s*(\S+)/m.exec(src)[1];
    for (const part of src.split(/^::: (?=vi|en)/m).slice(1)) {
      const lang = part.slice(0, 2);
      let k = 0;
      for (const m of part.matchAll(/^```python[ \t]*\n([\s\S]*?)^```[ \t]*$/gm)) {
        k += 1;
        const code = m[1];
        const key = code.replace(/#.*$/gm, '').replace(/\s+/g, ' ');
        if (seen.has(key)) continue;
        seen.add(key);
        fs.writeFileSync(path.join(out, `${id}__${lang}__${k}.py`), code);
        n += 1;
      }
    }
  }
}
console.log(`extracted ${n} python blocks`);
