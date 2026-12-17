// Flip one queue entry from 'pending' to 'published'.
// Usage: node scripts/diy-mark-published.js <slug>
// Only touches the single line for that slug in src/diy/queue.js.
import { readFileSync, writeFileSync } from 'node:fs';

const slug = process.argv[2];
if (!slug) { console.log('usage: node scripts/diy-mark-published.js <slug>'); process.exit(2); }
const path = new URL('../src/diy/queue.js', import.meta.url);
const src = readFileSync(path, 'utf8');
const lines = src.split('\n');
const i = lines.findIndex((l) => l.includes("slug: '" + slug + "'"));
if (i < 0) { console.log('mark-published: no queue entry for ' + slug); process.exit(1); }
if (!lines[i].includes("status: 'pending'")) { console.log('mark-published: ' + slug + ' is not pending (already published?)'); process.exit(1); }
lines[i] = lines[i].replace("status: 'pending'", "status: 'published'");
writeFileSync(path, lines.join('\n'));
// Confirm by re-reading.
const check = readFileSync(path, 'utf8').split('\n')[i];
if (!check.includes("status: 'published'")) { console.log('mark-published: re-read failed for ' + slug); process.exit(1); }
console.log('mark-published: ' + slug + ' -> published');
