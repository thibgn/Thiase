# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## What this is

Thiase is a private, invitation-only member experience: an editorial, high-status app where people are invited into a circle, claim a profile, and earn the right to invite others. Rails 8.1 + Inertia Rails + React 19 + TypeScript + Tailwind v4, served as a single integrated app (no separate API). SQLite in development/test, PostgreSQL in production (Railway, via `DATABASE_URL`).

## Commands

```sh
bin/dev                       # Rails + Vite together (Procfile.dev) — the normal dev loop
bin/rails db:prepare db:seed  # set up / reset DB and load idempotent demo seeds
bin/rails test                # full Ruby test suite (parallelized)
bin/rails test test/models/profile_test.rb            # one file
bin/rails test test/models/profile_test.rb:42         # one test by line
npm run check                 # TypeScript typecheck (tsc, both tsconfigs) — no JS test runner
bin/rubocop                   # Ruby lint (rails-omakase style)
bin/brakeman                  # security scan
bin/ci                        # runs the full CI pipeline locally (see config/ci.rb)
bin/rails assets:precompile   # production Vite build
```

There is no JS test runner — `npm run check` (TypeScript) is the only frontend check.

## Demo credentials (seeded, not secrets)

Admin `thiase.admin` / `thiase-demo-admin`; member `marin.olympe` / `thiase-demo-member`; partner `aurige.group` (everyone logs in at the shared door `/`). Claimable invited handles for `/claim`: `lou.menade`, `noe.thyade`. Override in prod with `SEED_ADMIN_PASSWORD` / `SEED_MEMBER_PASSWORD` / `SEED_PARTNER_PASSWORD`.

## Architecture

**Inertia, not a REST API.** Controllers render React pages via `render inertia: "path/to/page", props: {...}`. The string maps to a file under `app/frontend/pages/`. Props are the page's data contract — there's no client-side fetching. Form errors are returned with `redirect_to ..., inertia: { errors: model.errors.to_hash(true) }` and surface in the React form.

**`InertiaController` is the shared base** (subclass it, not `ApplicationController`, for any page-rendering controller). It defines:
- `inertia_share` for `flash` and `auth` (current user + profile) — available on every page as shared props.
- `serialize_profile` / `serialize_invitation` / `serialize_rank` / `serialize_venue` / `serialize_granted_experience` — the canonical JSON shapes sent to the frontend. **Keep these in sync with the TypeScript types in `app/frontend/types/index.ts`** whenever you change what's serialized.

**Authentication** (`app/controllers/concerns/authentication.rb`) is session-based via `has_secure_password`. `Current.user` / `Current.profile` (`app/models/current.rb`) hold the request-scoped identity. Use the `require_authentication` / `require_admin` / `require_member` / `require_partner` before-actions to gate controllers; they redirect rather than raise (`home_path_for(user)` picks the right area per role).

**Four audiences, four route namespaces:**
- public/auth — `sessions` (login at `/`), `claims` (`/claim`)
- `member/*` — a claimed member's own profile + outgoing invitations
- `admin/*` — profile management and the invitation approval queue
- `partner/*` — venue owners (role `partner`; sign in at the shared door `/` like everyone else) configure per-venue weekly "granted experiences": `Venue` ⟷ `GrantedExperience` (one per `time_slot` per venue; `offers`/`desired_profiles`/`people_per_day` JSON). Admins invite partners from `admin/partners` (an `Invitation` with `invitee_role: "partner"`; the invitee claims by handle + password at the shared login `/`), and can enter any partner's portal in godmode via `session[:acting_partner_id]` (`Partner::BaseController#portal_partner`).

### Domain model and the core loop

`User` (auth + role: `admin`/`profile`) ⟷ `Profile` (the person and their circle data) ⟷ `Rank` (tier; sets `weekly_invitation_quota`) and `Invitation`.

The invitation lifecycle is the heart of the app:
1. Admin (or a member, via `member/invitations`) creates an `Invitation` by Instagram handle.
2. Member-submitted invitations have `requires_admin_approval: true` and `source: "user"`, landing in the admin queue (`Invitation.pending_approval`). `Invitation#approve!` creates an `invited` `Profile` at the entry rank so the invitee can claim it.
3. The invitee claims at `/claim` (`ClaimsController`): looks up their handle, sets a password, fills profile details. This creates the `User`, activates the `Profile`, and marks open invitations `claimed` — all in one transaction.
4. Members can invite within their rank's weekly quota (`Profile#remaining_weekly_invitations`, computed against `Time.current.all_week`).

Status/role/source/experience values are constrained by frozen constant arrays on the models (`User::ROLES`, `Invitation::STATUSES`/`SOURCES`, `Profile::STATUSES`/`EXPERIENCE_OPTIONS`). Instagram handles are normalized everywhere (`normalizes :instagram_handle` strips `@`, downcases) — rely on that rather than re-normalizing ad hoc.

### Frontend conventions

- Pages live in `app/frontend/pages/`, mirroring the Inertia render strings.
- Shared layouts (`AuthLayout`/`MemberLayout`/etc.) in `components/layouts.tsx`; reusable UI primitives in `components/ui.tsx`.
- `lib/labels.ts` maps backend enum values to display strings (experience options, statuses, date formatting) — use these instead of hardcoding copy. `lib/ranks.ts` holds the rank progression guidance shown to members.
- `@/` aliases `app/frontend/`. Path is set in `tsconfig.app.json` / `vite.config.mts`.
- Design tokens (colors, the Playfair Display / EB Garamond typography scale, voice) are specified in `DESIGN.md` and wired through `tailwind.theme.json`. The aesthetic is deliberate — minimal, editorial, "quiet luxury"; copy is part of the design (see `labels.ts` hints). Match it when adding UI.

## Deployment

Production runs on Railway with PostgreSQL. The start command (`Procfile` / `railway.json`) runs `rails db:prepare && rails db:seed` (idempotent) then boots Puma on `$PORT`. Nixpacks auto-detects Rails, installs Ruby + Node, and runs `assets:precompile` (which triggers the Vite build). A Kamal config also exists under `.kamal/` for Docker-based deploys.
