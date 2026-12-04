// The Library's build: reads catalogue/*.json, checks it, and writes the lean site to site/ (PROPOSED,
// cl-6.library, 3 December 2026). The JSON under site/data/ sits at stable paths for cl-6.website, cl-6.sources and
// cl-6.newsroom (docs/site.md). Nothing is fetched; a held_in collection is listed with its pointer only.
// Usage: node scripts/build.mjs [outDir]   (default: site). Exits 1 on any problem, and then writes nothing.
import { readFileSync, writeFileSync, mkdirSync, rmSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname, resolve, relative, isAbsolute } from 'node:path';
import { checkSources } from './pt-sources.mjs';

export const PATHS = {
  collections: 'data/collections.json',
  sources: (id) => `data/${id}/sources.json`,
  items: (id) => `data/${id}/items.json`,
  page: (id) => `collections/${id}/index.html`,
};

// Text that reaches a page: a string, no control characters, no line breaks or tabs, no em dash, within max.
export function checkText(problems) {
  return (where, value, max = 400) => {
    if (value === undefined) return;
    if (typeof value !== 'string') { problems.push(`${where}: must be text`); return; }
    if (/[\u0000-\u001f\u007f]/.test(value)) problems.push(`${where}: line break, tab or control character`);
    if (value.includes('\u2014')) problems.push(`${where}: em dash`);
    if (value.length > max) problems.push(`${where}: longer than ${max}`);
  };
}

const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const HEX64 = /^[0-9a-f]{64}$/;
const HEX40 = /^[0-9a-f]{40}$/;

export function load(root = '.') {
  const read = (p) => JSON.parse(readFileSync(join(root, p), 'utf8'));
  const collections = read('catalogue/collections.json');
  const open = {};
  for (const c of collections.collections || []) if (c.file) open[c.id] = read(c.file);
  return { collections, open };
}

export function check({ collections, open }) {
  const problems = [];
  const text = checkText(problems);
  const ids = new Set();
  for (const c of collections.collections || []) {
    const w = `collection ${c.id}`;
    if (!/^[a-z0-9]+$/.test(c.id || '')) problems.push(`${w}: id must be lower-case letters and digits`);
    if (ids.has(c.id)) problems.push(`${w}: duplicate id`);
    ids.add(c.id);
    if (!['open', 'frozen'].includes(c.status)) problems.push(`${w}: status must be open or frozen`);
    for (const k of ['title', 'rule', 'scope', 'keeper']) text(`${w} ${k}`, c[k]);
    if (c.held_in) {
      if (c.file) problems.push(`${w}: held_in and file both set`);
      if (c.status !== 'frozen') problems.push(`${w}: a held_in collection must be frozen`);
      if (!HEX40.test(c.held_in.commit || '')) problems.push(`${w}: held_in.commit must be 40 hex`);
      if (!HEX64.test(c.held_in.sha256 || '')) problems.push(`${w}: held_in.sha256 must be 64 hex`);
    } else if (!c.file) problems.push(`${w}: needs a file or held_in`);
    if (c.file) {
      const d = open[c.id];
      if (!d || d.collection !== c.id) problems.push(`${w}: ${c.file} does not name collection ${c.id}`);
      else {
        problems.push(...checkSources(c.id, d, text));
        for (const { s } of flatSources(d)) for (const [n, it] of (Array.isArray(s.items) ? s.items : []).entries()) for (const k of ['screenshot', 'raw']) problems.push(...checkVaultRef(`${c.id} source ${s.host} item ${n} ${k}`, it?.[k], c.id));
      }
    }
  }
  return problems;
}

// A pointer into a vault (docs/catalogue.md, cl-6.vault 3 Dec 2026): vault id or null, path
// <collection>/<source_id>/<YYYY-MM-DD>/<sha256>.<ext> with the same lowercase sha256, never a host.
export function checkVaultRef(where, ref, collection) {
  const problems = [];
  if (ref === undefined) return problems;
  if (!ref || typeof ref !== 'object') return [`${where}: must be a vault reference`];
  if (ref.vault !== null && !(typeof ref.vault === 'string' && /^[A-Za-z0-9_-]{1,64}$/.test(ref.vault))) problems.push(`${where}: vault must be null or an id`);
  if (!HEX64.test(ref.sha256 || '')) problems.push(`${where}: sha256 must be 64 lowercase hex`);
  const m = /^([a-z0-9]+)\/([a-z0-9_-]+)\/(\d{4}-\d{2}-\d{2})\/([0-9a-f]{64})\.([a-z0-9]{1,8})$/.exec(ref.path || '');
  if (!m) problems.push(`${where}: path must be <collection>/<source_id>/<YYYY-MM-DD>/<sha256>.<ext>, source id not host`);
  else {
    if (m[1] !== collection) problems.push(`${where}: path collection is not ${collection}`);
    if (m[4] !== ref.sha256) problems.push(`${where}: path sha256 differs from sha256`);
  }
  return problems;
}

const flatSources = (d) => [
  ...(d.regions || []).flatMap((r) => (r.towns || []).flatMap((t) => (t.sources || []).map((s) => ({ region: r.region, town: t.town, s })))),
  ...(d.open_sources || []).map((s) => ({ region: null, town: null, s })),
];

