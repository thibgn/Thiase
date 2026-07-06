# Thiase — PRD: Experience Invitations, QR Verification, Feedback, WhatsApp

**Status:** Draft for review · **Date:** July 6, 2026
**Scope:** Phase 1 (build now) — experience invitations + QR check-in. Phase 2 (later) — mutual feedback. Phase 3 (opportunistic) — WhatsApp notification bot.

---

## 1. Context

Thiase currently has two disconnected halves. Partners define weekly capacity templates (`Venue` → `GrantedExperience`, with `people_per_day` keyed mon–sun), and members exist with ranks, preferences, and cities. Nothing links a member to a seat at a venue on a real date. This PRD specifies that link.

A structural note that shapes everything below: **the domain currently has no concept of a calendar date.** All partner-side capacity is a weekly template. The `ExperienceInvitation` introduced here is the first dated record in the system, which means capacity is always derived per concrete date — counted against `people_per_day[date.wday]` — never stored.

The invitation is admin-driven. Thiase is a concierge, not a marketplace: the admin hand-matches members to slots, the member accepts or declines, and the QR code closes the loop at the venue door. No matching algorithm, no member-initiated booking, no partner-initiated invitations in this phase.

## 2. Goals and non-goals

**Goals (Phase 1)**

1. An admin can invite a specific member to a specific granted experience on a specific date.
2. The member sees the invitation on their profile and accepts or declines it.
3. Capacity is a hard invariant on accepted invitations, enforced at the moment of acceptance.
4. An accepted invitation carries a QR code the member presents at the door.
5. Door staff verify the QR with any phone — no app, no login — and confirm arrival.
6. The partner sees who is coming (and who came) to each venue.
7. Attended experiences appear on the member profile and feed the rank-progression narrative.

**Non-goals (Phase 1)**

- No matching or recommendation algorithm. Preference overlap is a soft sort signal in the admin UI, nothing more.
- No member-initiated requests or browsing of venues.
- No partner-initiated invitations (partners can ask the admin out of band).
- No member availability calendar (planned for V1.5 — see §10).
- No notifications infrastructure beyond in-app state and a manual WhatsApp deep link for the admin.
- No feedback/reviews (Phase 2).

## 3. Domain model

### 3.1 `ExperienceInvitation`

| Column | Type | Notes |
|---|---|---|
| `profile_id` | FK → profiles, null: false | The invited member |
| `granted_experience_id` | FK → granted_experiences, null: false | Carries venue, time slot, offers, capacity template |
| `date` | date, null: false | The concrete day |
| `status` | string, default `"pending"`, null: false | See state machine below |
| `verification_token` | string, null: false, unique index | `has_secure_token :verification_token, length: 36`, generated at creation |
| `checked_in_at` | datetime, nullable | Stamped on verification |
| `invited_by_id` | FK → users, nullable | The admin who created it — mirrors `Invitation.created_by_id`, keeps godmode actions traceable |
| timestamps | | |

**Indexes:** unique on `(profile_id, granted_experience_id, date)` — one invitation per member per slot per day. Unique on `verification_token`. Non-unique on `(granted_experience_id, date)` (the capacity-count query) and on `status`.

**Constants:** frozen `STATUSES` array on the model, matching the house style of `Invitation::STATUSES` and `Profile::STATUSES`.

**Associations:** `Profile has_many :experience_invitations`. `GrantedExperience has_many :experience_invitations, dependent: :restrict_with_error` — a partner cannot delete a granted experience that has pending or accepted invitations on future dates (the delete action already exists at `partner/granted_experiences#destroy`, so this is a live path). `Venue` reaches them `through: :granted_experiences`.

### 3.2 State machine

```
pending ──accept!──▶ accepted ──check_in!──▶ attended
   │                    │
   │ decline!           │ cancel! (admin)
   ▼                    ▼
declined            cancelled
   │
   │ expire! (date passed unaccepted, or lost the acceptance race)
   ▼
expired
```

