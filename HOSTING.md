# VPS/Docker hosting

This setup is intended for a Spaceship VPS or another Docker-capable Linux server.

## Requirements

- Docker Engine with Docker Compose
- A domain and DNS A/AAAA records pointing to the server
- A reverse proxy (for example, Caddy or Nginx) with TLS

## Start

Set a strong database password and optional public port:

```sh
export POSTGRES_PASSWORD='replace-with-a-long-random-password'
export APP_PORT=3000
docker compose up -d --build
```

The Compose PostgreSQL service initializes the schema from `drizzle-init.sql`. The app is then available on port `3000` (or `APP_PORT`). Keep PostgreSQL private; only expose the app/reverse proxy publicly.

## Seed optional demo data

From the project directory on the server:

```sh
npm ci
npm run db:seed
```

The seed command expects `DATABASE_URL` in the shell or `.env`. For Compose, use the container's network URL:

```sh
DATABASE_URL='postgresql://app:<password>@localhost:5432/app_db' npm run db:seed
```

If PostgreSQL is running in Compose and seed runs on the host, forward or expose port 5432, or run the seed inside a container connected to the Compose network.

## Reverse proxy

Point HTTPS traffic to `127.0.0.1:3000`. Configure your chosen reverse proxy to preserve incoming host headers and increase request limits only as needed.

## Environment variables

- `DATABASE_URL` is required at runtime.
- `POSTGRES_PASSWORD` is used by Docker Compose for PostgreSQL.
- Never commit `.env` or real credentials.

## Updates

```sh
docker compose up -d --build
docker compose logs -f app
```