// The JSON other cells read. Field names here are the contract; add fields, never rename or remove them.
export function data({ collections, open }) {
  const out = {};
  out[PATHS.collections] = {
    schema: 'library.collections/1',
    collections: (collections.collections || []).map((c) => ({
      id: c.id, prefix: c.prefix, title: c.title, status: c.status, opened: c.opened, keeper: c.keeper,
      held_in: c.held_in || null,
      sources: c.file ? PATHS.sources(c.id) : null,
      items: c.file ? PATHS.items(c.id) : null,
    })),
  };
  for (const [id, d] of Object.entries(open)) {
    out[PATHS.sources(id)] = {
      schema: 'library.sources/1', collection: id,
      sources: flatSources(d).map(({ region, town, s }) => ({
        name: s.name, host: s.host, region, town, type: s.type ?? null, route: s.route ?? null,
        may_copy: s.may_copy, credit: s.credit ?? null, items: s.items.length,
      })),
    };
    out[PATHS.items(id)] = {
      schema: 'library.items/1', collection: id,
      items: flatSources(d).flatMap(({ s }) => s.may_copy === 'yes' ? s.items.map((i) => ({ ...i, host: s.host })) : []),
    };
  }
  return out;
}

const page = (title, body) => `<!doctype html>
<html lang="en"><head><meta charset="utf-8"><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)}</title>
<style>body{font:16px/1.5 system-ui,sans-serif;max-width:60rem;margin:0 auto;padding:1rem;color:#222;background:#fff}
table{border-collapse:collapse;width:100%}th,td{text-align:left;padding:.3rem .5rem;border-bottom:1px solid #ddd;vertical-align:top}
.s{font-size:.9em;color:#555}@media(prefers-color-scheme:dark){body{background:#111;color:#ddd}th,td{border-color:#333}.s{color:#aaa}}</style>
</head><body>${body}</body></html>
`;

export function pages({ collections, open }) {
  const out = {};
  const rows = (collections.collections || []).map((c) => `<tr><td>${esc(c.prefix)}</td><td>${c.file ? `<a href="${esc(PATHS.page(c.id))}">${esc(c.title)}</a>` : esc(c.title)}</td><td>${esc(c.status)}${c.held_in ? `<div class="s">held read only in ${esc(c.held_in.repository)} at ${esc(c.held_in.commit.slice(0, 7))}</div>` : ''}</td></tr>`).join('\n');
  out['index.html'] = page('PrompTugal Library', `<h1>PrompTugal Library</h1><p>${esc(collections.about)}</p>
<table><thead><tr><th>Prefix</th><th>Collection</th><th>Status</th></tr></thead><tbody>
${rows}
</tbody></table><p class="s">Data: <a href="${PATHS.collections}">${PATHS.collections}</a></p>`);
  for (const [id, d] of Object.entries(open)) {
    const c = collections.collections.find((x) => x.id === id);
    const srows = flatSources(d).map(({ region, town, s }) => `<tr><td>${esc(s.name)}<div class="s">${esc(s.host)}</div></td><td>${esc(region ? `${region}, ${town}` : 'open source')}</td><td>${esc(s.may_copy)}</td><td>${s.items.length}</td></tr>`).join('\n');
    out[PATHS.page(id)] = page(`${c.prefix}: ${c.title}`, `<p><a href="../../index.html">Library</a></p><h1>${esc(c.prefix)}: ${esc(c.title)}</h1><p>${esc(d.rule)}</p>
<table><thead><tr><th>Source</th><th>Where</th><th>May copy</th><th>Items</th></tr></thead><tbody>
${srows}
</tbody></table><p class="s">Data: <a href="../../${PATHS.sources(id)}">${PATHS.sources(id)}</a>, <a href="../../${PATHS.items(id)}">${PATHS.items(id)}</a></p>`);
  }
  return out;
}

// The top-level names the build writes under outDir, and so the only ones it removes before writing.
export const OWNED = ['index.html', 'manifest.json', 'data', 'collections'];

export function build(root = '.', outDir = 'site') {
  const cat = load(root);
  const problems = check(cat);
  if (problems.length) return { problems, files: {} };
  const files = { ...pages(cat) };
  for (const [p, v] of Object.entries(data(cat))) files[p] = `${JSON.stringify(v, null, 1)}\n`;
  const manifest = Object.fromEntries(Object.keys(files).sort().map((p) => [p, createHash('sha256').update(files[p]).digest('hex')]));
  files['manifest.json'] = `${JSON.stringify({ schema: 'library.manifest/1', files: manifest }, null, 1)}\n`;
  if (outDir) {
    const rel = relative(resolve(root), resolve(root, outDir));
    if (!rel || rel.startsWith('..') || isAbsolute(rel) || ['catalogue', 'scripts', 'docs', '.git', '.github'].includes(rel.split(/[\\/]/)[0])) return { problems: [`outDir ${outDir}: must be a new folder inside the repository, not ${rel || 'the repository itself'}`], files: {} };
    // Remove only what the build itself writes: site/ also holds site/keys/ (the signers gate's keys), never touched here.
    for (const top of OWNED) rmSync(resolve(root, outDir, top), { recursive: true, force: true });
    for (const [p, v] of Object.entries(files)) { const f = resolve(root, outDir, p); mkdirSync(dirname(f), { recursive: true }); writeFileSync(f, v); }
  }
  return { problems, files };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const { problems, files } = build('.', process.argv[2] || 'site');
  if (problems.length) { for (const p of problems) console.error(p); console.error(`FAILED: ${problems.length} problem(s); nothing written`); process.exit(1); }
  console.log(`OK: ${Object.keys(files).length} files written`);
}
