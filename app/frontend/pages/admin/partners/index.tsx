import { router } from '@inertiajs/react'
import { AdminLayout } from '@/components/layouts'
import { ButtonLink, Button, SectionLabel, StatusChip, EmptyState } from '@/components/ui'
import { formatDate } from '@/lib/labels'
import type { Invitation, PartnerAccount } from '@/types'

type Props = {
  partners: PartnerAccount[]
  invited: Invitation[]
  pending_invitations_count: number
}

export default function AdminPartners({ partners, invited, pending_invitations_count }: Props) {
  return (
    <AdminLayout title="Partners" active="partners" pendingCount={pending_invitations_count}>
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="font-display text-h2 italic text-ink">Partners</h1>
          <p className="mt-1 text-body-sm text-muted">
            {partners.length} {partners.length === 1 ? 'partner' : 'partners'}
          </p>
        </div>
        <ButtonLink href="/admin/partners/new">Invite a partner</ButtonLink>
      </div>

      <div className="mt-8">
        {partners.length === 0 ? (
          <EmptyState>No partners yet. Extend the first invitation.</EmptyState>
        ) : (
          partners.map((partner) => (
            <div key={partner.id} className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-4">
              <div className="min-w-0">
                <p className="truncate text-body text-ink">@{partner.instagram_handle}</p>
                <p className="mt-0.5 text-micro text-whisper">
                  {partner.venues_count} {partner.venues_count === 1 ? 'address' : 'addresses'}
                  {' · '}
                  {partner.weekly_granted} granted / wk · since {formatDate(partner.created_at)}
                </p>
              </div>
              <Button variant="quiet" onClick={() => router.post(`/admin/partners/${partner.id}/act_as`)}>
                Open portal
              </Button>
            </div>
          ))
        )}
      </div>

      {invited.length > 0 && (
        <section className="mt-12">
          <SectionLabel>Awaiting first login</SectionLabel>
          <div className="mt-2">
            {invited.map((invitation) => (
              <div key={invitation.id} className="flex items-center justify-between gap-4 border-b border-line py-4">
                <div className="min-w-0">
                  <p className="truncate text-body text-ink">@{invitation.instagram_handle}</p>
                  <p className="mt-0.5 text-micro text-whisper">Invited {formatDate(invitation.created_at)}</p>
                </div>
                <StatusChip status="invited" label="Invited" />
              </div>
            ))}
          </div>
          <p className="mt-4 text-micro uppercase tracking-[0.1em] text-whisper">
            They claim their access with their Instagram handle at the partner door
          </p>
        </section>
      )}
    </AdminLayout>
  )
}
