## Annex C: open-source and data-source register

Read before adding a library, a container or an outside data source. Every licence was checked on **31 December 2026** in the project's own licence file or in the package registry, unless a row says otherwise. Terms change: ThingsBoard and Predbat both left ordinary open-source terms. Read the licence again at the version you install and correct this annex in the same pull request.

This is an engineering register, not legal advice.

### C.1 Verdicts

| Verdict | Meaning |
|---|---|
| **Embed** | A pinned dependency in our server, service or app |
| **Sidecar** | A separate, unmodified program in its own container or process. We do not link to it or copy from it |
| **Pattern** | Read it for ideas or facts. Copy no code. Do not install it |
| **Avoid** | Do not install, copy or ship it. Every GPL and AGPL project in this annex is here, except the server programs named in C.2 |

If a library is not listed, it has no verdict: add a row first. Our own four repositories are not third-party code; for them see Annex D and the provenance manifest. The Dub-derived web UI files and the Nucleo icons stay out of the new repositories. So does tldraw, with one possible exception: the drawing editor of 6.9 part C, if the owner chooses it in O22 (C.8).

**Ordinary web packages have no row here.** The files taken from Agrent bring Next.js, React, Prisma, next-intl, NextAuth, Zod and others. All of these named ones are MIT, ISC or Apache-2.0 in Agrent's lockfile. The gate of C.11 judges them and writes them into `software.json`. A row by hand is needed for a library that calculates, draws, reads files from outside, talks to a plant or runs as its own process, and for each exception.

### C.2 Server, database and infrastructure

