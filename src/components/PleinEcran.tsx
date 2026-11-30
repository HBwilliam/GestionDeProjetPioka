'use client'

import { useEffect } from 'react'

/** L'appli tourne-t-elle installée (icône sur l'écran d'accueil), et non dans un onglet ? */
export function estInstallee(): boolean {
  return (
    ['fullscreen', 'standalone', 'minimal-ui'].some((m) => matchMedia(`(display-mode: ${m})`).matches) ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

/**
 * Appli installée :
 * - marque <html class="appli"> (les en-têtes collent au bord haut, sans marge
 *   qui saute au défilement) ;
 * - le manifeste demande le plein écran ; si le téléphone l'ouvre quand même
 *   avec la barre d'état, on la masque au premier appui.
 * Dans un simple onglet du navigateur, on ne touche à rien.
 */
export function PleinEcran() {
  useEffect(() => {
    if (!estInstallee()) return
    const html = document.documentElement
    html.classList.add('appli')
    if (matchMedia('(display-mode: fullscreen)').matches || !html.requestFullscreen) return
    const passer = () => {
      if (document.fullscreenElement) return
      html.requestFullscreen({ navigationUI: 'hide' }).catch(() => undefined)
    }
    document.addEventListener('pointerup', passer)
    return () => document.removeEventListener('pointerup', passer)
  }, [])
  return null
}
