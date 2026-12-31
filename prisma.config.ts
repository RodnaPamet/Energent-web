import path from 'node:path';

import { defineConfig } from 'prisma/config';

/** Migrations run as the owner of the database, over their own address. The app uses another role (ADR 0002, point 3). */
export default defineConfig({
    schema: path.join('prisma', 'schema'),
    migrations: { path: path.join('prisma', 'migrations') },
    datasource: { url: process.env.MIGRATION_DATABASE_URL ?? '' },
});
