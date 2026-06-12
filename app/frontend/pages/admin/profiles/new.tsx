import { Link, useForm } from '@inertiajs/react'
import { AdminLayout } from '@/components/layouts'
import { Button, InputField, SelectField, TextAreaField } from '@/components/ui'
import type { Rank } from '@/types'

type Props = {
  ranks: Rank[]
}

export default function AdminNewProfile({ ranks }: Props) {
  const form = useForm({
    instagram_handle: '',
    full_name: '',
    rank_id: ranks[0] ? String(ranks[0].id) : '',
    admin_notes: '',
  })

  function submit(e: React.FormEvent) {
    e.preventDefault()
    form.post('/admin/profiles')
  }

  return (
    <AdminLayout title="Extend an invitation" active="profiles">
      <div className="mx-auto w-full max-w-[480px]">
        <h1 className="font-display text-h2 italic text-ink">Extend an invitation</h1>
        <p className="mt-2 text-body-sm text-muted">
          The invited person claims their profile with this Instagram handle.
        </p>

        <form onSubmit={submit} className="mt-10 space-y-7">
          <InputField
            label="Instagram handle"
            placeholder="@theirhandle"
            autoCapitalize="none"
            autoCorrect="off"
            value={form.data.instagram_handle}
            onChange={(e) => form.setData('instagram_handle', e.target.value)}
            error={form.errors.instagram_handle}
          />
          <InputField
            label="Full name — optional"
            value={form.data.full_name}
            onChange={(e) => form.setData('full_name', e.target.value)}
            error={form.errors.full_name}
          />
          <SelectField
            label="Circle"
            value={form.data.rank_id}
            onChange={(e) => form.setData('rank_id', e.target.value)}
            error={form.errors.rank_id}
          >
            {ranks.map((r) => (
              <option key={r.id} value={String(r.id)}>
                {r.name}
              </option>
            ))}
          </SelectField>
          <TextAreaField
            label="Notes — internal"
            value={form.data.admin_notes}
            onChange={(e) => form.setData('admin_notes', e.target.value)}
            error={form.errors.admin_notes}
          />
          <div className="flex items-center gap-6 pt-2">
            <Button type="submit" processing={form.processing}>
              Extend invitation
            </Button>
            <Link href="/admin/profiles" className="text-micro uppercase tracking-[0.1em] text-muted hover:text-ink">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </AdminLayout>
  )
}
