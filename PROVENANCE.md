# Provenance

Files that came from another repository. Made from `provenance/manifest.json` by `npm run provenance:render`; do not edit it by hand. Add the row in the same pull request as the file. Package dependencies are not listed: the licence gate checks them (Annex C.11).

`port`: copied, names changed. `adapt`: copied, then changed as noted. `pattern`: read, and written new. Third-party material inside a copied file keeps its notice, and the notice goes into `NOTICE`.

| File | Source | Commit | Verdict | What changed |
|---|---|---|---|---|
| `.github/workflows/ci.yml` | `RodnaPamet/islestone: .github/workflows/ci.yml` | `c5b9aaaefeab` | pattern | Written new |
| `docs/adr/README.md` | `RodnaPamet/islestone: docs/adr/README.md` | `c5b9aaaefeab` | pattern | Written new |
| `docs/vocabulary.md` | `RodnaPamet/islestone: docs/adr/0006-vocabulary.md` | `c5b9aaaefeab` | pattern | Our own words |
| `eslint.config.mjs` | `RodnaPamet/islestone: eslint.config.mjs` | `c5b9aaaefeab` | adapt | Only the general rules |
| `jest.config.mjs` | `RodnaPamet/islestone: jest.config.mjs` | `c5b9aaaefeab` | adapt | Only the three projects and the compiler |
| `prisma.config.ts` | `RodnaPamet/agri-saas: prisma.config.ts` | `654a29200788` | adapt | One address, for migrations only |
| `prisma/schema/base.prisma` | `RodnaPamet/agri-saas: prisma/schema/base.prisma` | `654a29200788` | port | Comments written new |
| `scripts/audit-gate.mjs` | `RodnaPamet/islestone: scripts/audit-gate.mjs` | `c5b9aaaefeab` | adapt | Comments shortened |
| `scripts/i18n-diff.mjs` | `RodnaPamet/agri-saas: scripts/i18n-diff.mjs` | `654a29200788` | pattern | Bulgarian is the reference |
| `scripts/licence-exemptions.json` | `RodnaPamet/islestone: scripts/licence-exemptions.json` | `c5b9aaaefeab` | pattern | The format only; our own entries |
| `scripts/licence-gate.d.mts` | `RodnaPamet/islestone: scripts/licence-gate.d.mts` | `c5b9aaaefeab` | port | Unchanged |
| `scripts/licence-gate.mjs` | `RodnaPamet/islestone: scripts/licence-gate.mjs` | `c5b9aaaefeab` | adapt | The policy text names Annex C.11; the rules are unchanged |
| `security/audit-allowlist.json` | `RodnaPamet/islestone: security/audit-allowlist.json` | `c5b9aaaefeab` | pattern | The format only; empty |
| `src/app/global-error.tsx` | `RodnaPamet/agri-saas: src/app/global-error.tsx` | `654a29200788` | adapt | Plain markup; no error service yet |
| `src/i18n.ts` | `RodnaPamet/agri-saas: src/i18n.ts` | `654a29200788` | adapt | Bulgarian by default; one set of texts for every page |
| `src/lib/i18n/crash-copy.ts` | `RodnaPamet/agri-saas: src/lib/i18n/crash-copy.ts` | `654a29200788` | adapt | Bulgarian by default; new texts |
| `src/lib/i18n/format-date.ts` | `RodnaPamet/agri-saas: src/lib/format-date.ts` | `654a29200788` | pattern | Five styles; no English default |
| `src/lib/i18n/format-number.ts` | `RodnaPamet/agri-saas: src/lib/number-format.ts` | `654a29200788` | adapt | Exact decimals only; the short English formats left out |
| `src/lib/i18n/locales.ts` | `RodnaPamet/agri-saas: src/lib/i18n/locales.ts` | `654a29200788` | adapt | Bulgarian first and default; new cookie name |
| `src/lib/i18n/messages.ts` | `RodnaPamet/agri-saas: src/lib/i18n/bundles.ts` | `654a29200788` | pattern | Our own list of files |
| `src/lib/i18n/messages.ts` | `RodnaPamet/agri-saas: src/lib/i18n/server-messages.ts` | `654a29200788` | adapt | Falls back to Bulgarian; pages and mail use one loader |
| `tests/fixtures/licence-gate/README.md` | `RodnaPamet/islestone: tests/fixtures/licence-gate/README.md` | `c5b9aaaefeab` | port | Unchanged |
| `tests/fixtures/licence-gate/installed-manifests.json` | `RodnaPamet/islestone: tests/fixtures/licence-gate/installed-manifests.json` | `c5b9aaaefeab` | port | Unchanged |
| `tests/fixtures/licence-gate/lockfiles/dev-only-gpl.lock.json` | `RodnaPamet/islestone: tests/fixtures/licence-gate/lockfiles/dev-only-gpl.lock.json` | `c5b9aaaefeab` | port | Unchanged |
| `tests/fixtures/licence-gate/lockfiles/installed-fallback.lock.json` | `RodnaPamet/islestone: tests/fixtures/licence-gate/lockfiles/installed-fallback.lock.json` | `c5b9aaaefeab` | port | Unchanged |
| `tests/fixtures/licence-gate/lockfiles/planted-gpl.lock.json` | `RodnaPamet/islestone: tests/fixtures/licence-gate/lockfiles/planted-gpl.lock.json` | `c5b9aaaefeab` | port | Unchanged |
| `tests/fixtures/licence-gate/lockfiles/tree-shapes.lock.json` | `RodnaPamet/islestone: tests/fixtures/licence-gate/lockfiles/tree-shapes.lock.json` | `c5b9aaaefeab` | port | Unchanged |
| `tests/fixtures/licence-gate/root/docs/adr/0097-fixture-proposed.md` | `RodnaPamet/islestone: tests/fixtures/licence-gate/root/docs/adr/0097-fixture-proposed.md` | `c5b9aaaefeab` | port | Unchanged |
| `tests/fixtures/licence-gate/root/docs/adr/0098-fixture-unrelated.md` | `RodnaPamet/islestone: tests/fixtures/licence-gate/root/docs/adr/0098-fixture-unrelated.md` | `c5b9aaaefeab` | port | Unchanged |
| `tests/fixtures/licence-gate/root/docs/adr/0099-fixture-exemption.md` | `RodnaPamet/islestone: tests/fixtures/licence-gate/root/docs/adr/0099-fixture-exemption.md` | `c5b9aaaefeab` | port | Unchanged |
| `tests/fixtures/licence-gate/sources/clean.tsx` | `RodnaPamet/islestone: tests/fixtures/licence-gate/sources/clean.tsx` | `c5b9aaaefeab` | port | Unchanged |
| `tests/fixtures/licence-gate/sources/division.js` | `RodnaPamet/islestone: tests/fixtures/licence-gate/sources/division.js` | `c5b9aaaefeab` | port | Unchanged |
| `tests/fixtures/licence-gate/sources/jsx-backtick.tsx` | `RodnaPamet/islestone: tests/fixtures/licence-gate/sources/jsx-backtick.tsx` | `c5b9aaaefeab` | port | Unchanged |
| `tests/fixtures/licence-gate/sources/jsx-comment.tsx` | `RodnaPamet/islestone: tests/fixtures/licence-gate/sources/jsx-comment.tsx` | `c5b9aaaefeab` | port | Unchanged |
| `tests/fixtures/licence-gate/sources/violations.ts` | `RodnaPamet/islestone: tests/fixtures/licence-gate/sources/violations.ts` | `c5b9aaaefeab` | port | Unchanged |
| `tests/helpers/git-files.ts` | `RodnaPamet/islestone: tests/helpers/git-files.ts` | `c5b9aaaefeab` | port | Unchanged |
| `tests/unit/audit-gate-registry-unavailable.test.ts` | `RodnaPamet/islestone: tests/unit/audit-gate-registry-unavailable.test.ts` | `c5b9aaaefeab` | port | Comments shortened |
| `tests/unit/licence-gate.test.ts` | `RodnaPamet/islestone: tests/unit/licence-gate.test.ts` | `c5b9aaaefeab` | adapt | Names, the index format of our records and the list of files it expects |