| Status | Meaning | Counts toward capacity? |
|---|---|---|
| `pending` | Created by admin, awaiting the member | No (soft signal only — displayed to admin) |
| `accepted` | Member confirmed | **Yes — the hard invariant** |
| `attended` | Verified at the door, `checked_in_at` set | Yes (historical) |
| `declined` | Member said no | No |
| `cancelled` | Admin withdrew it | No |
| `expired` | Date passed while pending, or capacity filled before the member accepted | No |

Every transition is an explicit bang method (`accept!`, `decline!`, `cancel!`, `check_in!`, `expire!`), in the style of `Invitation#approve!`. This is deliberate: Phase 2 (feedback) and Phase 3 (WhatsApp) both hang off these transitions, so each method is the single place a future notifier or scheduler subscribes. No `update(status: ...)` calls from controllers.

### 3.3 Capacity rules

The hard rule: **accepted invitations for a `(granted_experience, date)` pair never exceed `people_per_day[date.wday]`.** Everything else is soft.

- The admin may over-invite: creating a `pending` invitation is never blocked by capacity (a warning is shown, not a wall). First members to accept win.
- Enforcement happens inside `accept!`, in a transaction with a row-level lock on the granted experience (`granted_experience.with_lock`), recounting accepted invitations before transitioning. Two members tapping accept simultaneously is exactly the race this exists for.
- The loser of the race gets `expire!` and sees an honest message — *This evening has filled* — rather than a silent disappearance. (Recommended, pending confirmation — see §11.)
- Declines and cancellations free nothing in the hard sense because pending never held anything. They only update the counts the admin sees.
- A **paused venue** blocks creation of new invitations. Existing invitations stand — pausing is "stop sending new people," not "cancel the weekend."
- Zero capacity for a weekday (`people_per_day["tue"] == 0`) means that cell simply offers no seats. The admin UI renders it inert.

### 3.4 Timezone (prerequisite)

The app currently runs on UTC (`config.time_zone` is commented out). All enabled cities (Paris, St Tropez, Cannes, Monaco) share Europe/Paris. **Set `config.time_zone = "Paris"` before any of this ships.** The QR validity window and the nightly expiry sweep both depend on "today at the venue" being computed correctly — without this, a `night` slot QR misbehaves around midnight. Per-venue timezones are deferred until London or Los Angeles are enabled.

## 4. Admin experience — the week grid

The admin's hub for assignment is a week grid, scoped to one city at a time. It mirrors the shape of the data: rows are venue × time slot (each row is literally one `GrantedExperience`), columns are the seven days of the selected week.

**Grid cells** show `accepted / capacity` for that date, with pending count as a quiet secondary badge when nonzero (e.g. `2/6 · 3p`). Full cells recede visually. Zero-capacity days render as an em dash. Navigation: city selector, previous/next week.

**Assignment panel.** Clicking a cell opens a panel for that `(granted_experience, date)`:

- Slot header: venue, time slot, date, the offers, the venue's `desired_profiles`.
- Current guest list with per-guest status and a cancel action on pending/accepted rows.
- A searchable member list, filtered to profiles whose `ville_principale` or `ville_secondaire` matches the venue's city and whose status is `active`. Sorted softly: overlap between the member's `experience_preferences` and the slot's context, and `desired_profiles` affinity. This is a sort, not a filter — the admin can invite anyone in the city.
- One "Invite" action per member row creates a `pending` invitation. If accepted count is already at capacity, the action stays available but the panel states plainly that only cancellations or the over-invite race can seat this person.

**Secondary entry point:** the admin profile show page (`admin/profiles#show`) gains an "invite to an experience" affordance (pick city → venue → slot → date) and a list of that member's invitation history. Useful when the admin is thinking member-first rather than calendar-first.

