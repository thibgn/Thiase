import { useEffect, useState } from 'react'
import { Link, router } from '@inertiajs/react'
import { PartnerLayout } from '@/components/layouts'
import { Button, ChoiceRow, SectionLabel, Divider, EmptyState } from '@/components/ui'
import { venueMeta } from '@/components/partner'
import {
  TIME_SLOT_LABELS,
  OFFER_LABELS,
  DESIRED_PROFILE_LABELS,
  DAY_LABELS,
  VENUE_STATUS_LABELS,
  formatExperienceDate,
} from '@/lib/labels'
import type { Venue, GrantedExperience, TimeSlot, OfferKey, DesiredProfileKey, DayKey } from '@/types'

type GuestRow = { full_name: string | null; instagram_handle: string; rank: string | null }
type UpcomingGroup = { date: string; time_slot: TimeSlot; accepted: GuestRow[]; pending_count: number }
type AttendedRow = GuestRow & { date: string; time_slot: TimeSlot; checked_in_at: string }
type GuestList = { upcoming: UpcomingGroup[]; attended: AttendedRow[] }

const TIME_SLOTS = Object.keys(TIME_SLOT_LABELS) as TimeSlot[]
const OFFER_KEYS = Object.keys(OFFER_LABELS) as OfferKey[]
const PROFILE_KEYS = Object.keys(DESIRED_PROFILE_LABELS) as DesiredProfileKey[]
const DAY_KEYS = Object.keys(DAY_LABELS) as DayKey[]

type Props = {
  venue: Venue & { experiences: GrantedExperience[] }
  expanded_experience_id: number | null
  guests: GuestList
}

function guestTime(iso: string): string {
  return new Date(iso).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })
}

function GuestName({ guest }: { guest: GuestRow }) {
  return (
    <span className="min-w-0">
      <span className="text-body text-ink">{guest.full_name || `@${guest.instagram_handle}`}</span>{' '}
      <span className="text-micro text-whisper">@{guest.instagram_handle}</span>
      {guest.rank && <span className="ml-2 text-micro uppercase tracking-[0.1em] text-gold">{guest.rank}</span>}
    </span>
  )
}

