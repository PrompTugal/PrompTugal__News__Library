// Tests for scripts/build.mjs. Each case starts from a fresh copy of the real catalogue. Nothing is written to disk.
import { load, check, data, pages, build, PATHS } from './build.mjs';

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
];
let failed = 0;
for (const [name, ok] of cases) { const good = ok(); if (!good) failed++; console.log(`${good ? 'ok  ' : 'FAIL'} ${name}`); }
if (failed) { console.error(`FAILED: ${failed} of ${cases.length} build tests`); process.exit(1); }
console.log(`OK (${cases.length} build tests)`);
