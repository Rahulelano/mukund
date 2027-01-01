// Checks the built site: node check.mjs
import fs from 'node:fs'; import path from 'node:path';
const files = fs.readdirSync('dist', { recursive: true }).filter(f => f.endsWith('.html')).map(f => path.join('dist', f));
let bad = 0, links = 0; const T = new Map(), DS = new Map(), fail = (f, m) => { bad++; console.log(f, '-', m); };
for (const f of files) {
  const h = fs.readFileSync(f, 'utf8'), one = (re, n) => { const c = (h.match(re) || []).length; if (c !== 1) fail(f, `${n}: ${c}`); };
  one(/<h1[ >]/g, 'h1'); one(/<title>/g, 'title'); one(/<main /g, 'main');
  const t = h.match(/<title>(.*?)<\/title>/)[1].replace(/&amp;/g, '&'), d = h.match(/name="description" content="(.*?)"/)[1].replace(/&amp;/g, '&');
  if (!/404|photo-credits/.test(f)) { if (!/[\\/]ta[\\/]/.test(f) && t.length > 62) fail(f, `title ${t.length}: ${t}`); if (d.length > 165 || d.length < 90) fail(f, `description ${d.length}: ${d}`);
    if (T.has(t)) fail(f, 'duplicate title'); T.set(t); if (DS.has(d)) fail(f, 'duplicate description'); DS.set(d); if (!h.includes('rel="canonical"')) fail(f, 'no canonical'); }
  for (const m of h.matchAll(/ld\+json">(.*?)<\/script>/gs)) try { JSON.parse(m[1]); } catch { fail(f, 'bad JSON-LD'); }
  for (const m of h.matchAll(/<img [^>]*>/g)) if (!/alt="[^"]+"/.test(m[0])) fail(f, 'img without alt');
  const ids = [...h.matchAll(/ id="([^"]+)"/g)].map(m => m[1]); if (new Set(ids).size !== ids.length) fail(f, 'duplicate id');
  const refs = [...h.matchAll(/(?:href|src)="([^"]+)"/g)].map(m => m[1]).concat([...h.matchAll(/srcset="([^"]+)"/g)].flatMap(m => m[1].split(', ').map(x => x.split(' ')[0])));
  for (const r of refs) { if (/^(https?:|tel:|mailto:|#)/.test(r)) continue; links++; let p = r.startsWith('/') ? path.join('dist', r) : path.join(path.dirname(f), r); if (r.endsWith('/')) p = path.join(p, 'index.html'); if (!fs.existsSync(p)) fail(f, 'broken: ' + r); }
}
console.log(files.length, 'pages,', links, 'internal references,', bad, 'problems'); process.exit(bad ? 1 : 0);
