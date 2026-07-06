# Handoff: Experiences — assignment, member invitations, door pass

## Overview

Three new screens for Thiase's experience flow, designed against the existing Rails 8.1 + Inertia + React + TypeScript + Tailwind codebase:

1. **Admin — experience assignment dashboard** (design option `1a`): a week grid per city (rows = venue × time slot, columns = Mon–Sun) showing accepted seats over capacity, with an assignment side panel to invite members to a given slot and day.
2. **Member — experiences screen** (design option `1e`): a dedicated screen on the member side listing pending experience invitations, the accepted "member card" credential with a QR reveal, and attended history.
3. **Door pass** (design option `4a`): the screen a partner's team member lands on when scanning a guest's QR at the door. No login, no guest list — verdict, one action, done.

## About the design files

`Thiase Experiences.dc.html` (with `support.js`) is a **design reference created in HTML** — an interactive prototype showing intended look and behavior, not production code. Open it in a browser to click through everything. The task is to **recreate these designs inside the existing Thiase frontend** (`app/frontend/`) using its established patterns: `AdminLayout` / `MemberLayout` from `components/layouts.tsx`, primitives from `components/ui.tsx` (`SectionLabel`, `Divider`, `Button`, `EmptyState`, `StatusChip`), labels from `lib/labels.ts`, and the Tailwind theme tokens in `entrypoints/application.css`.

The file contains several exploration rounds (turns 1–4). **The locked options are `1a`, `1e`, and `4a`.** Everything else (1b, 1c, 1d, 1f, 2a, 2b, 3a, 3b) is exploration history — ignore for implementation.

## Fidelity

**High-fidelity.** Colors, typography, spacing, and copy are final and drawn from the codebase's own tokens. Recreate pixel-perfectly with the existing Tailwind theme — everything below maps to existing utilities (`text-ink`, `border-line`, `font-display`, `text-micro`, etc.).

## Screens

### 1 · Admin — Experiences tab (option `1a`)

**Placement**: a new fourth tab, `Experiences`, in the existing `AdminLayout` nav (Profiles · Partners · Requests · Experiences), same tab styling as `layouts.tsx`. Wide admin surface — when the panel is open the layout is a flex row: main content `flex:1`, panel `396px` fixed.

**Header block** (inside the tab):
- Title `Experiences` — Playfair Display italic 400, ~24px (`font-display text-h2 italic`).
- Subtitle — EB Garamond 14px `text-muted`: "Four addresses are granting this week" (derive count from data).
- Right-aligned week nav: `‹ Week of 6 – 12 July ›` — 14px body, arrows in `whisper`, min 44px touch targets.
- City tabs below (Paris · St Tropez · Cannes · Monaco): 11px uppercase, letter-spacing 0.16em, active = `text-ink` + 1px bottom border ink (same idiom as the main nav), inactive = `whisper`. One city at a time.

