# G-Medical

School medical-team management application.

## Structure

- `client/` — Next.js web interface
- `server/` — NestJS API and Prisma data layer

The current visual system is intentional:

- Admin area: pink
- Medical staff area: indigo/purple

## Local setup

1. Copy `client/.env.example` to `client/.env.local`.
2. Copy `server/.env.example` to `server/.env`.
3. Replace `JWT_SECRET` and the PostgreSQL credentials.
4. Start PostgreSQL, the API, and the frontend:

   ```bash
   docker compose up --build -d
   docker compose ps
   ```

5. Install the frontend dependencies in `client/`.
6. In `client/`, run:

   ```bash
   npm run dev
   ```

The Compose stack exposes:

- PostgreSQL on `localhost:55432`
- NestJS API on `http://localhost:5055/api`
- Next.js frontend on `http://localhost:3000`

The frontend expects the API under `/api`; the default local address is
`http://localhost:5055/api`.

PostgreSQL data is retained in the named Docker volume
`gmedical_postgres_data`.

## Security

Admin routes require a signed ADMIN token. Member routes, tasks, chat, and
replacement requests also validate the signed session on the server.

Do not commit `.env` files or database dumps.
