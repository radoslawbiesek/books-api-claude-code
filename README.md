# Books API

REST API for storing and searching books, built with NestJS, Drizzle ORM and PostgreSQL.

## Setup

```bash
npm install
cp .env.example .env   # or create .env with DATABASE_URL
```

## Commands

### App

| Command              | Description            |
| -------------------- | ---------------------- |
| `npm run start:dev`  | Start in watch mode    |
| `npm run start:prod` | Start production build |
| `npm run build`      | Compile to dist/       |

### Database

| Command                          | Description                     |
| -------------------------------- | ------------------------------- |
| `npm run db:dev`                 | Start dev Postgres container    |
| `npm run db:generate-migrations` | Generate migrations from schema |
| `npm run db:migrate`             | Run pending migrations          |
| `npm run db:seed`                | Seed 10M books                  |
| `npm run db:studio`              | Open Drizzle Studio             |

### Tests

| Command            | Description                                            |
| ------------------ | ------------------------------------------------------ |
| `npm run test:e2e` | Run e2e tests (starts and stops test DB automatically) |

## API

Swagger docs available at `http://localhost:3000/docs` when the app is running.

| Method | Path     | Description                                  |
| ------ | -------- | -------------------------------------------- |
| `POST` | `/books` | Add a book                                   |
| `GET`  | `/books` | List books with search and cursor pagination |

### Query parameters for `GET /books`

| Parameter | Type   | Description                                           |
| --------- | ------ | ----------------------------------------------------- |
| `search`  | string | Case-insensitive search against title and author      |
| `cursor`  | number | ID cursor for pagination (from previous `nextCursor`) |
| `limit`   | number | Page size, 1–100, default 20                          |
