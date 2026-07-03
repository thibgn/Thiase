import { Link, useForm } from '@inertiajs/react'
import { AdminLayout } from '@/components/layouts'
import { Button, InputField } from '@/components/ui'

export default function AdminNewPartner() {
  const form = useForm({ instagram_handle: '' })

  function submit(e: React.FormEvent) {
    e.preventDefault()
    form.post('/admin/partners')
  }

  return (
    <AdminLayout title="Invite a partner" active="partners">
      <div className="mx-auto w-full max-w-[480px]">
        <h1 className="font-display text-h2 italic text-ink">Invite a partner</h1>
        <p className="mt-2 text-body-sm text-muted">
          The partner claims their access with this Instagram handle on their first login, then adds their addresses.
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
          <div className="flex items-center gap-6 pt-2">
            <Button type="submit" processing={form.processing}>
              Extend invitation
            </Button>
            <Link href="/admin/partners" className="text-micro uppercase tracking-[0.1em] text-muted hover:text-ink">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </AdminLayout>
  )
}
