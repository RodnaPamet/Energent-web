# Energent: server and web

Energent is a Bulgarian app for owners of solar and wind plants. It compares what the broker paid with what the same energy was worth on the free market, keeps the owner's legal deadlines and papers, watches the plant, and runs projects such as a battery or a new connection.

This repository holds the server, the web pages and every shared document. The phone app is in [energent-ios](https://github.com/RodnaPamet/energent-ios). So far there is a skeleton with two pages; the database, accounts and the first features follow.

- [Roadmap](docs/roadmap/README.md): phases, sub-phases, gates and their prompts
- [Decisions of the owner](docs/decisions.md)
- [Architecture records](docs/adr/README.md)
- [What an answered question changes in the roadmap](docs/after-acceptance.md)
- [Words](docs/vocabulary.md)
- [Groundwork](groundwork/README.md)

## Working on it

Node 22. `npm ci`, then `npm run dev`. `npm run verify` runs every check that needs no service. The other commands are in [CLAUDE.md](CLAUDE.md).

Code taken from our other repositories is listed in [PROVENANCE.md](PROVENANCE.md).
