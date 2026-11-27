import type { MetadataRoute } from 'next'

/**
 * Installée depuis Chrome (« Ajouter à l'écran d'accueil »), l'appli s'ouvre
 * en plein écran : ni barre d'adresse, ni barre d'état du téléphone.
 */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Notre CAP',
    short_name: 'Notre CAP',
    description: 'Le projet de la caravane Pionniers-Caravelles : tâches, rôles, points et badges.',
    id: '/',
    start_url: '/accueil',
    scope: '/',
    display: 'fullscreen',
    // Repli si le plein écran n'est pas disponible : sans barre d'adresse.
    display_override: ['fullscreen', 'standalone'],
    orientation: 'portrait',
    background_color: '#f4f7fa',
    theme_color: '#003a5d',
    lang: 'fr',
    icons: [
      { src: '/icone-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icone-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icone-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
