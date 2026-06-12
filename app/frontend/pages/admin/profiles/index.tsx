import { Link, router } from '@inertiajs/react'
import { AdminLayout } from '@/components/layouts'
import { ButtonLink, SectionLabel, StatusChip, EmptyState } from '@/components/ui'
import { PROFILE_STATUS_LABELS, formatDate } from '@/lib/labels'
import type { Profile, Rank } from '@/types'

type Props = {
  profiles: Profile[]
  ranks: Rank[]
  statuses: string[]
  filters: { status: string | null; rank_id: string | null }
  pending_invitations_count: number
}

const filterSelectClasses =
  'border-0 border-b border-line bg-transparent py-1 pl-0 pr-7 font-serif text-body-sm text-ink focus:border-ink focus:ring-0'

export default function AdminProfiles({ profiles, ranks, statuses, filters, pending_invitations_count }: Props) {
  function applyFilters(next: { status?: string; rank_id?: string }) {
    const params = {
      status: next.status ?? filters.status ?? '',
      rank_id: next.rank_id ?? filters.rank_id ?? '',
    }
    router.get(
      '/admin/profiles',
      Object.fromEntries(Object.entries(params).filter(([, v]) => v !== '')),
      { preserveState: true, preserveScroll: true },
    )
  }

  return (
    <AdminLayout title="Profiles" active="profiles" pendingCount={pending_invitations_count}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-h2 italic text-ink">Profiles</h1>
          <p className="mt-1 text-body-sm text-muted">
            {profiles.length} {profiles.length === 1 ? 'profile' : 'profiles'}
          </p>
        </div>
        <ButtonLink href="/admin/profiles/new">Extend an invitation</ButtonLink>
      </div>

      <div className="mt-8 flex flex-wrap items-end gap-8 border-b border-line pb-6">
        <label className="block">
          <SectionLabel>Status</SectionLabel>
          <select
            className={`mt-1 ${filterSelectClasses}`}
            value={filters.status ?? ''}
            onChange={(e) => applyFilters({ status: e.target.value })}
          >
            <option value="">All</option>
            {statuses.map((s) => (
              <option key={s} value={s}>
                {PROFILE_STATUS_LABELS[s] ?? s}
              </option>
            ))}
          </select>
        </label>
        <label className="block">
          <SectionLabel>Circle</SectionLabel>
          <select
            className={`mt-1 ${filterSelectClasses}`}
            value={filters.rank_id ?? ''}
            onChange={(e) => applyFilters({ rank_id: e.target.value })}
          >
            <option value="">All</option>
            {ranks.map((r) => (
              <option key={r.id} value={String(r.id)}>
                {r.name}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="mt-2">
        {profiles.length === 0 ? (
          <EmptyState>No profiles match these filters.</EmptyState>
        ) : (
          profiles.map((profile) => (
            <Link
              key={profile.id}
              href={`/admin/profiles/${profile.id}`}
              className="group flex items-center justify-between gap-4 border-b border-line py-4 transition-colors hover:bg-mist sm:px-3 sm:-mx-3"
            >
              <div className="min-w-0">
                <p className="truncate text-body text-ink">
                  @{profile.instagram_handle}
                  {profile.full_name && <span className="text-muted"> — {profile.full_name}</span>}
                </p>
                <p className="mt-0.5 text-micro text-whisper">
                  {profile.rank ? profile.rank.name : 'No circle'} · since {formatDate(profile.created_at)}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-3">
                <StatusChip status={profile.status} label={PROFILE_STATUS_LABELS[profile.status]} />
                <span aria-hidden className="text-whisper transition-colors group-hover:text-ink">→</span>
              </div>
            </Link>
          ))
        )}
      </div>
    </AdminLayout>
  )
}
