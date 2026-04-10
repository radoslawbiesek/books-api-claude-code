import { drizzle } from 'drizzle-orm/node-postgres';
import { migrate } from 'drizzle-orm/node-postgres/migrator';

export default async function globalSetup() {
  const db = drizzle(process.env.DATABASE_URL!);

  await migrate(db, { migrationsFolder: './src/db/migrations' });

  await db.$client.end();
}
