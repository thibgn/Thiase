import { useMemo, useState } from 'react'
import { router } from '@inertiajs/react'
import { AdminLayout } from '@/components/layouts'
import {
  TIME_SLOT_LABELS,
  VENUE_KIND_LABELS,
  CITY_LABELS,
  DESIRED_PROFILE_LABELS,
  formatExperienceDate,
  offerSummary,
} from '@/lib/labels'
import type { DesiredProfileKey, OfferKey, TimeSlot } from '@/types'

// Revised per design options 1a (desktop panel) and 5a (mobile) — see
// design_handoff_experiences/README.md § "Revision — panel placement & mobile".
//
// What changed vs the first implementation:
// - The assignment panel is no longer rendered inside the content area. It is
//   passed to AdminLayout as `aside`, making it a full-height sibling of the
//   whole page (header → footer, flush right), exactly as drawn in 1a.
// - The page passes `wide` so the shell is always 1440px: the frame doesn't
//   jump when the panel opens; only the grid reflows (push, not overlay).
// - Mobile: the week grid lives in its own overflow-x-auto container
//   (min-width 544px, columns 96px + 7 × minmax(64px, 1fr)) with the venue
//   column pinned (sticky left, paper background). Day headers stay on one
//   line; counts are whitespace-nowrap. The page itself never scrolls
//   sideways (the tab nav fix lives in layouts.tsx).
// - The bottom-sheet behavior on mobile is unchanged.

type Cell = { date: string; capacity: number; accepted: number; pending: number }
type Row = {
  granted_experience_id: number
  venue: { id: number; name: string; city: string; kind: string; paused: boolean }
  time_slot: TimeSlot
  offers: Partial<Record<OfferKey, boolean>>
  desired_profiles: DesiredProfileKey[]
  first: boolean
  cells: Cell[]
}
type PanelInvitation = {
  id: number
  granted_experience_id: number
  date: string
  status: string
  profile: { id: number; full_name: string | null; instagram_handle: string }
}
type Member = {
  id: number
  full_name: string | null
  instagram_handle: string
  rank: string | null
  tags: DesiredProfileKey[]
}
type Week = {
  start: string
  prev: string
  next: string
  label: string
  days: { key: string; date: string; weekday: string; day: number; today: boolean }[]
}

// One shared grid template so the header row and every venue row line up.
// Mobile: fixed-ish columns inside a horizontal scroll container (the wrapper
// enforces min-w-[544px]); desktop: 200px label + seven fluid columns.
const GRID_COLS = 'grid-cols-[96px_repeat(7,minmax(64px,1fr))] md:grid-cols-[200px_repeat(7,minmax(0,1fr))]'

type Props = {
  cities: string[]
  city: string
  week: Week
  venues_granting: number
  rows: Row[]
  invitations: PanelInvitation[]
  members: Member[]
  pending_invitations_count: number
}

const GUEST_STATUS: Record<string, { label: string; className: string }> = {
  accepted: { label: 'Accepted', className: 'text-success' },
  attended: { label: 'Arrived', className: 'text-success' },
  pending: { label: 'Invited', className: 'text-gold' },
  declined: { label: 'Declined', className: 'text-whisper' },
}

