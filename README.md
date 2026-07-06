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
4. Start PostgreSQL in Docker:

   ```bash
   docker compose up -d postgres
   docker compose ps
   ```

5. Prepare the database from the API project:

   ```bash
   cd server
   npm run db:setup
   ```

6. Run the API in one terminal:

   ```bash
   cd server
   npm run start:dev
   ```

7. Run the frontend in another terminal:

   ```bash
   cd client
   npm run dev
   ```

The local dev setup exposes:

- PostgreSQL on `localhost:55433`
- NestJS API on `http://localhost:5055/api`
- Next.js frontend on `http://localhost:3000`

When the API runs in your terminal, `DATABASE_URL` must use `localhost`.
Only services running inside Docker Compose should use the Compose service name
`postgres`.

The frontend expects the API under `/api`; the default local address is
`http://localhost:5055/api`.

PostgreSQL data is retained in the named Docker volume
`gmedical_postgres_data`.

## Docker deployment on Nutanix

For a local Nutanix VM, use the deployment env template:

```bash
cp .env.nutanix.example .env
```

Then edit `.env` and replace:

- `VM_STATIC_IP` with the VM LAN IP used by the medical team.
- `STUDENT_VM_IP` with the badge/student-info VM IP.
- all `CHANGE_ME...` passwords/secrets.

Important: `NEXT_PUBLIC_API_URL` is baked into the Next.js image at build time.
If you change it, rebuild the client:

```bash
docker compose up --build -d
```

For same-machine testing, `.env.docker.example` can be copied instead:

```bash
cp .env.docker.example .env
docker compose up --build -d
```

## Security

Admin routes require a signed ADMIN token. Member routes, tasks, chat, and
replacement requests also validate the signed session on the server.

Do not commit `.env` files or database dumps.
