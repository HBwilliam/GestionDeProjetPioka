import { type ReactNode, Suspense } from 'react'
import { BarreNavigation } from '@/components/BarreNavigation'
import { NavBar } from '@/components/NavBar'
import { PleinEcran } from '@/components/PleinEcran'
import type { Actor } from '@/lib/domain/types'
import { isChef } from '@/lib/domain/types'

/**
 * Coquille commune à tous les espaces connectés. Chaque groupe de routes
 * la monte derrière sa propre garde, pour qu'aucune page ne se retrouve
 * sans navigation.
 */
export function AppShell({ user, unread, children }: { user: Actor; unread: number; children: ReactNode }) {
  return (
    <div className="min-h-[calc(100dvh-env(safe-area-inset-top))] bg-surface pb-24 text-encre">
      <Suspense fallback={null}>
        <BarreNavigation />
      </Suspense>
      <PleinEcran />
      <div aria-hidden className="bande-encoche" />
      <main className="mx-auto max-w-3xl px-4 pt-[var(--main-pt)] pb-5">{children}</main>
      <NavBar role={user.role} isChef={isChef(user)} unread={unread} />
    </div>
  )
}