export default function AdminExperiences(props: Props) {
  const { cities, city, week, venues_granting, rows, invitations, members } = props
  const [selected, setSelected] = useState<{ row: number; date: string } | null>(null)
  const [query, setQuery] = useState('')

  const navigate = (params: Record<string, string>) =>
    router.get('/admin/experiences', params, { preserveState: false, preserveScroll: true })

  const mutationOpts = { preserveState: true, preserveScroll: true } as const
  const context = { city, week: week.start }

  function selectCell(rowIndex: number, cell: Cell) {
    if (cell.capacity === 0) return
    setSelected((prev) =>
      prev && prev.row === rowIndex && prev.date === cell.date ? null : { row: rowIndex, date: cell.date },
    )
  }

  const activeRow = selected ? rows[selected.row] : null

  return (
    <AdminLayout
      title="Experiences"
      active="experiences"
      pendingCount={props.pending_invitations_count}
      wide
      aside={
        activeRow && selected ? (
          <AssignmentPanel
            row={activeRow}
            date={selected.date}
            city={city}
            invitations={invitations}
            members={members}
            query={query}
            setQuery={setQuery}
            context={context}
            mutationOpts={mutationOpts}
            onClose={() => setSelected(null)}
          />
        ) : undefined
      }
    >
      {/* Header block */}
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-h2 italic text-ink">Experiences</h1>
          <p className="mt-1 text-body-sm text-muted">
            {venues_granting === 0
              ? 'No addresses are granting here this week'
              : `${venues_granting} ${venues_granting === 1 ? 'address is' : 'addresses are'} granting this week`}
          </p>
        </div>
        <div className="flex items-baseline gap-2.5 pb-0.5">
          <button
            type="button"
            aria-label="Previous week"
            onClick={() => navigate({ city, week: week.prev })}
            className="min-h-[44px] cursor-pointer px-1 text-body-sm text-whisper hover:text-ink"
          >
            ‹
          </button>
          <span className="text-body-sm tracking-[0.04em] text-ink">Week of {week.label}</span>
          <button
            type="button"
            aria-label="Next week"
            onClick={() => navigate({ city, week: week.next })}
            className="min-h-[44px] cursor-pointer px-1 text-body-sm text-whisper hover:text-ink"
          >
            ›
          </button>
        </div>
      </div>

      {/* City tabs — scroll sideways rather than widening the page */}
      <div className="mt-5 flex gap-5 overflow-x-auto border-b border-line sm:gap-6">
        {cities.map((c) => {
          const current = c === city
          return (
            <button
              key={c}
              type="button"
              onClick={() => !current && navigate({ city: c, week: week.start })}
              className={`-mb-px flex-none whitespace-nowrap border-b pb-2.5 text-[11px] uppercase tracking-[0.16em] transition-colors ${
                current ? 'border-ink text-ink' : 'cursor-pointer border-transparent text-whisper hover:text-ink'
              }`}
            >
              {CITY_LABELS[c] ?? c}
            </button>
          )
        })}
      </div>

      {/* Week grid — its own horizontal scroll container on mobile so the
          page never scrolls sideways. Venue column pinned via sticky. */}
      <div className="mt-6 overflow-x-auto md:overflow-visible">
        <div className="min-w-[544px] md:min-w-0">
          {/* Day header */}
          <div className={`grid border-b border-line ${GRID_COLS}`}>
            <div className="sticky left-0 z-[1] bg-paper md:static" />
            {week.days.map((day) => (
              <div
                key={day.key}
                className={`flex items-baseline justify-center gap-1 whitespace-nowrap pb-2.5 text-[10px] uppercase tracking-[0.12em] md:tracking-[0.16em] ${
                  day.today ? 'text-ink' : 'text-muted'
                }`}
              >
                <span>{day.weekday}</span>
                <span className={day.today ? 'text-ink' : 'text-muted'}>{day.day}</span>
              </div>
            ))}
          </div>

          {/* Rows */}
          {rows.length === 0 ? (
            <div className="border-b border-line py-16 text-center text-body-sm italic text-muted">
              No addresses are granting in {CITY_LABELS[city] ?? city} yet.
            </div>
          ) : (
            rows.map((row, rowIndex) => (
              <div
                key={row.granted_experience_id}
                className={`grid ${GRID_COLS}`}
                style={{
                  borderTop: `1px solid ${row.first ? 'var(--color-line)' : 'var(--color-line-faint)'}`,
                }}
              >
                <div className="sticky left-0 z-[1] bg-paper py-3 pr-2 md:static md:bg-transparent md:pr-3">
                  <div className="font-display text-[13px] italic leading-tight text-ink md:text-[15px]">
                    {row.venue.name}
                  </div>
                  <div className="mt-0.5 text-[9px] uppercase tracking-[0.12em] text-muted md:text-[10px] md:tracking-[0.14em]">
                    {TIME_SLOT_LABELS[row.time_slot]}
                  </div>
                </div>
                {row.cells.map((cell) => {
                  const empty = cell.capacity === 0
                  const full = !empty && cell.accepted >= cell.capacity
                  const isSelected = selected?.row === rowIndex && selected?.date === cell.date
                  return (
                    <button
                      key={cell.date}
                      type="button"
                      disabled={empty}
                      onClick={() => selectCell(rowIndex, cell)}
                      style={{
                        borderLeft: '1px solid var(--color-line-faint)',
                        boxShadow: isSelected ? 'inset 0 0 0 1px var(--color-line-strong)' : 'none',
                      }}
                      className={`flex flex-col items-center gap-px px-1 pb-[9px] pt-[13px] transition-colors ${
                        empty ? 'cursor-default' : 'cursor-pointer hover:bg-mist'
                      } ${isSelected ? 'bg-mist' : ''}`}
                    >
                      {empty ? (
                        <span className="text-[15px] text-[#DBD5CC]">—</span>
                      ) : (
                        <>
                          <span
                            className={`whitespace-nowrap text-[15px] tracking-[0.04em] ${full ? 'text-whisper' : 'text-ink'}`}
                          >
                            {cell.accepted} / {cell.capacity}
                          </span>
                          <span
                            className={`min-h-[14px] whitespace-nowrap text-[10px] tracking-[0.1em] text-whisper ${full ? 'italic' : ''}`}
                          >
                            {full ? 'complet' : cell.pending > 0 ? `${cell.pending} pending` : ' '}
                          </span>
                        </>
                      )}
                    </button>
                  )
                })}
              </div>
            ))
          )}
          <div className="border-t border-line" />
        </div>
      </div>
    </AdminLayout>
  )
}

