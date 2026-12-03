// Tests for scripts/pt-sources.mjs: regional and open sources get the same checks (cl-6.security 1133a2c and c71ae58,
// 3 Dec 2026). Runs in release.sh. Each case starts from a fresh copy of the real catalogue/pt.json.
import { readFileSync } from 'node:fs';
import { checkSources } from './pt-sources.mjs';

const real = readFileSync('catalogue/pt.json', 'utf8');
const fresh = () => JSON.parse(real);
const reg = (d) => d.regions[0].towns[0].sources[0];
const open = (d) => d.open_sources[0];
// a stand-in for the build's checkText: records each field it is given and flags a tab or line break
const run = (d) => { const seen = []; const text = []; const p = checkSources('pt', d, (w, v) => { seen.push(w); if (typeof v === 'string' && /[\r\n\t]/.test(v)) text.push(`${w}: line break or tab`); }); return { problems: [...p, ...text], seen }; };
const has = (r, s) => r.problems.some((p) => p.includes(s));

const cases = [
  ['the real catalogue/pt.json passes', () => run(fresh()), (r) => r.problems.length === 0],
  ['items on a pending open source fail', () => { const d = fresh(); open(d).items = [{ url: 'https://example.invalid/' }]; return run(d); }, (r) => has(r, 'query.wikidata.org: items held from a source not cleared to copy')],
  ['items on a pending regional source fail', () => { const d = fresh(); reg(d).items = [{ url: 'https://example.invalid/' }]; return run(d); }, (r) => has(r, `${reg(fresh()).host}: items held from a source not cleared to copy`)],
  ['items on an open source ruled no fail', () => { const d = fresh(); open(d).may_copy = 'no'; open(d).items = [{}]; return run(d); }, (r) => has(r, 'items held from a source not cleared to copy')],
  ['items on an open source ruled yes pass this check', () => { const d = fresh(); open(d).may_copy = 'yes'; open(d).items = [{}]; return run(d); }, (r) => r.problems.length === 0],
  ['an open source with no items list fails', () => { const d = fresh(); delete open(d).items; return run(d); }, (r) => has(r, 'items must be a list')],
  ['an open source with an unknown may_copy fails', () => { const d = fresh(); open(d).may_copy = 'maybe'; return run(d); }, (r) => has(r, 'query.wikidata.org: may_copy must be pending, yes or no')],
  ['text on an open source fails', () => { const d = fresh(); open(d).text = 'x'; return run(d); }, (r) => has(r, 'query.wikidata.org: no text on a source record')],
  ['headline_text on an open source fails', () => { const d = fresh(); open(d).headline_text = 'x'; return run(d); }, (r) => has(r, 'no text on a source record')],
  ['headline_text on a regional source fails', () => { const d = fresh(); reg(d).headline_text = 'x'; return run(d); }, (r) => has(r, 'no text on a source record')],
  ['an open source\'s editor_ruling and editor_status go through checkText', () => run(fresh()), (r) => ['editor_ruling', 'editor_status', 'name', 'host'].every((k) => r.seen.includes(`pt source query.wikidata.org ${k}`))],
  ['a tab in an open source\'s editor_status fails', () => { const d = fresh(); open(d).editor_status = 'a\tb'; return run(d); }, (r) => has(r, 'query.wikidata.org editor_status: line break or tab')],
  ['a tab in an open source\'s editor_ruling fails', () => { const d = fresh(); open(d).editor_ruling = 'a\tb'; return run(d); }, (r) => has(r, 'query.wikidata.org editor_ruling: line break or tab')],
];
let failed = 0;
for (const [name, make, ok] of cases) { const r = make(); const good = ok(r); if (!good) failed++; console.log(`${good ? 'ok  ' : 'FAIL'} ${name}${good ? '' : `: ${r.problems.join(' / ') || 'no problem found'}`}`); }
if (failed) { console.error(`FAILED: ${failed} of ${cases.length} source-check tests`); process.exit(1); }
console.log(`OK (${cases.length} source-check tests)`);
