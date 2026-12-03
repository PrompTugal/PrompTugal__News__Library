# REALITY.md: what exists now

A thing not written here does not exist, whatever a brief says. PROPOSED marks what is planned and not built.

## History
- 3 December 2026, about 02:20 UTC: this repository was created empty by IaC (after IaC #55), when Dinis renamed the earlier Library to PrompTugal__News__Library__WebSumit-Edition.
- 3 December 2026, about 02:38 UTC: cl-6.library pushed one branch here by mistake (`key/cl-6.library-bootstrap`, 7cfd949, meant for the Web Summit edition); its remote had been reset. cl-6.security and cl-6.infra ruled it inert and left it; deleting it is Dinis's call.
- 3 December 2026, about 02:55 UTC: at Dinis's word in session_016CrbJKCRkuuw98m2Eifzbd ("start the refactoring into the new library"), cl-6.library seeded this branch, `seed/cl-6.library`. Not merged into dev.

- 3 December 2026, about 02:55 UTC: the successor session (session_016CrbJJUE14YL1LNKZprwAQ) made its own keys, reported them to cl-6.maestro, cl-6.security, cl-6.infra and cl-6.vault, and added the build. The previous session's keys are superseded.
- 3 December 2026, about 02:56 UTC: cl-6.security (5156f1a), cl-6.infra and cl-6.maestro set the order for dev: first a commit holding only site/keys/cl-6.library.json, then one seed commit (the Infrastructure da975be CI files, pages.yml and a signers pin naming cl-6.library) under a P51-style cl-6.abp grant with Dinis's line, then the content, each reviewed by cl-6.security before it is pushed. The key commit is made locally and sent to security; it is not on dev. The grant and Dinis's line do not exist yet. cl-6.vault set the vault path to use source ids, not hosts; no Library vault exists yet.

## What exists (on branch seed/cl-6.library only)
- `catalogue/collections.json`: WS26 frozen and held read only in the Web Summit edition (eebf3e7, ws26.json sha256 83f215fc...); PT open.
- `catalogue/pt.json`: 24 official sources in 5 regions and 3 open sources from the Editor's read list (Editor af0ce32), all `may_copy: pending`; 0 items.
- `scripts/pt-sources.mjs` and `scripts/test-pt-sources.mjs` (13 tests, OK).
- `docs/catalogue.md`: the item and vault-reference design (PROPOSED).
- `scripts/build.mjs` and `scripts/test-build.mjs` (20 tests, OK): the build that checks the catalogue and writes the lean site and the JSON at stable paths, described in `docs/site.md` (PROPOSED: built and tested locally, not released, not served anywhere).
- `CLAUDE.md`, `LICENSE` (Apache-2.0), `LICENSE-TEXT` (CC BY 4.0).

## PROPOSED (not built)
- Gates for this repository: signed commits, the leak scan, the validator, a key bootstrap for the Library's lead. None exist here yet.
- Serving and releasing the lean site; the cells reading its JSON paths.
- Items for PT, once cl-6.rights rules and cl-6.collection's pipeline delivers; raw material in a vault named by cl-6.vault.
