# 0004 Interval store

Status: Proposed (2026-12-31)

## Context

A comparison must give the same answer again after a correction. Meter values arrive late, are replaced, and may be missing. Prices come under a licence that can end. [ADR 0003](0003-money-and-time.md) sets units and time.

| Fact | State |
|---|---|
| One series has 35,040 quarter-hours a year. 500 plants with three series give about 53 million rows a year | Our arithmetic (2.2), not a measurement |
| 500 plants give 5.76 million raw telemetry points a day | Our arithmetic (5.1) |
| The meter owner may give substitute values. ЕСО writes zero only when it gives none | Verified: [Annex A](../annexes/annex-a-law.md), M-08 |
| Values count as confirmed at the latest on the 8th of the next month. The meter owner keeps past data for 5 years | Verified: Annex A, M-07 and M-09 |
| Agrent's database image is PostgreSQL 16 without pg_partman, and none of our migrations declares a partitioned table | Verified: `agri-saas: deploy/postgres/Dockerfile` and the migrations of `agri-saas`, `islestone` and `inflect-compliance` |
| pg_partman 5.5.1 needs PostgreSQL 14 and by default does not pass the parent's rights to a partition | Verified in its [documentation](https://github.com/pgpartman/pg_partman/blob/v5.5.1/doc/pg_partman.md) |
| Agrent's role script gives the runtime role rights on every new table | Verified: `ALTER DEFAULT PRIVILEGES` in `agri-saas: prisma/init-roles.sh`. A new partition is a new table |
| Prisma cannot declare partitions | Unverified: stated in 2.2 |

## Options considered

| Option | Consequence |
|---|---|
| **PostgreSQL 16 with native partitions and pg_partman** | One backup and one set of access rules. Migrations for partitions are written by hand. No built-in compression |
| PostgreSQL with plain tables | Least work. Old raw points must be deleted row by row |
| TimescaleDB | Compression and roll-ups ready made, but under the Timescale License ([Annex C.2](../annexes/annex-c-open-source.md)) |
| A second store for telemetry (QuestDB, ClickHouse) | Built for this load, but outside row-level security. Refused |
| Correct values in place | An earlier result could not be repeated. Refused |

## Decision

1. **Database.** PostgreSQL 16 with native range partitions on the UTC start, kept by pg_partman. No TimescaleDB and no second store.
2. **Partitions.** By month for `MeterInterval`, `DeviceInterval`, `PlantInterval` and `ScadaInterval`; by week for `TelemetryPoint`, which is deleted soon (5.1). `MarketInterval` has about 35,000 rows a year and no partitions (2.3).
3. **Maintenance.** A scheduled job under the owner role makes partitions. Five years of history exist in advance for `MeterInterval`. The default partition stays empty; a row in it raises an alert.
4. **Key.** A small integer series key plus the UTC start. For meter values the version is part of it: `(seriesId, startsAt, version)`. Every company-owned row also carries `companyId`, and every interval its length. `MarketInterval` has no company, and `TelemetryPoint` is a moment without a length.
5. **Append only, for `MeterInterval`.** A correction adds rows with a higher version. A wrong import is withdrawn, not deleted. The database refuses UPDATE and DELETE on this table, except when a whole company or a person's account data is deleted. Other tables follow point 12 and the erasure an owner may choose on disconnecting a vendor (5.1).
6. **Quality.** `APPROVED`, `SUBSTITUTED`, `UNAPPROVED`, `INVERTER` or `MISSING`. No row means that nothing has arrived; a `MISSING` row means that the source has no value. Neither is zero.
7. **One reader.** `readMeterIntervals` takes the best quality in the order of point 6, then the highest version. With `atVersion` it gives the same answer for ever. No other code reads the table.
8. **Versions.** `MeteringPoint.dataVersion` rises by one with each import or withdrawal, in the same transaction. A price series has its own version. A calculation stores the versions it read, not only a digest.
9. **Origin.** Each batch names its source and file hash. The original file stays, encrypted.
10. **Only meter data in `MeterInterval`.** Modelled energy never enters it (2.7). `INVERTER` rows enter only by the copy rule of 5.1.
11. **Prices apart.** Licensed prices stand in `MarketSeries` and `MarketInterval`, without a company. Prices a producer supplies stand in `SuppliedPriceSeries` and `SuppliedPriceInterval`. Figures derived from prices stand in result tables such as `ComparisonRun`, never beside meter values. `priceAt` is the only way to a price and asks the licence each time.
12. **Retention.** Raw telemetry is kept 60 days (a setting, 30 to 90). Values of 15 minutes are kept (5.1). Turbine values of 10 minutes stay as long as the plant, unless the owner erases them or the terms of a data holder end (8.1).
13. **Access.** Row-level security stands on the parent table. The runtime role has no right on a single partition. A test asks this of every partition, also of one that pg_partman made later.

## Consequences

- Good: an old comparison can be repeated, a licence can end without touching meter data, and old raw points go by dropping a partition.
- Bad: tables keep every version, and roll-ups and partitions are our own work.
- 1.1 puts pg_partman in the image and does not take over Agrent's default rights for partitions. Those would open each new partition to the runtime role past the rules of the parent.
- 1.7 checks that the host offers pg_partman (O6). The restore drill asserts the extension and the partitions (2.2).
- 2.2 writes the migration by hand, tells the drift check about it, and measures: one plant-month in under 100 ms at p95 is a proposal.
- 3.2 names in each run the price series it used, so that the licence can hide derived figures too.

## What would change this decision

- H2 or H5 measures reads or disk growth outside the budget. Then TimescaleDB is read again, licence first.
- The chosen host cannot provide pg_partman. 2.2 then stops and asks.
- The exchange forbids storing prices or derived figures.

## Open questions

| Question | Recommendation |
|---|---|
| The key of `MeterInterval` starts with `seriesId`; rule 1 of `CLAUDE.md` asks for an index that starts with `companyId`, and 5.1 uses `(companyId, seriesId, ts)` | Put `companyId` first in all interval tables. One index then serves both |
| 60-minute and 15-minute rows can cover the same hour of one series; nothing says which counts | Refuse the import until the other batch is withdrawn |
| An unapproved correction never replaces an approved value, because quality comes before version | Keep the order. The preview of 2.5 says so and offers to withdraw the old file |
| `ComparisonRun` lists a digest of its inputs, not the versions | Store both. A digest cannot be read back |
| Precision of stored amounts, which are unrounded | `numeric` without a fixed scale. Decide in 3.2 |
| What stays when the exchange contract ends? | Hide all, delete nothing, until question 5 of 0.3 is answered |
