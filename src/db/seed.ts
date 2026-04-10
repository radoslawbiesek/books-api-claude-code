import 'dotenv/config';
import { faker } from '@faker-js/faker';
import { drizzle } from 'drizzle-orm/node-postgres';
import { books } from './schema';

const TOTAL = 10_000_000;
const BATCH_SIZE = 10_000;

const db = drizzle(process.env.DATABASE_URL!);

async function seed() {
  console.log(
    `Seeding ${TOTAL.toLocaleString()} books in batches of ${BATCH_SIZE.toLocaleString()}...`,
  );

  const start = Date.now();

  for (let i = 0; i < TOTAL; i += BATCH_SIZE) {
    const count = Math.min(BATCH_SIZE, TOTAL - i);

    const batch = Array.from({ length: count }, (_, j) => ({
      title: faker.book.title(),
      author: faker.book.author(),
      isbn: (9_780_000_000_000 + i + j).toString(),
      pages: faker.number.int({ min: 50, max: 1200 }),
      rating: faker.number.int({ min: 1, max: 5 }),
    }));

    await db.insert(books).values(batch);

    const done = i + count;
    if (done % 100_000 === 0 || done === TOTAL) {
      const elapsed = ((Date.now() - start) / 1000).toFixed(1);
      const pct = ((done / TOTAL) * 100).toFixed(1);
      console.log(
        `  ${done.toLocaleString()} / ${TOTAL.toLocaleString()} (${pct}%) — ${elapsed}s`,
      );
    }
  }

  console.log(`Done in ${((Date.now() - start) / 1000).toFixed(1)}s`);
  await db.$client.end();
}

seed().catch(async (err) => {
  console.error('Seed failed:', err);
  await db.$client.end();
  process.exit(1);
});
