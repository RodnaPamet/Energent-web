# Provenance

What was taken from another source: copied or adapted code, data, and designs learned by reading. Ordinary package dependencies are not listed; the licence gate of sub-phase 1.1 checks them (allow-list in Annex C.11).

## How to add a row

- Add it in the same pull request as the file it covers.
- **Source** is the repository and path that was read; **Commit** is the full hash, or the exact version when there is no repository.
- **Licence** is the one in force at that commit, read from the licence file. For our own four repositories (`agri-saas`, `agrent-ios`, `islestone`, `inflect-compliance`) write "own".
- **Taken** is one of: copied, adapted, pattern only.
- **Changes** says what is different here.
- Third-party material inside a copied file keeps its notice, and the notice goes into `NOTICE` in the same change.

| File here | Source | Commit | Licence | Taken | Changes |
|---|---|---|---|---|---|
| `docs/adr/README.md` | `islestone: docs/adr/README.md` | `c5b9aaaefeab77ad55b99b60f12a113cf4f2378d` | own | pattern only | Written anew |
| `docs/vocabulary.md` | `islestone: docs/adr/0006-vocabulary.md` | `c5b9aaaefeab77ad55b99b60f12a113cf4f2378d` | own | pattern only | Our own words |
| `PROVENANCE.md` | `islestone: PROVENANCE.md` | `c5b9aaaefeab77ad55b99b60f12a113cf4f2378d` | own | pattern only | One table, shorter rules |