| Name | Use here | Licence | Verdict | Sub-phase | Note |
|---|---|---|---|---|---|
| [pg_partman](https://github.com/pgpartman/pg_partman) 5.5.1 | Creates and drops partitions | PostgreSQL | Embed (database image) | 1.1, 2.2, 5.1 | Needs PostgreSQL 14 or newer. Check before O6 that a managed host offers it |
| PostgreSQL 16 | Database | PostgreSQL | Sidecar | 1.1 | |
| [PostGIS](https://github.com/postgis/postgis) | Plant and parcel geometry | **GPL-2.0-or-later** | Sidecar | 1.1, 2.1, 10.2 | Extension in its own database process, unmodified, already used in Agrent. Name it in the exception list of C.11. No source in our repositories |
| [ClamAV](https://github.com/Cisco-Talos/clamav) | Virus scan of uploads | **GPL-2.0** | Sidecar | 1.7, 2.5 | Same rule: own container, reached over its socket |
| Redis 7.4 and later | Queues, limits, caches | RSALv2 or SSPLv1; from 8.0 also AGPL-3.0 | **Avoid by default** | 1.1, 1.7 | `redis:7-alpine`, Agrent's image, is in this family. RSALv2 allows our internal use and forbids offering Redis as a service, but it is not open source. Use one of the next two rows, or have the owner accept RSALv2 in writing |
| [Valkey](https://github.com/valkey-io/valkey) | Same | BSD-3-Clause | Sidecar, preferred | 1.1, 1.7 | BullMQ's README names a Valkey client adapter. Run the real-queue test against it before choosing |
| Redis 7.2 | Same | BSD-3-Clause | Sidecar, second choice | 1.1, 1.7 | Last BSD line. Check how long it still gets security fixes |
| [BullMQ](https://github.com/taskforcesh/bullmq) | Jobs | MIT | Embed | 1.1 | |
| [PgBouncer](https://github.com/pgbouncer/pgbouncer), [pgBackRest](https://github.com/pgbackrest/pgbackrest), [Caddy](https://github.com/caddyserver/caddy) | Pooling, backups, web proxy | ISC, MIT, Apache-2.0 | Sidecar | 1.7 | |
| [TimescaleDB](https://github.com/timescale/timescaledb) Apache edition | Time-series storage | Apache-2.0 | Avoid for now | 2.2 | Little gain without the parts below |
| TimescaleDB Community | Compression, continuous aggregates, retention jobs, gap filling | Timescale License | Avoid for now | 2.2 | Allows products like ours if customers are told the licence applies and may not change the schema. Reconsider only if partitions prove too slow |
| QuestDB, ClickHouse, VictoriaMetrics, Apache IoTDB | Second store for telemetry | Apache-2.0 | Avoid | 5.1 | A second store sits outside row-level security |
| Own table reader, `inflect-compliance: src/lib/tabular/index.ts` | Meter files, statements, SCADA files | own code | Embed | 2.5, 3.5, 8.1 | Reads CSV and XLSX piece by piece. No library needed |
| `xlsx` (SheetJS) on npm, 0.18.5 | Reading spreadsheets | Apache-2.0 | **Avoid** | 2.5 | The npm version is from 2022 and has two high advisories (GHSA-4r6h-8v6p-xvw6, GHSA-5pgg-2g8v-p4x9), fixed only in versions newer than the one npm offers |
| [write-excel-file](https://gitlab.com/catamphetamine/write-excel-file) | XLSX exports | MIT | Embed | 4.4, 4.6, 6.6 | Already used in islestone and inflect-compliance. Sheet names and headings in Bulgarian |
| [PDFKit](https://github.com/foliojs/pdfkit) 0.21.0 | Every PDF made on the server | MIT | Embed | 2.6, 3.6, 3.8, 4.4, 6.8, 7.7 | Take 0.21.0, as islestone and inflect-compliance do, not Agrent's 0.20.2: that one brings `png-js` 2.0.0, which declares no licence and stops the gate. 0.21.0 brings `png-js` 3.0.0, MIT. The PDF is made from Bulgarian texts with the font of C.8 |
| [astronomy-engine](https://github.com/cosinekitty/astronomy) 2.1.19 | Sun position on the server | MIT | Embed | 2.7, 5.1 | Already used in Agrent |
| [suncalc](https://github.com/mourner/suncalc) | Same | BSD-2-Clause text; npm licence field empty | Avoid | | Not needed beside astronomy-engine, and the empty field fails the gate |
| nrel-spa (npm) | Same | MIT claimed | Avoid | | A port of NREL's C code, which according to pvlib may not be redistributed (research report) |
| [sharp](https://github.com/lovell/sharp) and its prebuilt libvips binaries (`@img/sharp-*`) | Image resizing. Next.js brings it as an optional dependency | sharp Apache-2.0; **libvips LGPL-3.0-or-later** | Embed unmodified, with a written exemption | 1.1 | It is in the lockfile from the first install, also if the image optimiser is switched off, so the gate stops until the entries exist. 14 packages carry the LGPL, one per platform. On Linux libvips is a separate shared library loaded at run time: do not change it, link it statically or strip it, keep it replaceable, and put its notice in `NOTICE` and in the image. See C.11, "Known exemptions" |
| `caniuse-lite` | Browser-support data, a dependency of Next.js | CC-BY-4.0 | Embed, with a written exemption | 1.1 | Asks for attribution only |
| `elkjs` 0.11.1 and `@visx/vendor`, under `@prisma/studio-core` | Come with the Prisma command-line tool; our code does not import them | EPL-2.0; MIT and ISC, written in a form the gate cannot read | Embed unmodified, with a written exemption | 1.1 | An image that contains `elkjs` carries its notice. `@visx/vendor` also comes with visx (C.8) |

### C.3 Solar

| Name | Use here | Licence | Verdict | Sub-phase | Note |
|---|---|---|---|---|---|
| [pvlib](https://github.com/pvlib/pvlib-python) 0.16.2 | Sun position, irradiance on the panel, cell temperature, AC power | BSD-3-Clause | Embed (Python service) | 5.7, 9.1 | The core of the solar model |
| [pvanalytics](https://github.com/pvlib/pvanalytics) 0.2.2 | Finds stale values, clipping, clear periods | MIT | Embed (Python service) | 5.7 | Last release November 2024. Pin it and cover the functions we use with our own tests |
| [RdTools](https://github.com/NatLabRockies/rdtools) 3.2.1 | Degradation and soiling after a long history | MIT | Embed (Python service) | 5.7 | Importing its filters imports `xgboost`: see C.9, trap 6 |
| [solarfactors](https://github.com/pvlib/solarfactors) 1.6.1 | Two-sided panels | BSD-3-Clause | Embed, later | 5.7 | Only if pilots have such panels. The older `pvfactors` stopped in 2022 |
| [Solar Forecast Arbiter](https://github.com/SolarArbiter/solarforecastarbiter-core) | Definitions of forecast scores | MIT | Pattern | 9.1 | Last release 2022 |
| [Quartz Solar Forecast](https://github.com/openclimatefix/open-source-quartz-solar-forecast) 1.2.15 | Ready-made site forecast | MIT | Pattern | 9.1 | Trained on UK sites; see trap 5 |
| [PVNet](https://github.com/openclimatefix/PVNet) | Regional forecast from satellite images | MIT | Avoid | | Needs satellite data and training |
| pysolar | Sun position | **GPL** | Avoid | | pvlib covers it |

### C.4 Wind

| Name | Use here | Licence | Verdict | Sub-phase | Note |
|---|---|---|---|---|---|
| [windpowerlib](https://github.com/wind-python/windpowerlib) 0.2.2 | Wind speed to power, height and air density | MIT | Embed (Python service) | 8.2, 9.1 | Last release February 2024. Use the bundled tables only; the loader can call the internet |
| Its bundled turbine table | Library power curves | MIT for the package; **source rights unverified** | Pattern until 0.5 answers | 8.2 | 140 turbines, 67 with a power curve. The table names maker brochures and other websites as sources |
| [turbine-models](https://github.com/NatLabRockies/turbine-models) 0.2.2 | More library curves | BSD-3-Clause (package metadata) | Pattern until 0.5 answers | 8.2 | Same question about the origin of each curve |
| [OpenOA](https://github.com/NatLabRockies/OpenOA) 3.3.1 | Filters, power-curve fits, long-term yield | BSD-3-Clause | Embed, batch only | 8.2, 8.3 | Installs notebook tools and a client for US energy data. It has its own dependency group and image: C.9, trap 7 |
| [FLORIS](https://github.com/NatLabRockies/floris), [foxes](https://github.com/FraunhoferIWES/foxes) | Wake models | BSD-3-Clause, MIT | Avoid for now | | Design tools; no owner question needs them yet |
| wtphm | Turbine faults | **GPL-3.0** | Avoid | | Last release 2020 |

A curve from the owner's contract or commissioning test always wins over a library curve. No screen says that a result follows IEC 61400-12: it is a paid standard for certified tests.

### C.5 Forecasting, optimisation and the Python service

| Name | Use here | Licence | Verdict | Sub-phase | Note |
|---|---|---|---|---|---|
| [FastAPI](https://github.com/fastapi/fastapi), [Uvicorn](https://github.com/Kludex/uvicorn), Pydantic | The service | MIT, BSD-3-Clause, MIT | Embed | 5.7 | No database access, no outbound network |
| [LightGBM](https://github.com/lightgbm-org/LightGBM) 4.7.0 | Corrects the physical forecast per plant | MIT | Embed | 9.1 | The package metadata names no licence; the repository's file is MIT |
| [statsforecast](https://github.com/Nixtla/statsforecast) 2.1.1 | Simple comparison forecasts | Apache-2.0 | Embed | 9.1 | Requires pandas below 3 |
| [HiGHS](https://github.com/ERGO-Code/HiGHS) (`highspy` 1.16.1) | Battery schedule | MIT | Embed | 9.5 | Do not install `highspy-extras` unless its separate licence was read |
| linopy, PuLP, CVXPY | Writing optimisation models | MIT, MIT, Apache-2.0 | Avoid for now | 9.5 | `highspy` is enough for one battery |
| [FlexMeasures](https://github.com/FlexMeasures/flexmeasures), [EMHASS](https://github.com/davidusb-geek/emhass), PyPSA | Whole planning systems | Apache-2.0, MIT, MIT | Pattern | 9.5, 9.6 | Useful as worked examples of battery limits |
| [Chronos](https://github.com/amazon-science/chronos-forecasting) | Pretrained forecast model | Code Apache-2.0; **weights not read** | Avoid until read | 9.1 | Only as an offline comparison, after its weight licence is recorded |
| [TimesFM](https://github.com/google-research/timesfm) 3.0 | Same | Code Apache-2.0; **weights non-commercial** | Avoid | | The README forbids commercial use of downloaded 3.0 weights. Weights up to 2.5 are Apache-2.0 |
| [TabPFN](https://github.com/PriorLabs/TabPFN) 2.5 to 3.5 | Same | Code Apache-2.0; **weights non-commercial** | Avoid | | The default model is one of the non-commercial ones |
| energy-py-linear, glpk.js | Battery and linear programs | **GPL-3.0** | Avoid | | HiGHS covers both |
| [Predbat](https://github.com/springfall2008/batpred) | Home battery planner | **Personal use only** (version 2, 19 December 2026) | Avoid | | Not open source |

### C.6 Protocols and the plant gateway

Nothing here is needed before 8.5. Until then the product reads vendor clouds and files.

| Name | Use here | Licence | Verdict | Sub-phase | Note |
|---|---|---|---|---|---|
| [node-opcua](https://github.com/node-opcua/node-opcua) | OPC UA from a wind farm's control system | MIT | Embed | 8.5 | |
| [asyncua](https://github.com/FreeOpcUa/opcua-asyncio) | Same, Python | LGPL-3.0-or-later | Avoid | 8.5 | node-opcua covers it |
| [modbus-serial](https://github.com/yaacov/node-modbus-serial) | Modbus in our own reader | ISC | Embed | 8.5, 11.3 | Build the reader without any write function |
| [Telegraf](https://github.com/influxdata/telegraf) | Alternative reader on the gateway | MIT | Sidecar | 11.3 | Has a Modbus input. Compare with our own reader before choosing |
| [ThingsBoard gateway](https://github.com/thingsboard/thingsboard-gateway) | Same | Apache-2.0 | Pattern | 11.3 | The gateway is Apache-2.0; the ThingsBoard server is not |
| [pymodbus](https://github.com/pymodbus-dev/pymodbus), [pysunspec2](https://pypi.org/project/pysunspec2/) | Python Modbus and SunSpec | BSD-3-Clause, Apache-2.0 | Embed only if the gateway is Python | 11.3 | |
| [SunSpec models](https://github.com/sunspec/models) | Register definitions for many inverters | Apache-2.0 | Embed as data | 11.1, 11.3 | Model 123 has a time limit on power limits, needed for safe control |
| [Mosquitto](https://github.com/eclipse-mosquitto/mosquitto) | MQTT broker | EPL-2.0 OR BSD-3-Clause (the project calls the second one EDL-1.0) | Sidecar | 11.3 | Choose BSD-3-Clause in the register |
| [MQTT.js](https://github.com/mqttjs/MQTT.js) | MQTT on the server | MIT | Embed | 11.3 | Never on the phone |
| [open62541](https://github.com/open62541/open62541) | OPC UA in C | MPL-2.0 | Avoid | | Acceptable licence, no need |
| [lib60870](https://github.com/mz-automation/lib60870), [c104](https://github.com/Fraunhofer-FIT-DIEN/iec104-python) | IEC 60870-5-104 | **GPL-3.0** (lib60870 also sold commercially) | Avoid | 8.5, 11.3 | Shipping either in a gateway box is distribution under the GPL |
| [libiec61850](https://github.com/mz-automation/libiec61850) | IEC 61850 | **GPL-3.0** or commercial | Avoid | 8.5, 11.3 | Same |

A plant that speaks only IEC 60870-5-104 or IEC 61850 is reached through its control-system supplier's OPC UA, Modbus or file export. A commercial licence is an owner decision with a price in hand.

### C.7 Vendor clients (for reading only)

We write our own adapters in TypeScript from the vendors' official documents. The projects below show what integrators met in practice; none is installed. An MIT licence on a client gives no right to use the vendor's interface. Do not follow a client that imitates the vendor's phone app.

| Vendor | Project | Licence | Verdict | Sub-phase | What it is good for |
|---|---|---|---|---|---|
| Huawei | [HomeAssistant-FusionSolar](https://github.com/tijsverkoyen/HomeAssistant-FusionSolar) | MIT | Pattern | 5.2 | Northbound account steps, one login session, strict limits |
| Huawei | fusion-solar-py | MIT | Avoid | | Imitates the portal |
| Huawei | [huawei-solar-lib](https://github.com/wlcrs/huawei-solar-lib) | **AGPL-3.0** | Avoid | | The best-known local library. For local reading use Huawei's register document |
| Sungrow | [pysolarcloud](https://github.com/bugjam/pysolarcloud) | MIT | Pattern | 5.3 | OAuth quirks, regional servers. It also writes settings: read past that part |
| Sungrow | GoSungrow, SunGather | **GPL-2.0, GPL-3.0** | Avoid | | |
| SolarEdge | [solaredge](https://github.com/EVWorth/solaredge) 3.3.0 | MIT | Pattern | 5.4 | V2 methods, token rotation, credits |
| Solis | [solis-sensor](https://github.com/hultenvp/solis-sensor) | Apache-2.0 | Pattern | 5.4 | Warns that the vendor's cloud is unstable |
| Growatt | [PyPi_GrowattServer](https://github.com/indykoning/PyPi_GrowattServer) | MIT | Pattern | 5.4 | Limits and error codes |
| Deye, SOLARMAN | [pysolarmanv5](https://github.com/jmccrohan/pysolarmanv5), [ha-solarman](https://github.com/davidrapan/ha-solarman), [home_assistant_solarman](https://github.com/StephanJoubert/home_assistant_solarman) | MIT, MIT, Apache-2.0 | Pattern | 5.4 | Local logger and register maps |
| SMA, Fronius, GoodWe | [pysma](https://github.com/kellerza/pysma), [pyfronius](https://github.com/nielstron/pyfronius), [goodwe](https://github.com/marcelblijleven/goodwe) | MIT | Pattern | 5.4, 11.3 | Local network only, not the clouds |
| Sigenergy, Victron | [Sigenergy-Local-Modbus](https://github.com/TypQxQ/Sigenergy-Local-Modbus), [victron_mqtt](https://github.com/tomer-w/victron_mqtt) | MIT | Pattern | 5.4, 11.3 | Local only |
| Many makes | [evcc](https://github.com/evcc-io/evcc) | MIT, **except sponsor-only parts** | Pattern | 11.3 | Files marked in their header are excluded from the MIT licence. Copy nothing |

### C.8 Whole platforms, the web desk, Bulgarian language and the phone

| Name | Licence | Verdict | Note |
|---|---|---|---|
| [ThingsBoard](https://github.com/thingsboard/thingsboard) 4.4.0 and later | Business Source License 1.1 | **Avoid** | Free commercial use only up to 100 devices and one server, with a licence key and visible branding. Each data source counts as a device |
| [OpenEMS](https://github.com/OpenEMS/openems) Edge and Backend | EPL-2.0 | Pattern | Ideas for 11.3 |
| OpenEMS UI | **AGPL-3.0** | Avoid | Same repository, other licence |
| [Grafana](https://github.com/grafana/grafana) | **AGPL-3.0** | Avoid in the product | As an unmodified internal operations tool it needs the owner's entry in the exception list |
| [emoncms](https://github.com/emoncms/emoncms) | **AGPL-3.0** | Avoid | |
| [Home Assistant](https://github.com/home-assistant/core) | Apache-2.0 | Pattern | Each integration has libraries with their own licences |
| VOLTTRON, Eclipse Ditto, Eclipse Hono | Apache-2.0, EPL-2.0, EPL-2.0 | Avoid | Too heavy for this scale |
| solaranzeige | not found | Avoid | No licence means no permission |
| [Atlas CMMS](https://github.com/Grashjs/cmms) | **AGPL-3.0** or paid | Avoid; read public documentation only | Tasks (6.1) and work orders (7.2) come from Islestone's project functions, as kept in `inflect-compliance` (Annex D) |
| openMAINT | AGPL with a logo condition (unverified) | Avoid | |
| [OpenDroneMap](https://github.com/OpenDroneMap/ODM) | **AGPL-3.0** | Avoid | 7.4 and 7.5 accept finished thermography reports as files |
| QElectroTech | **GPL-2.0** | Avoid in the product | A user may draw with it and upload the PDF |

**The project desk (6.9, optional, O22).** Tasks, projects, templates and clocks need no library from this annex. Only the web desk does.

| Name | Use here | Licence | Verdict | Sub-phase | Note |
|---|---|---|---|---|---|
| [SVAR React Gantt](https://github.com/svar-widgets/react-gantt), npm `@svar-ui/react-gantt` 2.8.6, free core | Bar chart of stages and tasks | MIT since 2.4.3; **2.3.1 to 2.3.4 are GPL-3.0** | Embed, web only | 6.9 A | One adapter file, loaded on demand. Details below |
| SVAR's PRO edition, trial packages and the old `wx-react-gantt` | Same | Paid, terms not read; `wx-react-gantt` GPL-3.0 | **Avoid** | | C.12 |
| [tldraw](https://github.com/tldraw/tldraw) 3.15.6 exactly | Editor for a single-line diagram | **Its own licence, not open source** | Avoid, unless O22 chooses part C; then Embed with an exemption | 6.9 C only | Conditions below |
| [dagre](https://github.com/dagrejs/dagre), npm `@dagrejs/dagre` | Places the symbols of a generated diagram | MIT | Embed, only if the simple layout is not enough | 7.7 last step, 6.9 C | Used in inflect-compliance to tidy up a canvas |

*SVAR, what to hold to.* Start from `inflect-compliance: src/components/pm/work-items/timeline/svar-adapter.tsx` and its guard `tests/guards/pm-svar-core-only.test.ts`.

- About 30 `@svar-ui` packages come with it, all declaring MIT. Pin them together. Never go below 2.4.3 and never copy code from an older version.
- Its theme loads an icon font from `cdn.svar.dev` unless `fonts={false}` is set, and two of its stylesheets name the same host. We did not find that font's licence. Use neither.
- inflect-compliance patches five lines of the grid (`patches/@svar-ui+react-grid+2.7.10.patch`) so that a screen reader gets the rows right. Take the patch if we take that version.
- The free core has no critical path and no scheduling. That suits 6.9, which shows neither.
- It ships no Bulgarian that we rely on: our adapter gives it every heading and label in the reader's language, Bulgarian by default.

*tldraw, conditions for part C.* Checked in the licence text of 3.15.6 (`inflect-compliance: public/vendor/tldraw/3.15.6/LICENSE-3.15.6.md`) and in `islestone: docs/adr/0001-code-provenance-and-licences.md`, D3.

- Commercial use is allowed while the watermark is not disabled, hidden, removed or altered, and the licence check is left alone. A copy of the licence goes with every distribution. Removing the watermark needs a paid Business License; its price was not read.
- **Stay at 3.15.6.** From 4.0 production needs a paid key. Hold the version in a test and in the update robot.
- In production it asks `cdn.tldraw.com` for one image. islestone refuses the request by its content policy; inflect-compliance lets it through and lists tldraw as a processor. tldraw must answer in writing before part C starts (6.9).
- Icons, fonts and message files also come from that host by default. Serve them ourselves.
- **It has no Bulgarian**, although it ships 48 languages. Our own texts exist in `inflect-compliance: src/components/processes/tldraw/translation-bg.ts`; without them a Bulgarian user sees an English editor. Set the editor's language from the user's choice, not from the browser.
- The electrical library of 7.7 and its generated drawing need no tldraw.

**Bulgarian language.** Bulgarian is the product's default and fallback language, so its tools have rows like any other part.

| Name | Use here | Licence | Verdict | Sub-phase | Note |
|---|---|---|---|---|---|
| **bgOffice dictionary** OOo-spell-bg 4.3 (Radostin Radnev): `bulgarian.dict`, `bulgarian.affix` | Search inside Bulgarian texts by word form: «книгите» finds «книга» | Offered under GPL-2.0-or-later, LGPL-2.1-or-later or MPL-1.1. **We take MPL-1.1 and use it as MPL-2.0**, which MPL-1.1 section 6.2 allows | Embed as data in the database image, **only when a feature searches inside texts** | Not in 1.1. First possible user 10.6 | Rules below |
| LibreOffice's copy of the same dictionary (bg_BG) | Same | Ships only the GPL-2.0 text | **Avoid** | | Take the files from the row above |
| PostgreSQL's own word stemmers | Same | PostgreSQL | Avoid for Bulgarian | | There is none for Bulgarian. The Russian one leaves the article on («задачата» becomes «задачат») |
| ICU collation in PostgreSQL; `Intl` in Node.js | Sorting names and titles; numbers and dates | Part of both programs | Embed (already inside) | 1.1 | No package needed. Ask for `bg` by name; never rely on the machine's language |
| DejaVu Sans, `agri-saas: src/lib/pdf/fonts/` | Cyrillic font in PDFs | Bitstream Vera licence with DejaVu changes (`LICENSE` beside the files) | Embed | 2.6 | Keep the licence file with the font; one row in `assets.json` |
| Noto Sans, `inflect-compliance: src/data/fonts/` | Same | OFL-1.1 (`OFL.txt` beside the files) | Embed, second choice | | One family is enough |

Rules for the dictionary, from `islestone: docs/adr/0007-third-party-licence-exceptions.md` (E10) and `inflect-compliance: docs/attributions.md`:

- Take the folder `inflect-compliance: deploy/postgres/tsearch_data/` whole, with its `README`, `Copyright_spell.txt` and `LICENSE-MPL-2.0.txt`, and check the files against the hashes in `deploy/postgres/dictionary.json`. The word lists were only converted to UTF-8. If we change a word in them, MPL-2.0 asks us to offer the changed file to whoever we give the image to.
- The npm gate never sees it. It needs its own ADR, a row in `assets.json` and its notices inside the database image.
- The search set-up to copy is `inflect-compliance: prisma/migrations/20270116100000_pm_search_configuration/migration.sql`: Cyrillic words through the dictionary, Latin words through the English stemmer, anything unknown as typed.
- Our trade words are partly missing. «централа», «турбина», «електромер» and «присъединяване» are in it; «инвертор», «фотоволтаик» and «стринг» are not, so they are found only as typed. Test with real task titles, and add such words in a file of our own, not in theirs.
- The files must lie inside the database server. A managed PostgreSQL may not allow that; ask before O6. Each connection that uses it needs about 9 MB (islestone's measurement).
- The search index keeps the words readable in the database and in every backup, also when the text itself is encrypted. That is a privacy decision for the owner, not a technical detail.

The search in 6.1 covers number, title and firm and needs none of this. We studied no text-recognition or spelling program: statement photos go through the reader of 3.5. Working days and holidays are our own code and data (3.7), not a package.

**iPhone.** The app keeps one outside package, [sentry-cocoa](https://github.com/getsentry/sentry-cocoa) (MIT), as Agrent does. Apple's frameworks cover charts, widgets, maps and sign-in. These have acceptable licences and are **not** adopted: [GRDB](https://github.com/groue/GRDB.swift) (MIT), [swift-openapi-generator](https://github.com/apple/swift-openapi-generator) (Apache-2.0; the only one worth a trial, in 1.4), mqtt-nio (Apache-2.0), [CocoaMQTT](https://github.com/emqx/CocoaMQTT) (EPL-1.0 or EDL-1.0). Apple's EnergyKit is limited to the contiguous United States (unverified). For 11.5, [Skip](https://github.com/skiptools/skip) (Apache-2.0) turns SwiftUI into Android code and is the candidate for a trial.

**Admin web.** [visx](https://github.com/airbnb/visx) (MIT) for charts and [MapLibre GL JS](https://github.com/maplibre/maplibre-gl-js) (BSD-3-Clause) for maps, both already used in Agrent.

**Trader settlement.** We found no open-source tool that compares a trader's settlement with exchange prices. The search was not exhaustive. Phase 3 is our own code.

### C.9 Traps

1. **Two names, two licences.** `entsoe-py` is MIT; `entsoe-apy` is GPL-3.0-or-later. One letter decides.
2. **`entsoe-api-client` 1.0.3 is unsafe.** It pins `fast-xml-parser` at exactly 4.2.5, which has a critical advisory (GHSA-m7jm-9gc2-mpf2, CVSS 9.3) and high ones for entity expansion (GHSA-jmr7-xgp7-cmfj, GHSA-8gc5-j5rx-235r). One research strand recommended it; the correction wins. If ENTSO-E is ever used, write a small client on a current `fast-xml-parser`, refuse documents with a DOCTYPE and cap the size.
3. **The exchange's API documentation has traps of its own.** See C.10, "Exchange API facts".
4. **SolarEdge V1 is dead.** It was retired on 3 November 2026 and answers HTTP 410 (client README). Old tutorials and versions 2.x of the client do not work. In V2 every call costs a credit: one endpoint every 15 minutes is 2,976 calls in a 31-day month, over the free 2,000.
5. **Quartz Solar Forecast switches off certificate checks.** Importing `quartz_solar_forecast/data.py` replaces Python's default HTTPS context with an unverified one. This affects later `urllib` and `http.client` calls in the same process that bring no context of their own, not libraries that build their own. It also calls Open-Meteo's free, non-commercial hosts.
6. **RdTools brings NVIDIA's library.** `rdtools` needs `xgboost`, and on Linux `xgboost` needs `nvidia-nccl-cu13`, a 206 MB file whose package declares no licence. Replace it with `xgboost-cpu` (Apache-2.0) through an override and test every RdTools function we call. RdTools is installed only with step 4 of 5.7.
7. **OpenOA and statsforecast change the whole service.** On Python 3.13 the seven libraries of the plan resolve together (104 packages), but pandas falls from 3.1.2 to 2.3.3 and SciPy from 1.18.1 to 1.16.3. The plan is set: the service of 5.7 starts on pandas 2.x, because statsforecast (9.1) needs it, and OpenOA gets its own batch image in 8.2. Record both in an ADR in 5.7.
8. **Package metadata is not the whole licence.** The `shapely` file says BSD and contains GEOS under LGPL-2.1. The NumPy and SciPy files contain GCC runtime parts (GPL-3.0 with the GCC exception; SciPy also LGPL-2.1). Unmodified use on our own server is fine. Shipping them to customers, for example in a gateway, needs their notices and a fresh look.
9. **Split repositories.** OpenEMS, TimescaleDB, Grafana and evcc hold parts under different licences. A licence badge describes only the largest part.
10. **Model weights and data are not code.** TabPFN and TimesFM have free code and non-commercial weights.
11. **Moved projects.** The former NREL projects now live under `NatLabRockies`. Pin by package version, not by Git address.
12. **Agrent itself calls the free Open-Meteo host**, on the server and on the phone (`agri-saas: src/lib/weather/open-meteo-client.ts`, `agrent-ios: Agrent/Weather/Rainfall.swift`). Do not carry that into this product. Whether Agrent should move to a paid plan is a separate question for the owner.

### C.10 Data and interface terms

"Show" means to paying users inside the app. "Pass on" means export, our own API, or a report given to someone else. **Everything not marked yes stays off in the software** (`mayDisplay`, `mayRedistribute`, `DataLicence` in 2.3).

#### Prices and grid data

| Source | What we need | Terms | Show | Pass on | Verdict and sub-phase |
|---|---|---|---|---|---|
| **IBEX (БНЕБ) market data, contract with distribution right** ([service](https://ibex.bg/data-provision-bg/), [tariff](https://ibex.bg/download/ibex-ead-tariff-in-force-from-1-1-2027/)) | Day-ahead prices and volumes, intraday results | EUR 3,070 a year ex VAT from 1 January 2027, no set-up fee for API; paid by month in a part-year; not refunded. Contract text read: Art. 15 no editing or altering; Art. 16 making available to the public allowed; Art. 17 recipients use it only for their own needs and may not pass it on, edit or disclose it; Art. 30 tariff changes at 7 days' notice; Art. 33 ten years; Art. 35 one month's notice | Yes, once signed and paid | Raw prices no, unless the exchange answers yes in writing. Derived figures: open question | **Use.** 0.3, 2.3 |
| IBEX, contract without distribution right | Same data | EUR 1,230 a year ex VAT. Internal use only | **No** | No | Not enough for the app |
| ibex.bg web pages and reports | Same data on screen | "само за лични, нетърговски цели"; other extraction only with the exchange's express consent ([terms](https://ibex.bg/legal-terms-3/)) | No | No | **Avoid.** Never scrape. Published monthly averages only after the exchange's written consent (0.3, question 13); until then use the averages printed in КЕВР's acts |
| ENTSO-E transparency platform | Fallback for prices; imbalance, load, wind and solar forecast | Day-ahead prices reported as not on its free re-use list; the place of imbalance prices is unclear (both unverified: the list could not be opened) | No | No | **Avoid** until its list of data for free re-use is read. Not a fallback for prices |
| Energy-Charts, Ember, aggregators | Same prices second-hand | Energy-Charts licenses by country and Bulgaria was not seen among the open ones (unverified). Ember is reported as CC BY 4.0 (unverified). A label on a copy does not prove the right to it | No | No | **Avoid** |
| ЕСО website: imbalance prices, generation by type, register of coordinators | Imbalance estimates, trader list | **No terms for reuse found.** The published imbalance prices are estimates, not settlement prices | Only after ЕСО agrees in writing | No | Ask in 0.4; use in 2.1, 3.1 and 9.3. Until a yes, 2.1 holds only the traders met in 0.2, and imbalance prices come from the producer's own statement. No sub-phase needs generation by type yet |
| ЕСО metering system | The producer's own meter data | Signed access form, no fee, no separate contract. Its interface carries user name, password and one-time code in the address | Yes, to that producer | By the producer | Files uploaded by the owner first. 2.5, 2.6 |
| Distribution operators | Same | Right to free 15-minute access: Annex A. No interface found for any of the three | Yes, to that producer | By the producer | Files. 2.5, 2.6 |
| КЕВР decisions, State Gazette, laws | Premiums, access prices, caps | Official acts; store act, date, address and our own summary | Yes | Yes | `RegulatoryValue` (2.1, 3.3) and `DutyRule` (4.1). The status of official texts under copyright law is for 0.5 to confirm |

**Exchange API facts.** The contract (Art. 8) points to a [public technical specification](https://ibex.bg/cascade-api/docs/), read on 31 December 2026. Sub-phase 2.3 can therefore design its adapter now.

- A token comes from `POST https://cascade.ibex.bg/auth/v1/token` with user name and password, and lasts one hour. Prices come from `GET https://cascade.ibex.bg/api/v1/DAResults`.
- Limits: 170 requests in 15 minutes; at most 31 days per call.
- FTP delivers once a day at 08:00, which is no use for showing tomorrow's prices this afternoon. Choose the API.
- **Currency.** In the `DAResults` example `price` is in leva and `priceEur` in euro (189.13 and 96.70 for the same hour). In the `DAIndex` example `priceEur` holds 189.13 for that hour. One example is wrong. Compare the first real answer with a monthly average printed in a КЕВР act (H2), not with one from the exchange's website, unless the exchange has agreed in writing (0.3).
- **Time.** Stamps carry no time zone. Question 7 of 0.3 asks which clock they use and how clock-change days look. Prove the answer with real data.
- **Resolution.** Examples of prices are hourly and older than 1 October 2025. Which endpoint gives quarter-hours is question 6 of 0.3.

#### Weather and site data

| Source | Terms | Show | Verdict and sub-phase |
|---|---|---|---|
| **Open-Meteo, paid plan** ([terms](https://open-meteo.com/en/terms), [plans](https://open-meteo.com/en/pricing), [licence](https://open-meteo.com/en/licence)), read | Commercial use needs a subscription. Standard: 1 million calls a month, forecasts only. **Professional**: 5 million, and the only one of the two with historical weather, satellite radiation, ensembles and earlier model runs. Cancellation takes effect at the end of the billing period. Data are CC BY 4.0: a link beside every place where the data are shown, and a note if we changed them | Yes, with the link | **Default proposal for O9.** Standard suits 9.1 if we store each forecast as received; 5.7 needs Professional for past irradiance. Server only |
| Open-Meteo, free host | Non-commercial. Apps with subscriptions are named as commercial | No | **Avoid.** Trials without users only |
| Open-Meteo server run by us | **AGPL-3.0** | | Avoid; buying is simpler |
| ECMWF open data ([client](https://github.com/ecmwf/ecmwf-opendata), Apache-2.0), DWD ICON, MET Norway | Reported as CC BY 4.0, commercial use allowed (unverified) | After reading | Second source for O9 |
| PVGIS | Reported as free to use, 30 calls a second (unverified) | After reading | 10.2, 2.7. Keep the yearly yield off until its terms are read |
| CAMS radiation service | Reported as open, licence not confirmed (unverified) | After reading | Past irradiance if O9 has none |
| EUMETSAT direct, Solcast, forecast.solar | Low-latency EUMETSAT licences and Solcast's free tier reported as non-commercial; forecast.solar's terms not found (all unverified) | No | Avoid |
| КАИС open data (cadastre) | Our Agrent code treats it as an openly licensed portal; it slows and then refuses bursts of requests. Ownership files hold personal data | Outlines, with attribution | 10.2, through the paced client in `agri-saas: src/lib/cadastre/opendata-client.ts`. Never the ownership files |

Two details of Open-Meteo to design for. A request with more than 10 variables or more than two weeks of data counts as more than one call. And its sources differ: the UK Met Office data are CC BY-**SA**. Name the weather models in each request instead of taking the automatic choice, and leave that one out until 0.5 has said what share-alike means for our figures.

#### Vendor interfaces

Vendor sites could not be opened during the research. Rows rest on client projects and search summaries, so treat every limit and price as **unverified** and fill a dated fact sheet from the official source before building (0.4, 5.2 to 5.4). No vendor's terms on commercial use, storage or passing data to third parties were read.

| Vendor | Access | Limits and cost reported | Watch for |
|---|---|---|---|
| Huawei | Northbound account made by the company administrator, often the installer; a separate OAuth route exists on application | One session per account; error 407 when too frequent; limits grow with the number of plants | European accounts are reported to be moving from FusionSolar to EnergyOrb, with a new interface address |
| Sungrow | Developer account, our app approved by Sungrow, then the owner's consent | Data refreshed every 5 minutes; free quota figures conflict | The OAuth flow differs from the standard. The same interface can change settings: ask for read access only |
| SolarEdge V2 | Consent per site by the owner; keys for fleets only for installers | 1 credit per call; 2,000 a month and 10 a minute free; no price found for paid plans | Access token 2 hours; refresh token changes at each use and dies after 14 idle days; one site per call |
| SMA | Contract, then OAuth with the owner's consent | About EUR 1 a month per system plus about EUR 0.09 per kW; the units are unclear | Plant numbers change when a plant moves to the new portal |
| Fronius Solar.web | Contract and key, business partners | From EUR 52 a month for 20 sites (reseller) | Paid by data point |
| GoodWe | Non-disclosure agreement first | 3,600 calls an hour per account | |
| Growatt | Token | One call in 5 minutes per device on some calls; history 7 days a request | Lock-outs reported |
| Solis | Support ticket, then a key | About 3 calls in 5 seconds | Described as unstable |
| Deye, SOLARMAN | App number and secret | SOLARMAN: 50 calls a minute; free up to 200,000 calls a year; more than 3 plants pay | |
| Sigenergy, KOSTAL, Kehua | Invitation code; activations paused for a time; no public cloud interface found | One call in 5 minutes (Sigenergy) | On demand only |
| meteocontrol VCOM, Solar-Log | Key and account; each has separate licences for control | Limits in the answer's headers (VCOM) | One adapter covers many makes on managed parks |
| Vestas, Enercon, Siemens Gamesa, GE, Nordex | No public interface found | | Files first; a request under the Data Act (Annex A, 8.5) |
| Greenbyte (Power Factors) | Customer's own account, rights per signal | Not found | 8.5, only with an owner's account |

The European Commission is reported to restrict **EU funding** for projects with inverters from suppliers it calls high-risk, from China, Russia, Iran and North Korea. It is reported as a funding rule, not a ban on installed plants (unverified). Huawei and Sungrow adapters stay in the plan; the plant record keeps `euFunded` and the makes.

### C.11 Licence rules for continuous integration

1. **Allow-list, not only a deny-list.** Port `islestone: scripts/licence-gate.mjs` and `islestone: tests/unit/licence-gate.test.ts`. Port only the format of `islestone: scripts/licence-exemptions.json`, starting empty: its entries belong to another package tree, and the gate fails on an entry whose package is not installed. The gate passes MIT, Apache-2.0, BSD-2-Clause, BSD-3-Clause, ISC, MPL-2.0 (unmodified), PostgreSQL, 0BSD, Unlicense, BlueOak-1.0.0, MIT-0 and FSL-1.1-Apache-2.0. FSL is there for the Sentry server library. Drop it from the list if the new server does not use that library.
2. **Python gets the same gate** over the resolved lockfile of every image, reading licence files inside the packages and not only the metadata. In the tree resolved on 31 December 2026 these need a written exemption or a decision: `arch` (NCSA), `matplotlib` (Python Software Foundation licence), `pillow` (MIT-CMU), `numpy` (also Zlib and CC0-1.0), `lightgbm` (metadata silent, file MIT), `shapely` with OpenOA (contains LGPL-2.1), `nvidia-nccl-cu13` (**refused**, trap 6). `certifi` and `tqdm` carry MPL-2.0 and pass.
3. **iOS.** A test reads `Package.resolved` and `project.yml` and fails on any package not in the register.
4. **Containers.** Each image is pinned by digest and has a row in the register. GPL and AGPL are allowed only for the named sidecars PostGIS and ClamAV. Adding a name is an owner decision recorded in an ADR.
5. **Deny-list.** The names in C.12 are refused in package files, lockfiles, imports, Dockerfiles and compose files, whatever licence they declare. An exemption cannot lift one. One name can leave the list by plan: tldraw at exactly 3.15.6, in the pull request that starts 6.9 C, with O22 answered and an Accepted ADR.
6. **Headers.** Keep the scan of `agri-saas: tests/guardrails/license-hygiene.test.ts` for GPL, AGPL and LGPL headers in our source, and extend it to Python and Swift. As it stands it reads only JavaScript and TypeScript under `src` and `scripts` and knows only farm packages.
7. **Three more registers, checked by a test:** data sources (C.10), pretrained model weights, and fonts, icons, map styles and word lists (C.8). A price or weather series without a row cannot be stored; a model file without a row cannot be loaded.
8. **Security beside licences.** Port `islestone: scripts/audit-gate.mjs`: a known moderate or worse advisory in a production package fails the build unless listed with a reason and a review date. Run an equivalent audit on the Python lockfile.
9. **Exact versions**, lockfiles committed, updates one at a time for anything in C.3 to C.7 and for the web desk of C.8.
10. **A list of parts for every release** (software bill of materials) for server images, service images and, from 11.3, the gateway. 11.6 needs it for the Cyber Resilience Act.
11. **Check again at every hardening gate** the licence of each row that changed version, and once a year all rows.

**Known exemptions.** The lockfiles of agri-saas and islestone show what the gate will stop on at the first install in 1.1. Versions differ by install, so read the licence files again at the version in the new lockfile.

| Package | Declared licence | Comes through |
|---|---|---|
| `@img/sharp-libvips-*`, 10 packages (1.3.4 in islestone, 1.3.5 in agri-saas) | LGPL-3.0-or-later | `next`, then `sharp` |
| `@img/sharp-wasm32`, `@img/sharp-win32-arm64`, `-ia32`, `-x64` | Apache-2.0 AND LGPL-3.0-or-later; the first also AND MIT | the same |
| `caniuse-lite` | CC-BY-4.0 | `next` |
| `elkjs` 0.11.1 | EPL-2.0 | `prisma`, then `@prisma/studio-core` |
| `@visx/vendor` | "MIT and ISC", not a valid licence expression | the same, and visx |

Each needs its own entry, because the lockfile lists every platform. An entry holds the package name, licence, exact version, reason with the evidence read, and an ADR. The gate accepts only an ADR whose status is Accepted and that names the package, so 1.1 adds one ADR, "Third-party licence exceptions", and the owner accepts it. `caniuse-lite` may stay without a version, because its data is republished about weekly. Model: the entries of `islestone: scripts/licence-exemptions.json`, `islestone: docs/adr/0007-third-party-licence-exceptions.md` (E1, E3, E6, E7) and the libvips notice in `islestone: NOTICE`. A package outside this table is a new question for the owner.

Not in the table on purpose: `png-js` 2.0.0, which declares no licence. Do not exempt it; take PDFKit 0.21.0 (C.2).

**Only if 6.9 C is chosen.** These would then need entries too. Until then none of them may be in the lockfile.

| Package | Declared licence | Comes through |
|---|---|---|
| `tldraw`, `@tldraw/editor`, `@tldraw/assets` 3.15.6 | "SEE LICENSE IN LICENSE.md"; tldraw's own licence | 6.9 C |
| `@tldraw/utils`, `@tldraw/validate` 3.15.6 | The same words, but the text is MIT | `tldraw` |
| `fractional-indexing-jittered` 1.1.0 | CC0-1.0 | `tldraw` |
| `argparse` 3.0.4 | PSF-2.0 | `tldraw`, through its text editor |

The gates themselves. Use this prompt with 1.1, and again with 5.7 for the Python part.

- **Prompt:** "Build the licence and advisory gates in `energent-web`. Read Annex C, `islestone: scripts/licence-gate.mjs` with its exemptions file and test, `islestone: scripts/audit-gate.mjs`, and `agri-saas: tests/guardrails/license-hygiene.test.ts`. Port the two gate scripts and the licence gate's test, each with a provenance record. Port the format of the exemptions file but none of its entries: start empty and add an entry only for a package that is really installed, with licence, version, the evidence you read and the ADR that accepts it. The first install will stop on the packages in the table 'Known exemptions' of C.11, first of all sharp's libvips binaries (LGPL-3.0-or-later), which Next.js brings. For those, read the licence files at the installed version, write one entry for each package, using islestone's entries as the model, write the ADR 'Third-party licence exceptions' as Proposed, and ask the owner to accept it; the gate stays red until then. Add the libvips and `elkjs` notices to `NOTICE` and make sure every image that contains the libraries carries them unmodified. Put the deny-list of C.12 into data that the npm, Python and container checks share. Write the Python check over the lockfile: resolve every package at its exact version, read the declared licence and the licence files inside the downloaded package, and report bundled libraries whose licence differs from the package's own. Create `docs/licences/software.json`, `data.json`, `models.json` and `assets.json`, seeded from this annex, each row with name, version or date, licence or terms, address, where used, verdict, who checked it and when. Tests: a GPL package added to a fixture lockfile fails; `entsoe-apy` fails and `entsoe-py` does not fail for its name; a package without a declared licence fails; a denied name in a Dockerfile fails; an exemption for a package that is no longer installed fails; an image without a digest fails; a price series without a data row is refused; `@svar-ui/react-gantt` below 2.4.3, `wx-react-gantt` and any `tldraw` or `@tldraw` package fail; a font or word list without a row in `assets.json` fails. Use PDFKit 0.21.0, not the version in agri-saas, because the older one brings a package without a licence. Do not widen the allow-list, shorten the deny-list or add any exemption outside that table to make a build pass: stop and ask. Report every exemption you needed, every package whose files disagree with its metadata, and every advisory you found."

### C.12 Deny list

| Name | Reason |
|---|---|
| `entsoe-apy`, `c104`, `lib60870`, `libiec61850`, `energy-py-linear`, `glpk.js`, `wtphm`, `pysolar`, GoSungrow, SunGather, QElectroTech | GPL |
| `huawei-solar`, OpenEMS UI, Grafana, emoncms, Atlas CMMS, openMAINT, OpenDroneMap, Open-Meteo server | AGPL |
| ThingsBoard server, Predbat | Use limited by size or to personal use |
| TabPFN weights 2.5 to 3.5, TimesFM 3.0 weights | Non-commercial |
| `entsoe-api-client` up to 1.0.3, `xlsx` from npm | Known vulnerabilities |
| `quartz-solar-forecast` | Turns off certificate checks when imported |
| `nvidia-nccl-cu13` | No declared licence; not needed |
| `nrel-spa`, solaranzeige | Rights doubtful or absent |
| `fusion-solar-py`, `nordpool` | Imitates a portal; wraps website prices we have no right to |
| tldraw and `@tldraw/*`, except exactly 3.15.6 in 6.9 C after O22 | Own licence with a watermark; from 4.0 a paid key |
| `wx-react-gantt`, `@svar-ui/react-gantt` below 2.4.3, LibreOffice's bg_BG word list | GPL |
| SVAR's PRO and trial packages | Paid terms, not read |
| `png-js` 2.0.0 | No declared licence; replaced by 3.0.0 |
| Nucleo icons, files derived from Dub | Decided in the architecture records |
| Hosts `api.open-meteo.com`, `archive-api.open-meteo.com` in production; `ibex.bg` web pages as a price source | Terms of use. Put the price hosts in the ported `agri-saas: src/lib/market/restricted-sources.ts`; the exchange's API host `cascade.ibex.bg` is allowed under the contract |

### C.13 What was not verified

- **Activity.** Star counts, archived flags and last commits were not available for any project. "Last release" comes from the package registries.
- **ENTSO-E's list of data for free re-use**, Energy-Charts' licence for Bulgaria, and Ember's right to its Bulgarian prices.
- **IBEX:** whether figures computed from prices, push texts, widgets, exports and history after termination are allowed; whether the public API specification is the one that market-data customers get; quarter-hour output; depth of history.
- **ЕСО:** no reuse terms were found for its published data. Absence of terms is not permission.
- **Weather and site data:** the terms of ECMWF, DWD, MET Norway, PVGIS, CAMS, EUMETSAT and Solcast come from search summaries. Open-Meteo's monthly prices in EUR were not in the page text we read.
- **Vendors:** no vendor's own terms, prices or limits were read. The inverter makes in use in Bulgaria are unknown; the order Huawei, Sungrow is an assumption that 0.2 and O11 must test.
- **Turbine curves:** who owns the numbers bundled with windpowerlib and turbine-models.
- **Chronos weights**, the licence of `highspy-extras`, and the conditions of openMAINT.
- **The Python tree** was resolved on one day, for Linux and Python 3.13, and not run. The files inside 11 of the 104 packages were opened; the rest were judged by metadata.
- **Support periods** of Redis 7.2 and Valkey, and BullMQ's behaviour on Valkey under our load.
- **The new server's own package tree** does not exist yet. The known exemptions in C.11 come from the lockfiles of islestone and agri-saas on 31 December 2026; islestone read the libvips README at 1.3.4, not 1.3.5.
- **pg_partman, PostGIS and the dictionary files on managed hosts**, which depends on O6.
- **The web desk:** SVAR's PRO terms and the licence of its icon font; tldraw's price for a Business License, and its answer on the request to its own host.
- **Bulgarian:** how well the dictionary finds words from real tasks and documents, and whether Apple's text recognition reads Bulgarian.
