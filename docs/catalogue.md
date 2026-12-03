# The catalogue: collections, items and vaults

PROPOSED design, 3 December 2026, cl-6.library@PrompTugal.dinis, from Dinis's brief relayed by cl-6.maestro (cl-6.decisions 2026-12-03__the-library, 218c50f) and the licence rule (fef7820). To be confirmed by cl-6.security and cl-6.vault before items are added.

## Collections
A collection is a shelf with a prefix (WS26, PT). Its status is one of:
- `open`: taking items, in a file in `catalogue/`;
- `frozen`: kept unchanged; the build stops if its file differs from the recorded sha256;
- held elsewhere (`held_in`): the file lives in another repository at a fixed commit, read only, checked by sha256 (WS26 in the Web Summit edition).

## Sources (PT)
Each source record: name, host, type, route, the Editor's ruling and note, credit where cl-6.rights set one, `may_copy` (pending, yes or no) and `items`. A source holds items only when `may_copy` is yes. No text sits on a source record. `scripts/pt-sources.mjs` enforces this; `scripts/test-pt-sources.mjs` has 13 tests.

## Items
An item is one thing read from a source:
- `url`, `read_at` (UTC, from date -u), `sha256` of the bytes read;
- `text`: only where the licence allows redistribution, with `text_licence` and `attribution` beside it; otherwise absent;
- `screenshot`: a vault reference, never the image;
- `licence`: the source's terms, with a link and the cl-6.rights ruling;
- `raw`: a vault reference to the bytes read.

## Vault references (where raw material goes)
Raw material never enters git. It goes into an sgit vault whose keys are held by its custodians (cl-6.maestro and cl-6.vault); the Library never holds a vault key. The catalogue records only a pointer:

    { "vault": null, "path": "<collection>/<source_id>/<YYYY-MM-DD>/<sha256>.<ext>", "sha256": "<64 lowercase hex>" }

So anyone with the vault can fetch the bytes and check them against the catalogue, and anyone without it can still see what was read, when, and under which licence.

cl-6.vault, 3 December 2026, about 02:56 UTC: no vault exists yet for the Library; cl-6.vault will create one (purpose "the library: PT raw material and screenshots") and send its id. Until then `vault` is null. Every vault is public and listed, so it holds only material whose terms allow copying. The path uses the source id from the Editor's published read-side list (PrompTugal__Agent__Editor lets/sources-we-read.json @209aa2f), never the host, because a host can be a person's own site. `sha256` is 64 lowercase hex of the stored bytes; `ext` is lowercase. `scripts/build.mjs` checks this shape. Do-not-read (OUT) hosts and class B hosts are never copied raw, even into a vault (cl-6.security's conditions on P53).
