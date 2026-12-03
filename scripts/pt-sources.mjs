// The source records of a sources collection (PT, Portugal sources): regional sources (regions[].towns[].sources[]) and
// open sources (open_sources[]) get the same checks (cl-6.security 1133a2c and c71ae58, 3 Dec 2026). Used by build.mjs
// and tested by test-pt-sources.mjs. Returns a list of problems; checkText(where, value, max) is the build's own text check.
export const SOURCE_TEXT_FIELDS = ['name', 'host', 'editor_ruling', 'editor_note', 'editor_status', 'credit'];

export function sourcesOf(data) {
  return [...(data.regions || []).flatMap((r) => (r.towns || []).flatMap((t) => t.sources || [])), ...(data.open_sources || [])];
}

export function checkSources(id, data, checkText) {
  const problems = [];
  for (const s of sourcesOf(data)) {
    const w = `${id} source ${s.host}`;
    if (!['pending', 'yes', 'no'].includes(s.may_copy)) problems.push(`${w}: may_copy must be pending, yes or no`);
    if (!Array.isArray(s.items)) problems.push(`${w}: items must be a list`);
    else if (s.may_copy !== 'yes' && s.items.length) problems.push(`${w}: items held from a source not cleared to copy`);
    if ('headline_text' in s || 'text' in s) problems.push(`${w}: no text on a source record`);
    for (const k of SOURCE_TEXT_FIELDS) checkText(`${w} ${k}`, s[k], 400);
  }
  return problems;
}
