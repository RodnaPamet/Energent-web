# 0009 Third-party licence exceptions

Status: Proposed (2026-12-31)

## Context

`scripts/licence-gate.mjs` stops the build when a package that can reach production has a licence outside the allow-list of [Annex C.11](../annexes/annex-c-open-source.md). The first install brought 17 such packages. All stand in the table "Known exemptions" there. None is imported by our code.

- Fourteen come with `next`, which names `sharp` as an optional dependency for resizing images. They hold libvips, under LGPL-3.0-or-later. Verified: each tarball was downloaded on 31 December 2026, its hash equals the one in `package-lock.json`, and its README lists the bundled libraries.
- `caniuse-lite` comes with `next`: browser data under CC-BY-4.0. Verified: its LICENSE.
- `elkjs` (EPL-2.0) and `@visx/vendor` come with the command-line tool of Prisma. Verified: their LICENSE files. `@visx/vendor` declares "MIT and ISC", which the gate cannot read; the texts are MIT and ISC.

| Package | Version | Licence |
|---|---|---|
| `@img/sharp-libvips-darwin-arm64` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-darwin-x64` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-linux-arm` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-linux-arm64` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-linux-ppc64` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-linux-riscv64` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-linux-s390x` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-linux-x64` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-linuxmusl-arm64` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-libvips-linuxmusl-x64` | 1.3.5 | LGPL-3.0-or-later |
| `@img/sharp-wasm32` | 0.35.6 | Apache-2.0 AND LGPL-3.0-or-later AND MIT |
| `@img/sharp-win32-arm64` | 0.35.6 | Apache-2.0 AND LGPL-3.0-or-later |
| `@img/sharp-win32-ia32` | 0.35.6 | Apache-2.0 AND LGPL-3.0-or-later |
| `@img/sharp-win32-x64` | 0.35.6 | Apache-2.0 AND LGPL-3.0-or-later |
| `@visx/vendor` | 4.0.0-alpha.0 | MIT AND ISC |
| `caniuse-lite` | 1.0.30001835 | CC-BY-4.0 |
| `elkjs` | 0.11.1 | EPL-2.0 |

## Options considered

1. **Accept the 17 packages by name and version.** Small duties, listed below. A new version stops the gate until somebody reads it again.
2. **Add the licences to the allow-list.** Then any package under LGPL or EPL would pass unread. Refused.
3. **Remove the packages.** npm keeps the optional packages of `next` in the lockfile also when image resizing is switched off, so the gate would still stop.

## Decision

Option 1.

1. Each package has an entry in `scripts/licence-exemptions.json` with its version, the evidence and this record. The gate refuses the entries until this record is accepted.
2. They are used unmodified. libvips stays a separate shared library: not linked statically, not stripped, and replaceable.
3. An image that contains libvips or `elkjs` carries their notices, and `NOTICE` names them. 1.7 builds the images.
4. A package outside this table is a new question to the owner. No agent adds one.

## Consequences

- Good: the licences of all other packages are checked on every change.
- Bad: an update of `next` or `prisma` may need new entries, read by a person or an agent, before it can be merged.

## What would change this decision

- `next` stops naming `sharp`, or Prisma's tool drops its browser studio. The entries then go, and the gate says so.
- A lawyer reads the LGPL duties differently.

## Open questions

None.
