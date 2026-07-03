import { useState } from 'react'
import { useForm } from '@inertiajs/react'
import { PartnerLayout } from '@/components/layouts'
import { Button, InputField, SelectField, SectionLabel, Divider, EmptyState } from '@/components/ui'
import { VenueRow } from '@/components/partner'
import { CITY_LABELS, VENUE_KIND_LABELS } from '@/lib/labels'
import type { Venue } from '@/types'

type Props = {
  venues: Venue[]
  cities: string[]
  kinds: string[]
}

function AddVenueModal({ cities, kinds, onClose }: { cities: string[]; kinds: string[]; onClose: () => void }) {
  const form = useForm({ name: '', city: cities[0] ?? '', kind: kinds[0] ?? '' })

  function submit(e: React.FormEvent) {
    e.preventDefault()
    form.post('/partner/venues')
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-ink/35 p-6"
      onClick={onClose}
    >
      <div
        role="dialog"
        aria-label="New address"
        className="w-full max-w-[420px] rounded-lg bg-paper px-8 pb-8 pt-9 shadow-[0_18px_60px_rgba(12,11,9,0.18)]"
        onClick={(e) => e.stopPropagation()}
      >
        <SectionLabel>New address</SectionLabel>
        <form onSubmit={submit} className="mt-6 space-y-6">
          <InputField
            label="Name"
            placeholder="Maison …"
            autoFocus
            value={form.data.name}
            onChange={(e) => form.setData('name', e.target.value)}
            error={form.errors.name}
          />
          <SelectField
            label="City"
            value={form.data.city}
            onChange={(e) => form.setData('city', e.target.value)}
            error={form.errors.city}
          >
            {cities.map((key) => (
              <option key={key} value={key}>
                {CITY_LABELS[key] ?? key}
              </option>
            ))}
          </SelectField>
          <SelectField
            label="Type of venue"
            value={form.data.kind}
            onChange={(e) => form.setData('kind', e.target.value)}
            error={form.errors.kind}
          >
            {kinds.map((key) => (
              <option key={key} value={key}>
                {VENUE_KIND_LABELS[key] ?? key}
              </option>
            ))}
          </SelectField>
          <div className="flex justify-end gap-3 pt-1">
            <Button type="button" variant="quiet" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" processing={form.processing}>
              Add venue
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default function Venues({ venues, cities, kinds }: Props) {
  const [modalOpen, setModalOpen] = useState(false)

  return (
    <PartnerLayout title="Venues" active="venues">
      <div className="flex items-baseline justify-between gap-4">
        <SectionLabel>Your addresses</SectionLabel>
        <Button variant="quiet" onClick={() => setModalOpen(true)}>
          Add venue
        </Button>
      </div>
      {venues.length === 0 ? (
        <div className="mt-6">
          <EmptyState>No addresses yet. Add the first one.</EmptyState>
        </div>
      ) : (
        <>
          <Divider className="mt-6 mb-2" />
          {venues.map((venue) => (
            <VenueRow key={venue.id} venue={venue} />
          ))}
        </>
      )}
      {modalOpen && <AddVenueModal cities={cities} kinds={kinds} onClose={() => setModalOpen(false)} />}
    </PartnerLayout>
  )
}
