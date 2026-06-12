# Thiase

Private, invitation-only member experience. Rails 8.1 + Inertia Rails + React + TypeScript + Tailwind.

## The demo loop

1. Admin signs in and extends an invitation by Instagram handle.
2. The invited person claims their profile (`/claim`): enters their handle, sets a password, completes their details and experience preferences.
3. Members sign in with handle + password, see their rank (circle), weekly invitation quota, and can put someone forward.
4. Member-submitted invitations wait in the admin approval queue (`/admin/invitations`).
5. Once approved, the new invitee can claim their own profile.

## Demo credentials (seeded, not secrets)

| Role   | Handle         | Password             |
| ------ | -------------- | -------------------- |
| Admin  | `thiase.admin` | `thiase-demo-admin`  |
| Member | `marin.olympe` | `thiase-demo-member` |

Claimable invited handles: `lou.menade`, `noe.thyade` — use them on `/claim`.

Override seed passwords in production with `SEED_ADMIN_PASSWORD` / `SEED_MEMBER_PASSWORD`.

## Development

```sh
bundle install
npm install
bin/rails db:prepare db:seed
bin/dev          # Rails + Vite
```

Development and test use SQLite (`storage/`).

## Tests & checks

```sh
bin/rails test   # Rails tests
npm run check    # TypeScript
bin/rails assets:precompile  # Vite production build
```

## Deploying to Railway

Production uses PostgreSQL via `DATABASE_URL`.

1. Create a Railway project from this repo and add a **PostgreSQL** service.
2. On the app service, set environment variables:
   - `DATABASE_URL` — reference the Postgres service (`${{Postgres.DATABASE_URL}}`).
   - `SECRET_KEY_BASE` — generate one with `bin/rails secret`.
   - Optional: `SEED_ADMIN_PASSWORD`, `SEED_MEMBER_PASSWORD`, `WEB_CONCURRENCY`.
3. Deploy. The start command (see `railway.json` / `Procfile`) runs
   `rails db:prepare && rails db:seed` (idempotent) then boots Puma on `$PORT` (binds `0.0.0.0`).
4. Generate a public domain for the service and open it on your phone.

The Nixpacks Ruby builder detects the Rails app, installs Ruby + Node, runs `bundle install`,
`npm ci`, and `rails assets:precompile` (which runs the Vite build) automatically.
