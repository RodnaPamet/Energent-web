# 0002 Tenancy and roles

Status: Proposed (2026-12-31)

## Context

Many producers own several companies and share an accountant and a maintenance firm (1.2; unverified). The rule on who sees what must exist before the first table.

- In Agrent the running app still logs in to the database as its superuser. The change is written but not applied. Verified: `agri-saas: docs/runbooks/db-runtime-role.md`.
- The row-level security of `agri-saas` and `islestone` has a policy named `superuser_bypass`, which admits every session whose role is not `app_user`. Verified: `agri-saas: docs/rls-tenant-isolation.md`; `islestone: prisma/migrations/20261223120100_workload/migration.sql`.
- Agrent gives an unknown role the reader's rights. Verified: `agri-saas: src/lib/permissions.ts`.
- Agrent's `Organization` writes its administrators into every farm of a group. Verified: `agri-saas: src/app-layer/usecases/org-provisioning.ts`.
- `inflect-compliance` has an outsider with a dated grant that can be withdrawn. Verified: `inflect-compliance: src/app-layer/usecases/external-auditors.ts`.
- The plant, location, production and contract of a natural person are personal data. Unverified: row P-03 of [Annex A](../annexes/annex-a-law.md), marked R; the lawyer confirms it in 0.5.

## Options considered

1. **The plant as tenant.** Sharing one plant is simple. Invoices and VAT belong to the company and would be repeated.
2. **The company as tenant, with an owning group above it.** One invitation covers the group. Its administrators then get rights that no company gave them.
3. **The company as tenant, a portfolio that grants nothing, dated access for outsiders.** More invitations. Each right has a giver and an end.

For isolation: filters in code fail with the first one forgotten. Row-level security, under a role that cannot pass it, still holds.

## Decision

Option 3, with both layers of isolation.

1. **The tenant is `Company`**: one legal entity or person, of kind `PRODUCER` or `PARTNER`. Its key is `companyId`, its API path `/api/c/{companySlug}/…`. Nothing in the company model may require a plant (O16).
2. **Every company-owned table** has `companyId`, forced row-level security on the setting `app.company_id`, an index that starts with `companyId`, and a two-company test through the API, the repository and raw SQL as the runtime role. A partition is protected through its parent: the runtime role has no right on it ([ADR 0004](0004-interval-store.md), point 13). Queries filter by company as well. A record of another company is a 404.
3. **Two database roles from the first migration.** An owner role migrates. The app and its jobs use a runtime role that is not a superuser, owns no table and cannot bypass row-level security. With no company set it reads no company-owned row. The `superuser_bypass` policy is therefore not ported.
4. **`Portfolio` groups companies and grants nothing.** Only an owner of a company may add it. A reader sees, and totals cover, only companies they may open.
5. **Five roles: OWNER, ADMIN, ACCOUNTANT, TECHNICIAN, VIEWER.** The role table of 1.2 says what each may do. Rights are named keys in one complete table; an unknown role gets nothing.
   - Only an OWNER names owners, closes the company or pays for the plan. A company always keeps one active owner.
   - Nobody grants more than they hold.
   - Only OWNER and ADMIN change a trade contract.
   - A TECHNICIAN sees no price, amount or contract. Those fields are absent from the answer, not empty.
   - Trade money and project money are separate keys. A VIEWER sees the first and not the second (O20).
6. **`PartnerAccess` is for an outside accountant or service firm.** The firm is a `Company` of kind `PARTNER` and names which of its people may use the access. It gets ACCOUNTANT, TECHNICIAN or VIEWER, never more, with an end date. It is worked out at each request and never copied into `Membership`. The firm sees no project until it is added to one (6.1). A service firm can be limited to named plants (7.2).
7. **`ProjectGuest` (6.7) is for one person in one project**, with a level READ, COMMENT or CONTRIBUTE and an end date. It gives no role, no key and no `Membership`. The guest sees only what was shared, never money, under `/api/g/{projectId}/…`.
8. **One function decides access:** `resolveCompanyAccess`. Routes, pages, jobs, push and live updates call it. Its sources are `MEMBERSHIP` and `PARTNER`, and from 6.7 `PROJECT`. Each caller must name every source, so a new one does not compile until it is decided everywhere.
9. **Staff hold no company role.** A `StaffMember` works under `/api/staff/…` and sees no figure or document without a `SupportGrant` from an owner, which lasts at most 72 hours and is read-only (1.8).

## Consequences

Good:
- A forgotten filter returns no rows instead of another company's.
- An accountant with 60 clients is an employee of none of them.
- Ended access stops at the next request.

Bad:
- Work over many companies, such as jobs and staff lists, cannot be one plain query.
- An owner of five companies invites the same technician five times.

What later sub-phases must do:
- 1.1: build the two roles and one example table that passes the two-company test.
- 2.2 and 5.1: test isolation on each partition by name.
- 7.3: confine TECHNICIAN on the server to one list of routes. A new route is closed until somebody adds it.

## What would change this decision

- The interviews show that one plant is regularly shared by two companies.
- O21 makes installers with many clients our customers.
- Measurement shows that policies on partitioned tables make the queries of 2.2 or 5.1 too slow.

## Open questions

1. **How is access looked up before a company is set, and how do jobs and staff pages go through all companies?** H1 asks that the runtime role reads nothing while no company is set. Recommendation: `app.user_id` admits a person's own access rows and nothing else. One narrow reader returns company ids only, and a job then works in one company at a time. Decide in 1.1 and word the H1 check to match.
2. **Is a `SupportGrant` a source of `resolveCompanyAccess`?** 1.2 names three sources and not this one. Recommendation: yes, added in 1.8, read-only.
3. **What limits partner access beyond the role?** 4.3 speaks of granted document kinds; the model of 1.2 has none. Recommendation: add the list of kinds in 4.3 and let 4.6 show it.
4. **What if a person reaches a company in two ways?** Recommendation: membership first, then partner access, never the sum of both.
5. **«Дружество» also stands for a natural person or a sole trader.** The word list says so now. Is the word still right on the screen? Recommendation: keep it, and store no ЕГН.
6. **Screen words for the five roles, the portfolio and partner access are missing.** Recommendation: add them to the [word list](../vocabulary.md) before the phone half of 1.2.