**Godmode:** unchanged. Assignment is an admin-namespace feature — partners do not create invitations in Phase 1, and an admin acting as a partner sees the partner's read-only guest list (§6), not assignment controls.

**Routes (admin namespace):**

```
get  admin/experiences                 # week grid (params: city, week)
post admin/experience_invitations      # create (profile_id, granted_experience_id, date)
patch admin/experience_invitations/:id/cancel
```

## 5. Member experience

Everything lives on the existing member profile page (`member/profile.tsx`) — no new navigation.

**Pending invitations** appear as understated cards: venue name, city, date, time slot, what is offered. Two quiet actions: accept and decline. Copy stays in the house voice, defined in `labels.ts` (e.g. status labels along the lines of *Awaiting your reply*, *Confirmed*, *Attended*, *This evening has filled*). No semicolons in user-facing copy.

**Accepted invitations** become the member card: venue, date, slot, and the QR code rendered inline (SVG). The presentation is a private credential, not a ticket — no barcode-ticket styling, no "ADMIT ONE."

**Race loss:** if the member taps accept after capacity filled, the server responds with the graceful full message and the invitation flips to `expired`. The member sees why, briefly, rather than a vanished card.

**Attended history:** a discreet list of past attended experiences (venue, date). This is the surface that feeds the rank-progression narrative already shown on the profile — no new gamification, just the record.

**Routes (member namespace):**

```
patch member/experience_invitations/:id/accept
patch member/experience_invitations/:id/decline
```

Both scoped to `Current.profile` — a member can only act on their own invitations.

## 6. Partner experience

Partners get a read-only guest list, scoped through the existing `venues_scope` so godmode works for free.

- Per venue (on the existing `partner/venue.tsx` page or a sub-view): upcoming dates with the list of accepted members per slot — name, handle, rank — plus counts. Pending invitations are visible as a count, not as named guests (the member hasn't said yes yet — don't leak a maybe).
- Attended guests from past dates are visible with their check-in time.
- No verify-from-dashboard action in Phase 1: verification is the anonymous door flow (§7). If a QR fails at the door, the fallback is the admin, not the partner portal. (A partner-portal manual check-in is a cheap Phase 1.5 addition if doors ask for it.)

## 7. QR verification

### 7.1 Flow

1. Token exists from creation (`has_secure_token`), but the QR is only rendered to the member once the invitation is `accepted`.
2. The QR encodes a full URL — `https://<host>/verify/<token>` — because the scanner is a phone's native camera, not the app.
3. Door staff scan with any phone. `GET /verify/:token` renders a public page (no authentication) showing: member full name, Instagram handle, rank, venue, time slot, date, and current state.
4. If the invitation is `accepted` and inside the validity window, the page shows a single **Confirm arrival** button. Pressing it issues `POST /verify/:token`, which runs `check_in!`: transitions to `attended`, stamps `checked_in_at`.
5. After confirmation, the page shows a completed state. Re-scanning shows *Already checked in* with the timestamp — no button.

### 7.2 Security model

This design deliberately drops the original brief's requirement that only the owning partner can verify, and replaces authentication with three compensating controls. This is a decision, not an oversight — an unauthenticated guard phone cannot be authorized, and requiring door staff to hold partner logins defeats the painless-door goal.

1. **Unguessable, single-use token.** 36-char `has_secure_token` (base58, >200 bits). Single use falls out of the state machine — `check_in!` only fires from `accepted`.
2. **Identity on the page.** The guard visually matches the person standing in front of them against the displayed name, handle, and rank. At a door, this is stronger than a login on some phone.
3. **Server-enforced validity window.** The POST only succeeds on the invitation's date, padded per slot — from a few hours before the slot until close (for `night`, until 06:00 the following day, Paris time). Outside the window, the page states the situation plainly and shows no button.

Hard rules:

