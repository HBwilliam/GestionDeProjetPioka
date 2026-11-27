'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { usePrechargement } from '@/lib/ui/prechargement'

const ONGLETS = [
  { label: 'Tâches', chemin: '', aussi: ['/tache/', '/taches'] },
  { label: 'Rôles', chemin: '/roles', aussi: [] },
  { label: 'Billets', chemin: '/billets', aussi: [] },
  { label: 'Classement', chemin: '/classement', aussi: [] },
]

/**
 * Onglets d'un CAP, collés en haut de l'écran pendant qu'on fait défiler :
 * on sait toujours dans quelle partie du CAP on se trouve.
 */
export function OngletsProjet({ projectId }: { projectId: string }) {
  const chemin = usePathname()
  const racine = `/cap/${projectId}`
  const precharger = usePrechargement(ONGLETS.map((o) => racine + o.chemin))

  const actif = (o: (typeof ONGLETS)[number]) =>
    o.chemin === ''
      ? chemin === racine || o.aussi.some((a) => chemin.startsWith(racine + a))
      : chemin.startsWith(racine + o.chemin)

  return (
    <nav
      aria-label="Parties du CAP"
      className="sticky top-[calc(env(safe-area-inset-top)+var(--entete-h,0px))] z-[14] -mx-4 -mt-2 border-b border-trait bg-surface px-4"
    >
      <ul className="flex">
        {ONGLETS.map((o) => {
          const on = actif(o)
          return (
            <li key={o.label} className="flex-1">
              <Link
                href={racine + o.chemin}
                prefetch
                onPointerDown={() => precharger(racine + o.chemin)}
                aria-current={on ? 'page' : undefined}
                className={`panneau relative block py-3 text-center text-[11px] transition-colors ${
                  on ? 'text-accent' : 'text-encre-douce hover:text-encre'
                }`}
              >
                {o.label}
                <span
                  aria-hidden
                  className={`absolute inset-x-3 bottom-0 h-0.5 rounded-full transition-colors ${
                    on ? 'bg-accent' : 'bg-transparent'
                  }`}
                />
              </Link>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}
