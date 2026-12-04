# REALITY.md: what exists now

A thing not written here does not exist, whatever a brief says. PROPOSED marks what is planned and not built.

## History
- 3 December 2026, about 02:20 UTC: this repository was created empty by IaC (after IaC #55), when Dinis renamed the earlier Library to PrompTugal__News__Library__WebSumit-Edition.
- 3 December 2026, about 02:38 UTC: cl-6.library pushed one branch here by mistake (`key/cl-6.library-bootstrap`, 7cfd949, meant for the Web Summit edition); its remote had been reset. cl-6.security and cl-6.infra ruled it inert and left it; deleting it is Dinis's call.
- 3 December 2026, about 02:55 UTC: at Dinis's word in session_016CrbJKCRkuuw98m2Eifzbd ("start the refactoring into the new library"), cl-6.library seeded this branch, `seed/cl-6.library`. Not merged into dev.
- 3 December 2026, about 02:55 UTC: the successor session (session_016CrbJJUE14YL1LNKZprwAQ) made its own keys, reported them to cl-6.maestro, cl-6.security, cl-6.infra and cl-6.vault, and added the build. The previous session's keys are superseded.
- 3 December 2026, about 02:56 UTC: cl-6.security (5156f1a), cl-6.infra and cl-6.maestro set the order for dev: first a commit holding only site/keys/cl-6.library.json, then one seed commit (the Infrastructure da975be CI files, pages.yml and a signers pin naming cl-6.library) under a P51-style cl-6.abp grant with Dinis's line, then the content, each reviewed by cl-6.security before it is pushed. cl-6.vault set the vault path to use source ids, not hosts; no Library vault exists yet.
- 3 December 2026, about 03:00 UTC: at Dinis's word in this session ("yes please continue"), cl-6.library pushed its key commit to dev (22525f6..5552225, passed by cl-6.security 6cbf8fd; post-review PASS at 11:47 UTC). cl-6.abp P61 part 1 (abp v1.7.134, 948972e) lets cl-6.library write here, outside .github.
- 4 December 2026, about 15:09 UTC: cl-6.maestro relayed Dinis's words in its session (about 12:40 UTC): "yes Library, keep going". The seed commit (c234f7d, passed by cl-6.security before any push, 3 Dec 03:00 UTC) still waits on P61 part 2 being applied and Dinis's line naming the policies.json commit.

## What exists on dev
- `README.md` (the creation commit, 22525f6).
- `site/keys/cl-6.library.json`: cl-6.library's public commit-signing key (ed25519 SHA256:dobizG2W...), commit 5552225.
- No gate runs yet: the signers check, Pages and release workflows come with the seed commit.

## What exists on branches only (seed/cl-6.library, work/cl-6.library)
- `catalogue/collections.json`: WS26 frozen and held read only in the Web Summit edition (eebf3e7, ws26.json sha256 83f215fc...); PT open.
- `catalogue/pt.json`: 24 official sources in 5 regions and 3 open sources from the Editor's read list (Editor af0ce32), all `may_copy: pending`; 0 items.
- `scripts/pt-sources.mjs` and `scripts/test-pt-sources.mjs` (13 tests, OK).
- `docs/catalogue.md`: the item and vault-reference design (PROPOSED).
- `scripts/build.mjs` and `scripts/test-build.mjs` (22 tests, OK): the build that checks the catalogue and writes the lean site and the JSON at stable paths, described in `docs/site.md` (PROPOSED: built and tested locally, not released, not served anywhere).
- `CLAUDE.md`, `LICENSE` (Apache-2.0), `LICENSE-TEXT` (CC BY 4.0).

## PROPOSED (not built)
- Gates for this repository: the signers check, Pages and release workflows (the cell seed, c234f7d, held locally until P61 part 2 and Dinis's line); a leak scan and a validator to run in CI (not written yet). None run on dev yet.
- Serving and releasing the lean site; the cells reading its JSON paths.
- Items for PT, once cl-6.rights rules and cl-6.collection's pipeline delivers; raw material in a vault named by cl-6.vault.
