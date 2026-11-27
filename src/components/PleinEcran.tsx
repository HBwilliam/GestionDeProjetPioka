'use client'

import { useEffect } from 'react'

/**
 * Appli installée : le manifeste demande le plein écran. Si le téléphone
 * l'ouvre quand même avec la barre d'état (installation ancienne, raccourci,
 * navigateur qui ignore « fullscreen »), on la masque au premier appui.
 * Dans un simple onglet du navigateur, on ne touche à rien.
 */
export function PleinEcran() {
  useEffect(() => {
    const installee = ['standalone', 'minimal-ui'].some((m) => matchMedia(`(display-mode: ${m})`).matches)
    if (!installee || matchMedia('(display-mode: fullscreen)').matches) return
    const el = document.documentElement
    if (!el.requestFullscreen) return
    const passer = () => {
      if (document.fullscreenElement) return
      el.requestFullscreen({ navigationUI: 'hide' }).catch(() => undefined)
    }
    document.addEventListener('pointerup', passer)
    return () => document.removeEventListener('pointerup', passer)
  }, [])
  return null
}
