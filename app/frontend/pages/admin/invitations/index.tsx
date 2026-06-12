import { router } from '@inertiajs/react'
import { useState } from 'react'
import { AdminLayout } from '@/components/layouts'
import { Button, SectionLabel, StatusChip, EmptyState } from '@/components/ui'
import { INVITATION_STATUS_LABELS, formatDate } from '@/lib/labels'
import type { Invitation } from '@/types'

type Props = {
  pending: Invitation[]
  reviewed: Invitation[]
  pending_invitations_count: number
}

function PendingRow({ invitation }: { invitation: Invitation }) {
  const [processing, setProcessing] = useState<'approve' | 'reject' | null>(null)

  function act(action: 'approve' | 'reject') {
    setProcessing(action)
    router.patch(`/admin/invitations/${invitation.id}/${action}`, {}, {
      preserveScroll: true,
      onFinish: () => setProcessing(null),
    })
  }

  return (
    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-line py-4">
      <div className="min-w-0">
        <p className="text-body text-ink">@{invitation.instagram_handle}</p>
        <p className="mt-0.5 text-micro text-whisper">
          Put forward by{' '}
          {invitation.invited_by
            ? `${invitation.invited_by.full_name || `@${invitation.invited_by.instagram_handle}`}`
            : 'unknown'}
          {' · '}
          {formatDate(invitation.created_at)}
        </p>
      </div>
      <div className="flex shrink-0 gap-3">
        <Button onClick={() => act('approve')} processing={processing === 'approve'} disabled={processing !== null}>
          Approve
        </Button>
        <Button
          variant="danger"
          onClick={() => act('reject')}
          processing={processing === 'reject'}
          disabled={processing !== null}
        >
          Decline
        </Button>
      </div>
    </div>
  )
}

export default function AdminInvitations({ pending, reviewed, pending_invitations_count }: Props) {
  return (
    <AdminLayout title="Invitation requests" active="invitations" pendingCount={pending_invitations_count}>
      <h1 className="font-display text-h2 italic text-ink">Invitation requests</h1>
      <p className="mt-1 text-body-sm text-muted">
        Members put names forward; approval opens the door.
      </p>

      <section className="mt-10">
        <SectionLabel>Awaiting review</SectionLabel>
        <div className="mt-2">
          {pending.length === 0 ? (
            <EmptyState>Nothing waits for you. The list is clear.</EmptyState>
          ) : (
            pending.map((invitation) => <PendingRow key={invitation.id} invitation={invitation} />)
          )}
        </div>
      </section>

      <section className="mt-14">
        <SectionLabel>Recently reviewed</SectionLabel>
        <div className="mt-2">
          {reviewed.length === 0 ? (
            <EmptyState>No reviewed requests yet.</EmptyState>
          ) : (
            reviewed.map((invitation) => (
              <div key={invitation.id} className="flex items-center justify-between gap-4 border-b border-line py-3">
                <div>
                  <p className="text-body text-ink">@{invitation.instagram_handle}</p>
                  <p className="mt-0.5 text-micro text-whisper">
                    Via {invitation.invited_by ? `@${invitation.invited_by.instagram_handle}` : 'unknown'}
                  </p>
                </div>
                <StatusChip status={invitation.status} label={INVITATION_STATUS_LABELS[invitation.status]} />
              </div>
            ))
          )}
        </div>
      </section>
    </AdminLayout>
  )
}
