'use client'

import { usePathname, useRouter } from 'next/navigation'
import { useEffect } from 'react'

/**
 * Charge d'avance les pages données, en entier, pour qu'un appui les affiche
 * aussitôt. Relancé à chaque changement de page : une page préchargée depuis
 * plus de 15 s (staleTimes.static) est rechargée, les autres sont gardées.
 */
export function usePrechargement(hrefs: string[]) {
  const router = useRouter()
  const chemin = usePathname()
  const cle = hrefs.join('|')

  useEffect(() => {
    // Après l'affichage de la page : le préchargement ne la ralentit pas.
    const t = setTimeout(() => {
      for (const href of cle.split('|')) if (href && href !== chemin) router.prefetch(href)
    }, 300)
    return () => clearTimeout(t)
  }, [cle, chemin, router])

  /** Au toucher (avant le clic) : rafraîchit le préchargement s'il a vieilli. */
  return (href: string) => router.prefetch(href)
}
