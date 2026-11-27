'use client'

import { usePathname, useSearchParams } from 'next/navigation'
import { useEffect, useRef, useState } from 'react'

/**
 * Un trait orange en haut de l'écran quand une page met du temps à venir :
 * la page en cours reste affichée, rien ne clignote. Une page déjà chargée
 * d'avance s'affiche avant que le trait n'ait le temps d'apparaître.
 */
export function BarreNavigation() {
  const chemin = usePathname()
  const recherche = useSearchParams()
  const [etat, setEtat] = useState<'repos' | 'charge' | 'fin'>('repos')
  const minuteur = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    const surClic = (e: MouseEvent) => {
      // Pas de test sur defaultPrevented : les <Link> de Next l'activent toujours.
      if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const a = (e.target as Element | null)?.closest?.('a')
      if (!a || a.target || a.hasAttribute('download')) return
      const url = new URL(a.href, location.href)
      if (url.origin !== location.origin) return
      if (url.pathname === location.pathname && url.search === location.search) return
      if (minuteur.current) clearTimeout(minuteur.current)
      // Rien pendant 120 ms : une page préchargée sera déjà là.
      minuteur.current = setTimeout(() => setEtat('charge'), 120)
    }
    document.addEventListener('click', surClic, true)
    return () => document.removeEventListener('click', surClic, true)
  }, [])

  // La nouvelle page est là : le trait finit sa course et s'efface.
  useEffect(() => {
    if (minuteur.current) clearTimeout(minuteur.current)
    minuteur.current = null
    setEtat((e) => (e === 'charge' ? 'fin' : 'repos'))
    const t = setTimeout(() => setEtat('repos'), 350)
    return () => clearTimeout(t)
  }, [chemin, recherche])

  // Garde-fou : une navigation annulée n'allume pas le trait pour toujours.
  useEffect(() => {
    if (etat !== 'charge') return
    const t = setTimeout(() => setEtat('repos'), 10_000)
    return () => clearTimeout(t)
  }, [etat])

  return (
    <div
      aria-hidden
      className="pointer-events-none fixed inset-x-0 top-0 z-50 h-[3px] pt-[env(safe-area-inset-top)] box-content"
    >
      <div
        className={`h-full origin-left bg-accent ${
          etat === 'charge'
            ? 'scale-x-[0.8] opacity-100 transition-transform duration-[2500ms] ease-out'
            : etat === 'fin'
              ? 'scale-x-100 opacity-0 transition-[transform,opacity] duration-300'
              : 'scale-x-0 opacity-0'
        }`}
      />
    </div>
  )
}
