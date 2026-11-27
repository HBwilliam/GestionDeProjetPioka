'use client'

import { useEffect } from 'react'

/** Le temps de cette page, l'écran ne défile pas : seul son contenu bouge (la route du parcours). */
export function PageFixe() {
  useEffect(() => {
    const html = document.documentElement
    window.scrollTo(0, 0)
    html.classList.add('page-fixe')
    return () => html.classList.remove('page-fixe')
  }, [])
  return null
}