function AssignmentPanel({
  row,
  date,
  city,
  invitations,
  members,
  query,
  setQuery,
  context,
  mutationOpts,
  onClose,
}: {
  row: Row
  date: string
  city: string
  invitations: PanelInvitation[]
  members: Member[]
  query: string
  setQuery: (q: string) => void
  context: { city: string; week: string }
  mutationOpts: { preserveState: true; preserveScroll: true }
  onClose: () => void
}) {
  const cell = row.cells.find((c) => c.date === date)!
  const full = cell.accepted >= cell.capacity

  const guests = invitations.filter(
    (inv) =>
      inv.granted_experience_id === row.granted_experience_id &&
      inv.date === date &&
      ['pending', 'accepted', 'attended', 'declined'].includes(inv.status),
  )
  const invitedIds = new Set(
    guests.filter((g) => ['pending', 'accepted', 'attended'].includes(g.status)).map((g) => g.profile.id),
  )
  const pendingCount = guests.filter((g) => g.status === 'pending').length

  const ranked = useMemo(() => {
    const score = (m: Member) => m.tags.filter((t) => row.desired_profiles.includes(t)).length
    const reason = (m: Member) => {
      const match = m.tags.find((t) => row.desired_profiles.includes(t))
      const rank = m.rank ?? 'Member'
      return match ? `${rank} · ${DESIRED_PROFILE_LABELS[match].hint}` : rank
    }
    const q = query.trim().toLowerCase()
    return members
      .map((m) => ({ m, reason: reason(m), score: score(m) }))
      .filter(
        ({ m, reason }) =>
          !q || `${m.full_name ?? ''} ${m.instagram_handle} ${reason}`.toLowerCase().includes(q),
      )
      .sort((a, b) => b.score - a.score || (a.m.full_name ?? '').localeCompare(b.m.full_name ?? ''))
  }, [members, row.desired_profiles, query])

  function invite(profileId: number) {
    router.post(
      '/admin/experience_invitations',
      { granted_experience_id: row.granted_experience_id, profile_id: profileId, date, ...context },
      mutationOpts,
    )
  }

  function cancel(id: number) {
    router.patch(`/admin/experience_invitations/${id}/cancel`, context, mutationOpts)
  }

  const cityLabel = CITY_LABELS[city] ?? city

  return (
    <>
      {/* Backdrop for the mobile bottom sheet — the desktop sidebar has none. */}
      <div className="fixed inset-0 z-40 bg-ink/20 lg:hidden" onClick={onClose} aria-hidden />
      {/* On lg this is a direct child of AdminLayout's flex row (items-stretch),
          so it spans the full page height — header to footer — per option 1a. */}
      <div
        className="fixed inset-x-0 bottom-0 z-50 flex max-h-[85vh] flex-col overflow-y-auto rounded-t-2xl border-t border-line bg-paper px-6 pb-8 pt-4 shadow-[0_-20px_60px_rgba(12,11,9,0.15)] lg:static lg:z-auto lg:max-h-none lg:w-[396px] lg:flex-none lg:overflow-visible lg:rounded-none lg:border-t-0 lg:border-l lg:px-[30px] lg:pb-7 lg:pt-8 lg:shadow-[-24px_0_60px_rgba(12,11,9,0.05)]"
        role="dialog"
        aria-label="Assignment"
      >
        <div className="mx-auto mb-3 h-1 w-10 shrink-0 rounded-full bg-line lg:hidden" />
        <div className="flex items-baseline justify-between">
          <span className="text-[11px] uppercase tracking-[0.18em] text-muted">Assignment</span>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="cursor-pointer text-body-sm text-whisper hover:text-ink"
          >
            ✕
          </button>
        </div>

        <div className="mt-3.5 font-display text-[22px] italic leading-[1.15] text-ink">{row.venue.name}</div>
        <div className="mt-[5px] text-[11px] uppercase tracking-[0.14em] text-muted">
          {VENUE_KIND_LABELS[row.venue.kind] ?? row.venue.kind} · {TIME_SLOT_LABELS[row.time_slot]}
        </div>
        <div className="mt-0.5 text-body-sm italic text-muted">{formatExperienceDate(date)}</div>

        <div className="my-3.5 h-px bg-line" />

        <div className="flex flex-col gap-2">
          <DefRow label="Offered" value={offerSummary(row.offers)} />
          <DefRow
            label="Hoping for"
            value={
              row.desired_profiles.length > 0
                ? row.desired_profiles.map((k) => DESIRED_PROFILE_LABELS[k]?.label ?? k).join(' · ')
                : 'Anyone in the circle'
            }
          />
        </div>

        <div className="mt-3.5 border-y border-line-faint py-2.5 text-[13px] italic text-muted">
          {full
            ? `Complet — ${cell.accepted} of ${cell.capacity} seats taken`
            : `${cell.accepted} of ${cell.capacity} seats accepted${pendingCount > 0 ? ` · ${pendingCount} invited` : ''}`}
        </div>

        <div className="mt-[22px] text-[11px] uppercase tracking-[0.18em] text-muted">Guest list</div>
        <div className="mt-1">
          {guests.length === 0 ? (
            <div className="py-3.5 text-[13px] italic text-whisper">No one yet.</div>
          ) : (
            guests.map((g) => {
              const status = GUEST_STATUS[g.status] ?? GUEST_STATUS.pending
              const cancellable = ['pending', 'accepted'].includes(g.status)
              return (
                <div
                  key={g.id}
                  className="flex items-baseline justify-between gap-3 border-b border-line-faint py-2.5"
                >
                  <div className="min-w-0">
                    <span className="text-[15px] text-ink">{g.profile.full_name || `@${g.profile.instagram_handle}`}</span>{' '}
                    <span className="text-[12px] text-whisper">@{g.profile.instagram_handle}</span>
                  </div>
                  <div className="flex flex-none items-baseline gap-3">
                    <span className={`text-[10px] uppercase tracking-[0.12em] ${status.className}`}>
                      {status.label}
                    </span>
                    {cancellable && (
                      <button
                        type="button"
                        onClick={() => cancel(g.id)}
                        aria-label="Withdraw invitation"
                        className="cursor-pointer text-[10px] uppercase tracking-[0.12em] text-whisper hover:text-danger"
                      >
                        ✕
                      </button>
                    )}
                  </div>
                </div>
              )
            })
          )}
        </div>

        <div className="mt-6 text-[11px] uppercase tracking-[0.18em] text-muted">Invite from {cityLabel}</div>
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search ${cityLabel} members`}
          className="mt-1.5 w-full border-0 border-b border-line bg-transparent py-2 font-serif text-[15px] text-ink placeholder:text-whisper focus:border-ink focus:outline-none focus:ring-0"
        />
        <div className="mt-0.5">
          {ranked.length === 0 ? (
            <div className="py-3.5 text-[13px] italic text-whisper">No one by that name in {cityLabel}.</div>
          ) : (
            ranked.map(({ m, reason }) => {
              const invited = invitedIds.has(m.id)
              return (
                <div key={m.id} className="flex items-center justify-between gap-3 border-b border-line-faint py-2.5">
                  <div className="min-w-0">
                    <div className="text-[15px] text-ink">
                      {m.full_name || `@${m.instagram_handle}`}{' '}
                      <span className="text-[12px] text-whisper">@{m.instagram_handle}</span>
                    </div>
                    <div className="mt-px text-[11.5px] italic tracking-[0.04em] text-muted">{reason}</div>
                  </div>
                  <button
                    type="button"
                    disabled={invited}
                    onClick={() => invite(m.id)}
                    style={{ borderBottom: `1px solid ${invited ? 'transparent' : 'var(--color-line-strong)'}` }}
                    className={`flex-none pb-0.5 text-[10px] uppercase tracking-[0.14em] ${
                      invited ? 'cursor-default text-whisper' : 'cursor-pointer text-ink'
                    }`}
                  >
                    {invited ? 'Invited' : 'Invite'}
                  </button>
                </div>
              )
            })
          )}
        </div>
      </div>
    </>
  )
}

function DefRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex justify-between gap-4">
      <span className="pt-0.5 text-[10px] uppercase tracking-[0.16em] text-whisper">{label}</span>
      <span className="text-right text-body-sm text-ink">{value}</span>
    </div>
  )
}
