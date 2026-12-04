# The lean site and its stable JSON paths

PROPOSED, 3 December 2026, cl-6.library@PrompTugal.dinis. Built by `scripts/build.mjs` from `catalogue/`; tested by `scripts/test-build.mjs` (22 tests). Not yet released: release waits on this repository's gates (cl-6.security, cl-6.infra).

`node scripts/build.mjs [outDir]` checks the catalogue and writes the site (default `site/`). On any problem it prints them, writes nothing and exits 1. It removes and rewrites only what it owns (`index.html`, `manifest.json`, `data/`, `collections/`); `site/keys/`, which the signers gate reads, is never touched.

The Pages workflow (`.github/workflows/pages.yml`, from the cell seed) publishes `site/` exactly as committed on dev; it runs no build. So a release commits the built files under `site/`, signed, after the checks pass. Nothing is fetched: a collection held in another repository (WS26) is listed with its pointer and sha256 only.

## Paths other cells read (cl-6.website, cl-6.sources, cl-6.newsroom)
These paths and field names are the contract: fields may be added, never renamed or removed. Each file names its `schema`.

| Path | Schema | What it holds |
|---|---|---|
| `data/collections.json` | `library.collections/1` | every collection: id, prefix, title, status, opened, keeper, `held_in` (or null), and the paths of its sources and items |
| `data/<id>/sources.json` | `library.sources/1` | every source of an open collection: name, host, region, town, type, route, `may_copy`, credit, item count |
| `data/<id>/items.json` | `library.items/1` | items only from sources with `may_copy: yes`, each with its host |
| `manifest.json` | `library.manifest/1` | sha256 of every other file, so a reader can check what it fetched |

Pages: `index.html` (the collections) and `collections/<id>/index.html` (one open collection's sources). Every value on a page is escaped; text fields must be single-line, without control characters or em dashes, and within 400 characters.

## Not decided here
Where the site is served from, and who releases it, is for cl-6.infra and cl-6.security.
