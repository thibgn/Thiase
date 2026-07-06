import type { ReactNode } from 'react'
import { Head, Link, usePage } from '@inertiajs/react'
import type { SharedProps } from '@/types'
import { Wordmark, SectionLabel, FlashBanner } from '@/components/ui'

export function AuthLayout({ title, contextLabel, children }: { title: string; contextLabel?: string; children: ReactNode }) {
  return (
    <>
      <Head title={`${title} · Thiase`} />
      <main className="mx-auto flex min-h-screen w-full max-w-[380px] flex-col px-6">
        <header className="pt-20 pb-10 text-center sm:pt-28">
          <Wordmark size="lg" />
          <div className="mx-auto mt-8 h-px w-12 bg-line-strong" />
          {contextLabel && <SectionLabel className="mt-6">{contextLabel}</SectionLabel>}
        </header>
        <FlashBanner />
        <div className="flex-1">{children}</div>
        <footer className="py-10 text-center">
          <p className="text-micro uppercase tracking-[0.1em] text-whisper">By invitation only</p>
        </footer>
      </main>
    </>
  )
}

export function MemberLayout({ title, children }: { title: string; children: ReactNode }) {
  return (
    <>
      <Head title={`${title} · Thiase`} />
      <main className="mx-auto flex min-h-screen w-full max-w-[420px] flex-col px-6">
        <header className="pt-12 pb-8 text-center">
          <Link href="/member/profile" aria-label="Thiase — your profile">
            <Wordmark size="md" />
          </Link>
          <div className="mx-auto mt-6 h-px w-12 bg-line-strong" />
        </header>
        <FlashBanner />
        <div className="flex-1 pb-12">{children}</div>
        <footer className="flex items-center justify-center gap-6 border-t border-line py-8">
          <Link href="/member/profile" className="text-micro uppercase tracking-[0.1em] text-muted hover:text-ink">
            Profile
          </Link>
          <span className="text-whisper">·</span>
          <Link href="/member/invitations/new" className="text-micro uppercase tracking-[0.1em] text-muted hover:text-ink">
            Invite
          </Link>
          <span className="text-whisper">·</span>
          <Link href="/logout" method="delete" as="button" className="text-micro uppercase tracking-[0.1em] text-danger hover:text-ink">
            Sign out
          </Link>
        </footer>
      </main>
    </>
  )
}

export function PartnerLayout({
  title,
  active,
  children,
}: {
  title: string
  active: 'overview' | 'venues'
  children: ReactNode
}) {
  const { auth, godmode } = usePage<SharedProps>().props
  const tab = (current: boolean) =>
    `pb-3 text-body-sm uppercase tracking-[0.14em] border-b transition-colors ${
      current ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'
    }`

  return (
    <>
      <Head title={`${title} · Thiase`} />
      <main className="mx-auto flex min-h-screen w-full max-w-[1040px] flex-col px-6">
        {godmode && (
          <div className="-mx-6 flex items-center justify-center gap-5 bg-gold px-6 py-2.5">
            <p className="text-micro uppercase tracking-[0.12em] text-paper">
              Godmode — acting for @{godmode.instagram_handle}
            </p>
            <Link
              href="/admin/partners/stop_acting"
              method="delete"
              as="button"
              className="text-micro uppercase tracking-[0.12em] text-paper underline decoration-paper/50 underline-offset-4 hover:decoration-paper"
            >
              Exit
            </Link>
          </div>
        )}
        <header className="flex items-end justify-between pt-10 pb-6">
          <div>
            <Link href="/partner" aria-label="Thiase partners">
              <Wordmark size="sm" />
            </Link>
            <SectionLabel className="mt-2">Partners</SectionLabel>
          </div>
          <div className="flex flex-col items-end gap-1 pb-1">
            {auth?.user && (
              <span className="text-body-sm text-muted">@{auth.user.instagram_handle}</span>
            )}
            <Link href="/logout" method="delete" as="button" className="text-micro uppercase tracking-[0.1em] text-danger hover:text-ink">
              Sign out
            </Link>
          </div>
        </header>
        <nav className="flex gap-8 border-b border-line">
          <Link href="/partner" className={tab(active === 'overview')}>
            Overview
          </Link>
          <Link href="/partner/venues" className={tab(active === 'venues')}>
            Venues
          </Link>
        </nav>
        <div className="flex-1 py-10 pb-14">
          <FlashBanner />
          {children}
        </div>
        <footer className="border-t border-line py-6 text-center">
          <p className="text-micro uppercase tracking-[0.1em] text-whisper">Thiase — partners</p>
        </footer>
      </main>
    </>
  )
}

export function AdminLayout({
  title,
  active,
  pendingCount,
  wide,
  children,
}: {
  title: string
  active: 'profiles' | 'invitations' | 'partners' | 'experiences'
  pendingCount?: number
  wide?: boolean
  children: ReactNode
}) {
  const { auth } = usePage<SharedProps>().props
  const tab = (current: boolean) =>
    `pb-3 text-body-sm uppercase tracking-[0.14em] border-b transition-colors ${
      current ? 'border-ink text-ink' : 'border-transparent text-muted hover:text-ink'
    }`

  return (
    <>
      <Head title={`${title} · Thiase`} />
      <main className={`mx-auto flex min-h-screen w-full flex-col px-6 ${wide ? 'max-w-[1400px]' : 'max-w-[1080px]'}`}>
        <header className="flex items-end justify-between pt-10 pb-6">
          <div>
            <Link href="/admin/profiles" aria-label="Thiase administration">
              <Wordmark size="sm" />
            </Link>
            <SectionLabel className="mt-2">Administration</SectionLabel>
          </div>
          <div className="flex flex-col items-end gap-1 pb-1">
            {auth?.user && (
              <span className="text-body-sm text-muted">@{auth.user.instagram_handle}</span>
            )}
            <Link href="/logout" method="delete" as="button" className="text-micro uppercase tracking-[0.1em] text-danger hover:text-ink">
              Sign out
            </Link>
          </div>
        </header>
        <nav className="flex gap-8 border-b border-line">
          <Link href="/admin/profiles" className={tab(active === 'profiles')}>
            Profiles
          </Link>
          <Link href="/admin/partners" className={tab(active === 'partners')}>
            Partners
          </Link>
          <Link href="/admin/invitations" className={tab(active === 'invitations')}>
            Requests
            {typeof pendingCount === 'number' && pendingCount > 0 && (
              <span className="ml-2 text-gold">{pendingCount}</span>
            )}
          </Link>
          <Link href="/admin/experiences" className={tab(active === 'experiences')}>
            Experiences
          </Link>
        </nav>
        <div className="flex-1 py-8">
          <FlashBanner />
          {children}
        </div>
        <footer className="border-t border-line py-6 text-center">
          <p className="text-micro uppercase tracking-[0.1em] text-whisper">Thiase — internal</p>
        </footer>
      </main>
    </>
  )
}
