import 'dotenv/config';
import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';

const db = drizzle(process.env.DATABASE_URL!);

migrate(db, { migrationsFolder: './src/db/migrations' })
  .then(async () => {
    console.log('Migrations complete');
    await db.$client.end();
  })
  .catch(async (err) => {
    console.error('Migration failed:', err);
    await db.$client.end();
    process.exit(1);
  });
