'use client'

import { type ReactNode, useEffect, useRef } from 'react'

/**
 * L'en-tête collé en haut de l'écran : le contenu défile dessous. Sa hauteur
 * est publiée dans --entete-h, pour que ce qui se colle juste en dessous
 * (les onglets d'un CAP) sache où s'arrêter.
 */
export function EnTeteFixe({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLElement>(null)

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const racine = document.documentElement
    const publier = () => racine.style.setProperty('--entete-h', `${el.offsetHeight}px`)
    publier()
    const obs = new ResizeObserver(publier)
    obs.observe(el)
    return () => {
      obs.disconnect()
      racine.style.removeProperty('--entete-h')
    }
  }, [])

  return (
    <header ref={ref} className={`entete-fixe ${className}`}>
      {children}
    </header>
  )
}
