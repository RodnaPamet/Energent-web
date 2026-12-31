import { randomUUID } from 'node:crypto';

import { Queue, QueueEvents, Worker } from 'bullmq';
import { Redis } from 'ioredis';

const url = process.env.VALKEY_URL;

/**
 * A real job on the server that production will use. BullMQ is written for
 * Redis, so this is the proof that Valkey carries it (Annex C.2).
 */
describe('BullMQ on Valkey', () => {
    if (!url) throw new Error('Set VALKEY_URL, for example redis://127.0.0.1:6379 after `docker compose up -d`.');
    const address = new URL(url);
    const connection = { host: address.hostname, port: Number(address.port || 6379), maxRetriesPerRequest: null };
    const name = `check-${randomUUID()}`;
    const queue = new Queue(name, { connection });
    const events = new QueueEvents(name, { connection });
    const tries: number[] = [];
    const worker = new Worker(
        name,
        (job) => {
            tries.push(job.attemptsMade);
            if (job.name === 'fails-once' && job.attemptsMade === 0) throw new Error('first try');
            return Promise.resolve({ kwh: job.data.kwh as string });
        },
        { connection },
    );

    afterAll(async () => {
        await worker.close();
        await events.close();
        await queue.obliterate({ force: true });
        await queue.close();
    });

    it('is Valkey, not Redis', async () => {
        const client = new Redis(connection);
        const about = await client.info('server').finally(() => client.disconnect());
        expect(about).toMatch(/^server_name:valkey/m);
    });

    it('runs a job, tries again after a failure, waits, and keeps one job per id', async () => {
        await events.waitUntilReady();
        const first = await queue.add('fails-once', { kwh: '12.500000' }, { attempts: 2, backoff: { type: 'fixed', delay: 50 } });
        await expect(first.waitUntilFinished(events, 10_000)).resolves.toEqual({ kwh: '12.500000' });
        expect(tries).toEqual([0, 1]);

        const later = await queue.add('later', { kwh: '1' }, { delay: 200, jobId: 'one' });
        await queue.add('later', { kwh: '2' }, { delay: 200, jobId: 'one' });
        await expect(later.waitUntilFinished(events, 10_000)).resolves.toEqual({ kwh: '1' });
        expect(tries).toHaveLength(3);
    });

    it('repeats a job by a schedule', async () => {
        const done = new Promise<void>((resolve) => worker.on('completed', (job) => job.name === 'every' && resolve()));
        await queue.upsertJobScheduler('every', { every: 100 }, { name: 'every', data: { kwh: '0' } });
        await done;
        expect(await queue.removeJobScheduler('every')).toBe(true);
    });
});