function GuestList({ guests }: { guests: GuestList }) {
  const { upcoming, attended } = guests
  if (upcoming.length === 0 && attended.length === 0) {
    return (
      <div className="mt-5">
        <EmptyState>No one is expected yet. Thiase seats guests as invitations are accepted.</EmptyState>
      </div>
    )
  }

  return (
    <div className="mt-6 space-y-8">
      {upcoming.length > 0 && (
        <div>
          <p className="text-label uppercase tracking-[0.18em] text-muted">Expected</p>
          <div className="mt-3 space-y-6">
            {upcoming.map((group) => (
              <div key={`${group.date}-${group.time_slot}`}>
                <div className="flex items-baseline justify-between gap-4 border-b border-line pb-2">
                  <span className="text-body-sm text-ink">{formatExperienceDate(group.date)}</span>
                  <span className="text-micro uppercase tracking-[0.14em] text-muted">
                    {TIME_SLOT_LABELS[group.time_slot]} · {group.accepted.length}
                    {group.pending_count > 0 ? ` · ${group.pending_count} invited` : ''}
                  </span>
                </div>
                {group.accepted.length === 0 ? (
                  <p className="py-2.5 text-body-sm italic text-whisper">
                    {group.pending_count > 0 ? 'Invitations still out.' : 'No one yet.'}
                  </p>
                ) : (
                  group.accepted.map((guest) => (
                    <div
                      key={guest.instagram_handle}
                      className="flex items-baseline justify-between gap-3 border-b border-line-faint py-2.5"
                    >
                      <GuestName guest={guest} />
                    </div>
                  ))
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {attended.length > 0 && (
        <div>
          <p className="text-label uppercase tracking-[0.18em] text-muted">Came</p>
          <div className="mt-3">
            {attended.map((guest, i) => (
              <div
                key={`${guest.instagram_handle}-${guest.date}-${i}`}
                className="flex items-baseline justify-between gap-3 border-b border-line-faint py-2.5"
              >
                <GuestName guest={guest} />
                <span className="flex-none text-micro text-whisper">
                  {formatExperienceDate(guest.date)} · {guestTime(guest.checked_in_at)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function weeklyGranted(exp: GrantedExperience): number {
  return DAY_KEYS.reduce((total, day) => total + (exp.people_per_day[day] ?? 0), 0)
}

function recapLine(exp: GrantedExperience): string {
  const activeDays = DAY_KEYS.filter((day) => (exp.people_per_day[day] ?? 0) > 0).map((day) => DAY_LABELS[day])
  const granted = weeklyGranted(exp)
  const days = activeDays.length > 0 ? activeDays.join(' · ') : 'No days yet'
  return granted > 0 ? `${days} — ${granted} people / week` : days
}

function ExperienceCard({
  exp,
  takenSlots,
  open,
  onToggleOpen,
  onChange,
  onRemove,
}: {
  exp: GrantedExperience
  takenSlots: TimeSlot[]
  open: boolean
  onToggleOpen: () => void
  onChange: (next: GrantedExperience) => void
  onRemove: () => void
}) {
  function setDay(day: DayKey, count: number) {
    onChange({ ...exp, people_per_day: { ...exp.people_per_day, [day]: Math.max(0, count) } })
  }

  function toggleOffer(key: OfferKey) {
    onChange({ ...exp, offers: { ...exp.offers, [key]: !exp.offers[key] } })
  }

  function toggleProfile(key: DesiredProfileKey) {
    const next = exp.desired_profiles.includes(key)
      ? exp.desired_profiles.filter((k) => k !== key)
      : [...exp.desired_profiles, key]
    onChange({ ...exp, desired_profiles: next })
  }

  return (
    <div className="mt-5 rounded-lg bg-mist px-6 py-5 pb-6">
      <div className="flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={onToggleOpen}
          aria-expanded={open}
          className="flex min-w-0 flex-1 cursor-pointer flex-col items-start gap-1.5 text-left"
        >
          <span className="font-display text-[22px] italic tracking-[0.02em] text-ink">
            {TIME_SLOT_LABELS[exp.time_slot]}
          </span>
          <span className="text-micro uppercase tracking-[0.14em] text-muted">{recapLine(exp)}</span>
        </button>
        <button
          type="button"
          onClick={onToggleOpen}
          aria-label="Toggle details"
          className={`cursor-pointer px-1.5 py-1 text-[18px] leading-none text-muted transition-transform duration-200 hover:text-ink ${
            open ? 'rotate-180' : ''
          }`}
        >
          ▾
        </button>
      </div>

      {open && (
        <div>
          <p className="mt-7 text-label uppercase text-muted">People per day</p>
          <div className="mt-3 flex max-w-[420px] gap-2">
            {DAY_KEYS.map((day) => {
              const count = exp.people_per_day[day] ?? 0
              const active = count > 0
              return (
                <div key={day} className="flex min-w-[34px] max-w-[52px] flex-1 flex-col items-center gap-1.5">
                  <span className="text-[9px] uppercase tracking-[0.12em] text-muted">{DAY_LABELS[day]}</span>
                  <button
                    type="button"
                    onClick={() => setDay(day, active ? 0 : 2)}
                    aria-pressed={active}
                    className={`flex h-10 w-full cursor-pointer items-center justify-center rounded-sm border text-[15px] transition-colors duration-200 ${
                      active ? 'border-gold bg-paper text-ink' : 'border-line bg-transparent text-whisper hover:border-muted'
                    }`}
                  >
                    {active ? count : '—'}
                  </button>
                  <div className="flex h-5 items-center justify-center gap-0.5">
                    {active && (
                      <>
                        <button
                          type="button"
                          onClick={() => setDay(day, count - 1)}
                          aria-label="Fewer people"
                          className="h-5 w-[18px] cursor-pointer text-[15px] leading-none text-muted hover:text-ink"
                        >
                          −
                        </button>
                        <button
                          type="button"
                          onClick={() => setDay(day, count + 1)}
                          aria-label="More people"
                          className="h-5 w-[18px] cursor-pointer text-[15px] leading-none text-muted hover:text-ink"
                        >
                          +
                        </button>
                      </>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
          <p className="mt-1.5 text-micro uppercase tracking-[0.1em] text-whisper">
            Tap a day to grant it · − / + sets how many people you need
          </p>

          <p className="mt-8 text-label uppercase text-muted">Time slot</p>
          <div className="mt-3 flex flex-wrap gap-2">
            {TIME_SLOTS.map((slot) => {
              const selected = exp.time_slot === slot
              const taken = !selected && takenSlots.includes(slot)
              return (
                <button
                  key={slot}
                  type="button"
                  onClick={() => onChange({ ...exp, time_slot: slot })}
                  disabled={taken}
                  className={`rounded-sm border px-4 py-[9px] text-[11px] uppercase tracking-[0.12em] transition-colors duration-200 ${
                    selected
                      ? 'border-gold bg-gold text-paper'
                      : taken
                        ? 'pointer-events-none border-line bg-transparent text-whisper'
                        : 'cursor-pointer border-line-strong bg-transparent text-muted hover:border-muted'
                  }`}
                >
                  {TIME_SLOT_LABELS[slot]}
                </button>
              )
            })}
          </div>

          <div className="mt-8 grid grid-cols-[repeat(auto-fit,minmax(250px,1fr))] gap-x-12 gap-y-2.5">
            <div>
              <p className="text-label uppercase text-muted">Included</p>
              <div className="mt-1">
                {OFFER_KEYS.map((key) => (
                  <ChoiceRow
                    key={key}
                    tone="gold"
                    label={OFFER_LABELS[key].label}
                    hint={OFFER_LABELS[key].hint}
                    selected={!!exp.offers[key]}
                    onToggle={() => toggleOffer(key)}
                  />
                ))}
              </div>
            </div>
            <div>
              <p className="text-label uppercase text-muted">Profiles desired</p>
              <div className="mt-1">
                {PROFILE_KEYS.map((key) => (
                  <ChoiceRow
                    key={key}
                    tone="gold"
                    label={DESIRED_PROFILE_LABELS[key].label}
                    hint={DESIRED_PROFILE_LABELS[key].hint}
                    selected={exp.desired_profiles.includes(key)}
                    onToggle={() => toggleProfile(key)}
                  />
                ))}
              </div>
            </div>
          </div>

          <div className="mt-7 flex justify-end">
            <button
              type="button"
              onClick={onRemove}
              className="cursor-pointer text-micro uppercase tracking-[0.12em] text-whisper transition-colors duration-200 hover:text-danger"
            >
              Remove experience
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

function StatusToggle({ status, venueId }: { status: string; venueId: number }) {
  const active = status === 'active'
  return (
    <div className="flex items-center gap-3.5">
      <div className="flex flex-col items-end">
        <span className="text-label uppercase tracking-[0.14em] text-ink">
          {VENUE_STATUS_LABELS[status] ?? status}
        </span>
        <span className="text-micro uppercase tracking-[0.12em] text-whisper">
          {active ? 'Granting invitations' : 'Not granting'}
        </span>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={active}
        aria-label={active ? 'Pause this address' : 'Resume granting'}
        onClick={() => router.patch(`/partner/venues/${venueId}/toggle_status`, {}, { preserveScroll: true })}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border transition-colors duration-300 ease-out ${
          active ? 'border-gold bg-gold/90' : 'border-line-strong bg-mist'
        }`}
      >
        <span
          className={`inline-block h-4 w-4 rounded-full bg-paper shadow-[0_1px_2px_rgba(12,11,9,0.25)] transition-transform duration-300 ease-out ${
            active ? 'translate-x-[22px]' : 'translate-x-[3px]'
          }`}
        />
      </button>
    </div>
  )
}

export default function VenueDetail({ venue, expanded_experience_id, guests }: Props) {
  const [experiences, setExperiences] = useState<GrantedExperience[]>(venue.experiences)
  const [expanded, setExpanded] = useState<Record<number, boolean>>({})
  const [saving, setSaving] = useState(false)

  // Server actions (add / remove / save) navigate back here with fresh props.
  useEffect(() => {
    setExperiences(venue.experiences)
  }, [venue])

  useEffect(() => {
    if (expanded_experience_id != null) {
      setExpanded((prev) => ({ ...prev, [expanded_experience_id]: true }))
    }
  }, [expanded_experience_id])

  const allSlotsTaken = experiences.length >= TIME_SLOTS.length

  function updateExperience(next: GrantedExperience) {
    setExperiences((prev) => prev.map((exp) => (exp.id === next.id ? next : exp)))
  }

  function addExperience() {
    router.post(`/partner/venues/${venue.id}/experiences`, {}, { preserveScroll: true })
  }

  function removeExperience(id: number) {
    router.delete(`/partner/venues/${venue.id}/experiences/${id}`, { preserveScroll: true })
  }

  function save() {
    router.patch(
      `/partner/venues/${venue.id}`,
      { experiences },
      {
        preserveScroll: true,
        onStart: () => setSaving(true),
        onFinish: () => setSaving(false),
      },
    )
  }

  return (
    <PartnerLayout title={venue.name} active="venues">
      <Link href="/partner/venues" className="text-micro uppercase tracking-[0.14em] text-muted transition-colors hover:text-ink">
        ← Venues
      </Link>
      <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="font-display text-[clamp(26px,4vw,34px)] italic leading-[1.1] tracking-[0.02em] text-ink">
            {venue.name}
          </h1>
          <p className="mt-2 text-micro uppercase tracking-[0.14em] text-muted">{venueMeta(venue)}</p>
        </div>
        <StatusToggle status={venue.status} venueId={venue.id} />
      </div>
      <Divider className="mt-7" />

      <div className="mt-9 flex items-baseline justify-between gap-4">
        <SectionLabel>Granted experiences</SectionLabel>
        <Button variant="quiet" onClick={addExperience} disabled={allSlotsTaken}>
          Add experience
        </Button>
      </div>

      {experiences.length === 0 && (
        <div className="mt-5">
          <EmptyState>No experiences granted yet. Add the first one.</EmptyState>
        </div>
      )}

      {experiences.map((exp) => (
        <ExperienceCard
          key={exp.id}
          exp={exp}
          takenSlots={experiences.filter((other) => other.id !== exp.id).map((other) => other.time_slot)}
          open={!!expanded[exp.id]}
          onToggleOpen={() => setExpanded((prev) => ({ ...prev, [exp.id]: !prev[exp.id] }))}
          onChange={updateExperience}
          onRemove={() => removeExperience(exp.id)}
        />
      ))}

      <div className="mt-9 flex justify-end">
        <Button onClick={save} processing={saving} className="px-8">
          Save changes
        </Button>
      </div>

      <div className="mt-14 border-t border-line pt-9">
        <SectionLabel>Who is coming</SectionLabel>
        <GuestList guests={guests} />
      </div>
    </PartnerLayout>
  )
}
