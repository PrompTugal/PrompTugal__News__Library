// Tests for scripts/build.mjs. Each case starts from a fresh copy of the real catalogue. Nothing is written to disk.
import { load, check, data, pages, build, PATHS, checkVaultRef, OWNED } from './build.mjs';
import { mkdtempSync, cpSync, mkdirSync, writeFileSync, existsSync, rmSync } from 'node:fs';
import { join } from 'node:path';
import { tmpdir } from 'node:os';

const real = JSON.stringify(load('.'));
const fresh = () => JSON.parse(real);
const pt = (c) => c.collections.collections.find((x) => x.id === 'pt');
const ws = (c) => c.collections.collections.find((x) => x.id === 'ws26');
const has = (p, s) => p.some((x) => x.includes(s));

const cases = [
  ['the real catalogue builds', () => build('.', null).problems.length === 0],
  ['the stable paths are present', () => { const f = build('.', null).files; return ['index.html', 'manifest.json', PATHS.collections, PATHS.sources('pt'), PATHS.items('pt'), PATHS.page('pt')].every((p) => p in f); }],
  ['every PT source is listed in sources.json', () => { const c = fresh(); const n = data(c)[PATHS.sources('pt')].sources.length; return n === (c.open.pt.regions.flatMap((r) => r.towns.flatMap((t) => t.sources)).length + c.open.pt.open_sources.length); }],
  ['items from a pending source never reach items.json', () => { const c = fresh(); c.open.pt.open_sources[0].items = [{ url: 'https://example.invalid/' }]; return data(c)[PATHS.items('pt')].items.length === 0; }],
  ['the same pending items fail the check', () => { const c = fresh(); c.open.pt.open_sources[0].items = [{ url: 'https://example.invalid/' }]; return has(check(c), 'items held from a source not cleared to copy'); }],
  ['a held_in collection with a short sha256 fails', () => { const c = fresh(); ws(c).held_in.sha256 = 'abc'; return has(check(c), 'held_in.sha256 must be 64 hex'); }],
  ['a held_in collection that is open fails', () => { const c = fresh(); ws(c).status = 'open'; return has(check(c), 'must be frozen'); }],
  ['an unknown status fails', () => { const c = fresh(); pt(c).status = 'closed'; return has(check(c), 'status must be open or frozen'); }],
  ['a duplicate id fails', () => { const c = fresh(); c.collections.collections.push({ ...pt(c) }); return has(check(c), 'duplicate id'); }],
  ['an em dash in a title fails', () => { const c = fresh(); pt(c).title = 'a \u2014 b'; return has(check(c), 'em dash'); }],
  ['a line break in a source name fails', () => { const c = fresh(); c.open.pt.open_sources[0].name = 'a\nb'; return has(check(c), 'line break'); }],
  ['markup in a source name is escaped on the page', () => { const c = fresh(); c.open.pt.open_sources[0].name = '<script>x</script>'; const h = pages(c)[PATHS.page('pt')]; return !h.includes('<script>') && h.includes('&lt;script&gt;'); }],
  ['the manifest holds a sha256 for every other file', () => { const f = build('.', null).files; const m = JSON.parse(f['manifest.json']).files; return Object.keys(f).length === Object.keys(m).length + 1 && Object.values(m).every((h) => /^[0-9a-f]{64}$/.test(h)); }],
  ['a vault reference by source id passes', () => { const h = 'a'.repeat(64); return checkVaultRef('x', { vault: null, path: `pt/cm-braga/2026-12-03/${h}.png`, sha256: h }, 'pt').length === 0; }],
  ['a vault reference with a host in the path fails', () => { const h = 'a'.repeat(64); return checkVaultRef('x', { vault: null, path: `pt/www.cm-braga.pt/2026-12-03/${h}.png`, sha256: h }, 'pt').some((p) => p.includes('source id not host')); }],
  ['a vault reference whose path sha256 differs fails', () => { const h = 'a'.repeat(64); return checkVaultRef('x', { vault: null, path: `pt/cm-braga/2026-12-03/${'b'.repeat(64)}.png`, sha256: h }, 'pt').some((p) => p.includes('differs')); }],
  ['an upper-case sha256 fails', () => { const h = 'A'.repeat(64); return checkVaultRef('x', { vault: null, path: `pt/cm-braga/2026-12-03/${h}.png`, sha256: h }, 'pt').length > 0; }],
  ['a bad screenshot reference on a cleared item fails the check', () => { const c = fresh(); const s = c.open.pt.open_sources[0]; s.may_copy = 'yes'; s.items = [{ screenshot: { vault: null, path: 'pt/query.wikidata.org/x.png', sha256: 'x' } }]; return has(check(c), 'item 0 screenshot'); }],
  ['an outDir outside the repository is refused', () => ['..', '/tmp/x', '../elsewhere', '.', 'catalogue', 'scripts/out'].every((o) => build('.', o).problems.some((p) => p.includes('must be a new folder inside the repository')))],
  ['every page carries the Content-Security-Policy', () => { const f = build('.', null).files; return Object.keys(f).filter((p) => p.endsWith('.html')).every((p) => f[p].includes(`content="default-src 'none'; style-src 'unsafe-inline'"`)); }],
  ['the build writes only under the names it owns', () => { const f = build('.', null).files; return Object.keys(f).every((p) => OWNED.includes(p.split('/')[0])); }],
  ['a build into site/ leaves site/keys/ untouched', () => { const d = mkdtempSync(join(tmpdir(), 'lib-')); cpSync('catalogue', join(d, 'catalogue'), { recursive: true }); mkdirSync(join(d, 'site/keys'), { recursive: true }); writeFileSync(join(d, 'site/keys/x.json'), '{}'); const r = build(d, 'site'); const kept = existsSync(join(d, 'site/keys/x.json')) && existsSync(join(d, 'site/index.html')); rmSync(d, { recursive: true, force: true }); return r.problems.length === 0 && kept; }],
];
let failed = 0;
for (const [name, ok] of cases) { const good = ok(); if (!good) failed++; console.log(`${good ? 'ok  ' : 'FAIL'} ${name}`); }
if (failed) { console.error(`FAILED: ${failed} of ${cases.length} build tests`); process.exit(1); }
console.log(`OK (${cases.length} build tests)`);
