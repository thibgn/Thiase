import { Link, useForm } from '@inertiajs/react'
import { MemberLayout } from '@/components/layouts'
import { Button, InputField, SectionLabel } from '@/components/ui'
import type { Quota } from '@/types'

type Props = {
  quota: Quota
}

export default function MemberInvite({ quota }: Props) {
  const form = useForm({ instagram_handle: '' })
  const exhausted = quota.remaining <= 0

  function submit(e: React.FormEvent) {
    e.preventDefault()
    form.post('/member/invitations')
  }

  return (
    <MemberLayout title="Put someone forward">
      <div className="text-center">
        <SectionLabel>Inner circle</SectionLabel>
        <h1 className="mt-3 font-display text-h2 italic text-ink">Put someone forward</h1>
        <p className="mx-auto mt-4 max-w-[300px] text-body italic text-muted">
          Name a person you would vouch for. The circle reviews every introduction.
        </p>
      </div>

      <div className="mt-10 rounded-lg bg-mist px-6 py-5 text-center">
        <p className="text-body-sm text-muted">
          {exhausted ? (
            <>Your invitations for this week are spoken for. They renew on Monday.</>
          ) : (
            <>
              {quota.remaining} of {quota.weekly} invitation{quota.weekly > 1 ? 's' : ''} remaining this week
            </>
          )}
        </p>
      </div>

      <form onSubmit={submit} className="mt-10 space-y-7">
        <InputField
          label="Their Instagram handle"
          placeholder="@theirhandle"
          autoCapitalize="none"
          autoCorrect="off"
          value={form.data.instagram_handle}
          onChange={(e) => form.setData('instagram_handle', e.target.value)}
          error={form.errors.instagram_handle}
          disabled={exhausted}
        />
        <Button type="submit" full processing={form.processing} disabled={exhausted}>
          Submit for review
        </Button>
      </form>

      <div className="mt-12 text-center">
        <Link href="/member/profile" className="text-micro uppercase tracking-[0.1em] text-whisper hover:text-muted">
          Back to profile
        </Link>
      </div>
    </MemberLayout>
  )
}