**Week grid**:
- CSS grid, `grid-template-columns: 200px repeat(7, 1fr)`.
- Day header row: 10px uppercase, ls 0.16em, `muted`; today in `ink`. Bottom border `line`.
- Row label cell: venue name Playfair italic 15px ink, slot label under it 10px uppercase ls 0.14em `muted`.
- Row separators: 1px `line` (#DED9D1) between venue groups, fainter #F0EDE8 between slots of the same venue. Cells have a 1px #F0EDE8 left border.
- **Cell** (a `<button>`, padding 13px 4px 9px, column-centered):
  - Main line: `"{accepted} / {capacity}"` — EB Garamond 15px, ls 0.04em, `ink`.
  - Secondary line: `"{n} pending"` — 10px, ls 0.1em, `whisper` (#A79F95). Reserve 14px height even when empty so rows don't jitter.
  - **No capacity that day**: em dash `—` in #DBD5CC, non-interactive.
  - **Full** (accepted ≥ capacity): the cell *recedes* — numbers turn `whisper`, secondary line reads `complet` in italic. No color celebration, no checkmark.
  - **Selected**: background `mist` (#F7F6F3) + `box-shadow: inset 0 0 0 1px #C8BFB4` (line-strong). Hover: background `mist`.
- Clicking a cell opens the assignment panel for that venue × slot × day. Clicking the selected cell closes it.

**Assignment panel** (396px, border-left `line`, `box-shadow: -24px 0 60px rgba(12,11,9,0.05)`, padding 32px 30px):
- Header row: label `Assignment` (11px uppercase ls 0.18em `muted`) + `✕` close in `whisper`, hover `ink`.
- Venue — Playfair italic 22px. Under it: `"{Kind} · {Slot}"` 11px uppercase `muted`, then the full date italic 14px `muted` ("Thursday 9 July").
- Hairline, then two definition rows: `Offered` / `Hoping for` — 10px uppercase `whisper` labels, 14px values right-aligned (values from the venue's `granted_experiences.offers` and `desired_profiles`, labels in `lib/labels.ts`).
- Seats line, italic 13px `muted`, between #F0EDE8 hairlines: `"2 of 4 seats accepted · 4 invited"`. When full: `"Complet — 4 of 4 seats taken"`. **Over-capacity is silent** — the counts state it, nothing warns.
- `Guest list` section: rows with name (15px ink) + @handle (12px whisper), status right-aligned 10px uppercase ls 0.12em: `Accepted` in success #3F5F46, `Invited` in gold #9B7A3E, `Declined` in whisper #A79F95. Empty state: italic `muted` "No one yet."
- `Invite from Paris` section: underline search input (no box — bottom border `line`, focus border `ink`, placeholder `whisper`, EB Garamond 15px), placeholder "Search {city} members".
- Member rows: name + @handle on line one, a quiet one-line reason italic 11.5px `muted` on line two — `"{Rank} · {reason}"` (e.g. "Renegades · International · a following that carries"). **Softly ranked**: order by overlap between the member's profile tags and the slot's `desired_profiles`, no visible score.
- **Invite = one action per row**: a 10px uppercase text button `Invite`, ink with a 1px `line-strong` underline. After click it becomes inert `Invited` in `whisper` and the member appears in the guest list as Invited. Admin may invite past capacity — first to accept wins, nothing blocks or warns.

### 2 · Member — Experiences screen (option `1e`)

**Placement**: a new member screen inside `MemberLayout` (420px centered column). Add `Experiences` to the footer nav: Profile · Experiences · Invite · Sign out.

**Header**: standard wordmark block, then centered section label `Experiences` (13px uppercase ls 0.16em, weight 500) and an italic `muted` 14px line: "Where you are expected."

**Invitations** (label 11px uppercase ls 0.18em `muted`), a stack of cards, 14px gap. Each card is one invitation and renders by status:

- **Pending** — white card, 1px `line` border, radius 14px (the "private surface" radius), padding 20px 22px:
  - Meta: `"{Slot} · {Date}"` 11px uppercase ls 0.14em `muted` (e.g. "Golden hour · Thursday 9 July").
  - Venue: Playfair italic 21px.
  - Offer: italic 14px `muted` (e.g. "Drinks and the door, for two").
  - Actions under a #F0EDE8 hairline: `Accept` and `Decline` — **quiet text actions, never loud buttons** — 11px uppercase ls 0.14em, Accept in ink with 1px ink underline, Decline in whisper (hover muted). 28px gap.
- **Accepted → member card** (a private credential, not a ticket) — ink #0C0B09 card, radius 14px, padding 22px 24px 18px, white text:
  - Top row: `Thiase` Playfair italic 15px ls 0.06em ↔ `Member` 10px uppercase ls 0.16em in gold-soft #D8C7A0.
  - Hairline `rgba(255,255,255,0.14)`.
  - Venue Playfair italic 22px, meta 11px uppercase `rgba(255,255,255,0.55)`, offer italic 13px `rgba(255,255,255,0.7)`.
  - Bottom row above a hairline: member name 14px + @handle 11px `rgba(255,255,255,0.45)` ↔ text action `Present at the door` in gold-soft with gold-soft underline.
  - **QR reveal on tap**: tapping "Present at the door" expands a centered block inside the card — QR on a white 6px-radius plate (8px padding, 116px QR), caption "Shown once at the door" 10px uppercase `rgba(255,255,255,0.45)`. The action label flips to `Put away`. Real QR encodes the door-pass URL (screen 3).
- **Declined** — collapses to a quiet line between #EDEAE4 hairlines, italic 13px whisper: `"{Venue} — declined. Another evening perhaps."`
- **Filled before answering** — card with #EDEAE4 border, #FBFAF8 background, meta line in whisper, then italic 13.5px `muted`: `"{Venue} filled before you answered. Another evening will come."` Graceful, no blame.

**Attended** (history feeding the rank narrative): hairline rows — venue 15px + slot 11px uppercase whisper, date right 12px whisper. Below the list, italic 13px `muted`: "Nine evenings this season. The circle remembers." (count from data).

### 3 · Door pass (option `4a`)

**Placement**: a public, unauthenticated route resolved by the QR (tokenized URL, e.g. `/pass/:token`). Mobile, 390px. **No login, no "signed in as", no CTA before the pass, no guest list** — anyone on the partner team scans and acts.

**Header** (centered): `Thiase` Playfair italic 22px ls 0.06em · `"{Venue} · {Slot}"` 10px uppercase ls 0.18em `muted` · date 10px uppercase `whisper` · 48px hairline.

**Verdict-first body** — one word before anything else, Playfair italic 42px:

| State | Verdict | Detail | Action |
|---|---|---|---|
| Invited for this venue + slot, not yet arrived | `Expected.` (ink) + 32px **gold** hairline | Name Playfair italic 24px, @handle 13px whisper, rank name 10px uppercase gold (#9B7A3E), offer between hairlines italic 14px muted | Full-width ink button `Mark arrived`, 48px, radius 2px, 13px uppercase ls 0.14em. Always for one — each guest carries their own card |
| Just marked | `Inside.` + gold hairline | Name + handle | None. Italic muted: "Marked at 19:44. Good evening." |
| Scanned again later | `Already inside.` (muted) + line-strong hairline | Name + handle | None. Italic muted: "This card was first shown at 19:12." |
| Token invalid / nothing tonight | `Not tonight.` (muted) | No name shown | None. Italic muted: "This card holds nothing for this evening." |

Footer: `By invitation only` 11px uppercase `whisper` above a `line` hairline.

Note (accepted tradeoff): with no auth, anyone scanning sees the guest's name and status. A short-lived rotating QR can close this later without adding door friction.

## Interactions & behavior

- Grid cell click → panel opens (push, not overlay — content reflows). Second click on same cell closes. Switching cells swaps panel content in place.
- Search filters the city's members by name, handle, and reason line, case-insensitive, live.
- Invite click → optimistic row flip to `Invited` + guest list append. One click only, no confirm dialog.
- Accept/Decline on member cards → the card itself transforms in place (pending → credential / quiet declined line). No toasts, no redirects needed.
- QR reveal toggles within the card. No animation required beyond the layout expansion; keep transitions ≤200ms if added (`transition-colors duration-200` is the codebase idiom).
- Mark arrived → verdict swaps to `Inside.` with timestamp. Subsequent scans of the same token show `Already inside.` with the first-shown time.
- All hover states: muted/whisper text darkens to ink, borders darken from `line` to `line-strong`/`ink` — never color flooding.

## State & data

New concept: an **experience invitation** (admin invites a member to a `granted_experience` on a specific date). Suggested shape:
- `experience_invitations`: `granted_experience_id`, `profile_id`, `date`, `status` (`invited` → `accepted` / `declined` / `too_late`), `arrived_at`, `pass_token` (unguessable, for the QR URL).
- Capacity per day already exists: `granted_experiences.people_per_day` (see `db/schema.rb`, seeded in `db/seeds.rb`).
- Accepting when `accepted count ≥ capacity` for that day → `too_late` ("filled before you answered" card). First to accept wins; inviting past capacity is allowed and silent.
- Cell counts: accepted = accepted invitations for that experience+date, capacity = `people_per_day[day]`, pending = invited (not yet answered).
- Member ranking in the panel: overlap of the member's `experience_preferences` / profile attributes with the experience's `desired_profiles`.

## Design tokens

All from `app/frontend/entrypoints/application.css` — use the Tailwind theme names:
- Colors: ink `#0C0B09`, paper `#FFFFFF`, mist `#F7F6F3`, line `#DED9D1`, line-strong `#C8BFB4`, muted `#746D64`, whisper `#A79F95`, gold `#9B7A3E`, gold-soft `#D8C7A0`, danger `#7A2E24`, success `#3F5F46`.
- Off-token hairlines used in the mock for very faint intra-group separation: `#F0EDE8` (on paper) and `#E4E0D8` (on mist); `#DBD5CC` for the empty-cell dash; `#FBFAF8` for the missed-card wash. Map to the nearest tokens or add as `line-faint` variants.
- Type: Playfair Display (italic, weight 400) for venue names, verdicts, wordmark; EB Garamond everywhere else. Scales match the theme (`text-h1/h2/section/label/body/body-sm/micro`).
- Radius: 2px buttons/inputs, 14px private cards (credential, invitation cards), 0 elsewhere.
- Ink credential internals: hairlines `rgba(255,255,255,0.14)`, secondary text `0.55/0.7/0.45` white alphas.

## Assets

None. The QR in the mock is a generated placeholder — use a real QR library encoding the `pass_token` URL, ink on white.

## Files

- `Thiase Experiences.dc.html` — the interactive design reference (open in a browser; `support.js` must sit next to it). Locked options: `1a` (admin), `1e` (member), `4a` (door pass); copy tweak: pending counts read `"x pending"`.
- Source-of-truth patterns in the app repo: `app/frontend/components/layouts.tsx`, `components/ui.tsx`, `lib/labels.ts`, `entrypoints/application.css`, `db/schema.rb`, `db/seeds.rb`.