- **GET never mutates.** Link prefetchers (WhatsApp, iMessage, mail scanners) will hit the URL the moment anyone shares it. Rendering is safe, confirming is not — confirmation is POST-only.
- The verify page renders only the fields listed above — no phone, no email, no admin notes.
- Tokens never travel through any notification channel (relevant to Phase 3: the WhatsApp bot nudges, it never carries the QR or the URL).
- Rate limiting on `/verify/*` (Rails 8 `rate_limit`) to blunt token scanning, though the keyspace makes brute force academic.

### 7.3 Failure states the page must handle

Unknown token (a plain not-found in the house voice, no hints), wrong day (names the actual date), too early / too late on the right day, already attended (with time), cancelled or expired invitation. Every state is a designed screen — the guard should never see a Rails error page.

## 8. Technical implementation notes

- **Gem:** `rqrcode` (plus its `rqrcode_core` dependency). Server-side SVG via `RQRCode::QRCode.new(url).as_svg`, embedded in the Inertia props as a string or rendered from a tiny endpoint. No frontend QR library.
- **Serializer:** `serialize_experience_invitation` added to `InertiaController`, kept in sync with a new `ExperienceInvitation` type in `app/frontend/types/index.ts`, per the existing convention. Shape includes venue name/city/kind, time slot, date, status, offers, and (member-facing, accepted only) the QR SVG or verify URL.
- **Labels:** new maps in `lib/labels.ts` — `EXPERIENCE_INVITATION_STATUS_LABELS` (name kept distinct from the existing `INVITATION_STATUS_LABELS`, which belongs to onboarding — the two meanings of "invitation" must never share copy), plus any date-formatting helpers.
- **Controllers:** `Admin::ExperienceInvitationsController` + a grid controller, `Member::ExperienceInvitationsController`, and a top-level `VerificationsController` outside all four namespaces (the guard is anonymous). All page-rendering controllers subclass `InertiaController`; the verify page is an Inertia page like any other.
- **Expiry sweep:** pending invitations whose date has passed flip to `expired`. Implement as a scope-driven `ExperienceInvitation.expire_stale!` called opportunistically (before rendering the grid and the member profile) — no job backend exists in the repo, and adding one for this is not justified. If/when a queue arrives (Phase 3 will want one), move it to a scheduled job.
- **Seeds:** extend `db:seed` idempotently — a handful of invitations across statuses for the demo member and demo partner venue, including one accepted-with-QR and one attended, so every screen has demo data.
- **Tests:** model tests for every transition and the capacity race (two threads / sequential locks accepting into one remaining seat), controller tests for scoping (member can't act on another's invitation, partner sees only their venues' guests, verify POST outside window fails), and the GET-never-mutates guarantee.
- **Brakeman/rubocop:** run `bin/ci` — the verify route will draw Brakeman's attention (unauthenticated POST); the finding is expected and documented by §7.2.

## 9. Phase 2 — Mutual feedback (design sketch, not yet committed)

**Intent:** after an attended experience, both sides review each other. The venue rates the member (did they show, did they fit the desired profile), the member rates the experience (was the offer honored, how was the welcome). Member feedback informs curation; venue feedback feeds rank progression.

**What Phase 1 already guarantees for it:** the `attended` invitation with `checked_in_at` is the canonical, immutable record of "this member was at this venue on this date." Feedback becomes two rows referencing `experience_invitation_id` — likely a single `ExperienceFeedback` model with an `author_kind` (member/venue), a small structured rating, and an optional short note. One row per side per invitation, unique index.

**Trigger:** the day after `checked_in_at`. The mechanism depends on the notification medium, which is exactly the open question:

- *In-app only:* a quiet prompt on the member profile and the partner dashboard the next time each logs in. Zero infrastructure, but partners may log in rarely.
- *WhatsApp (Phase 3 dependency):* the bot nudges the member the next morning. Best completion rates, couples Phase 2's timing to Phase 3's existence.
- *Email:* `Profile.email` exists but is optional and unverified, and no mailer is configured. Weakest option today.

**Decision needed before Phase 2 starts:** the medium (likely in-app first, WhatsApp nudge when Phase 3 lands), whether venue-side feedback is written by the partner user or relayed through the admin, whether scores are ever visible to the rated party, and how feedback maps to rank progression (input to admin judgment vs. any automatic effect — recommendation: input to admin judgment only, consistent with the no-gamification stance).

## 10. Phase 3 — WhatsApp notification bot (opportunistic, unofficial first)

**Positioning:** WhatsApp is a doorbell, never a record. Every fact lives in the app — invitations, QRs, statuses. The bot only nudges people toward the app. This framing is what makes the unofficial route survivable: if the channel dies, members briefly stop getting doorbell rings, and nothing else breaks.

**Accepted risk, stated plainly:** puppeting a regular account via Baileys violates WhatsApp's ToS. The activation-text flow lowers ban probability (member-initiated thread, saved contact, low volume, wanted messages), not the rule-breaking. A ban is possible at any time, without appeal, and a banned number cannot later migrate to the official API.

**Design:**

- **Opt-in:** onboarding (or the profile page) asks the member to send one activation message to the club's number. Store `whatsapp_opted_in_at` on `Profile` (alongside `phone_number`, which should become required before a member can receive experience invitations — decision in §11). Honor a STOP reply by clearing it. This doubles as the GDPR consent record the official API's template approval will ask about later.
- **Number hygiene:** dedicated prepaid/eSIM number, aged with manual use before automation, treated as disposable. Never printed anywhere permanent. A number change must be a designed non-event.
- **Message shape:** short, human, concierge-toned, at most one link and ideally none — *You have an invitation waiting on your profile.* Never the QR, never the verify URL, never venue+date+time in full (drive them to the app). Throttled, spread over minutes.
- **Architecture:** a small Node sidecar (Baileys — no headless browser to babysit) beside the Rails app. Rails emits notification intents from the status-transition methods (§3.2) into a table or queue the sidecar consumes. Delivery state is recorded in Rails's database — WhatsApp is never the source of truth. The transport sits behind an adapter so the eventual switch to the official Cloud API (business verification, approved utility templates, per-message cents) is a swap, not a rewrite — on a fresh number.
- **Events worth a nudge, in priority order:** invitation created (pending), acceptance confirmation with a reminder the QR is on their profile, day-of reminder, and — Phase 2 — the next-morning feedback prompt.

**Prerequisite:** a real job backend (Solid Queue is the Rails 8 default choice) arrives with this phase; the expiry sweep from §8 moves onto it at the same time.

## 11. Open decisions

1. **Race-loss copy:** confirm the member sees *This evening has filled* on a lost acceptance race (recommended) rather than a silent expiry.
2. **`phone_number` requirement:** make it required at claim time, or only before a member can receive their first experience invitation? (Recommendation: the latter — softer onboarding, and it's the moment the number becomes useful.)
3. **Verify-window padding per slot:** proposed defaults — slot start minus 3h until slot end plus 2h, with `night` running to 06:00 next day. Needs a sanity pass against real door practice.
4. **Partner manual check-in fallback (Phase 1.5):** wanted at launch or only if doors ask?
5. **Phase 2 medium and authorship** (see §9).
6. **V1.5 availability calendar:** confirmed as out of scope here. The week grid and assignment panel are designed to absorb it as a ranking/filter signal in the member list, with no structural change.

## 12. Sequencing

1. Timezone config + migration + model with transitions and locks (tests first — the race test especially).
2. Verify flow end to end (routes, page states, rate limit) — it's the smallest vertical slice that proves the whole loop.
3. Admin week grid + assignment panel + profile-page entry point.
4. Member profile cards, accept/decline, QR rendering.
5. Partner guest list.
6. Seeds, labels pass, `bin/ci`.

Phases 2 and 3 start only after their open decisions (§11.5, and the Phase 3 go/no-go) are made.
