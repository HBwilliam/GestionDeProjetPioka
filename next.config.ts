// next.config.ts
import type { NextConfig } from 'next'

const nextConfig: NextConfig = {
  output: 'standalone',
  // Le badge d'outils de dev de Next se superpose à la barre de navigation
  // du site, qui est en bas d'écran.
  devIndicators: false,
  // Métadonnées toujours dans le <head>, jamais diffusées dans le <body> : Chrome
  // n'y trouverait pas le manifeste, et l'appli ne serait pas installable.
  htmlLimitedBots: /.*/,
  serverExternalPackages: ['@prisma/client', '@node-rs/argon2', 'sharp'],
  experimental: {
    serverActions: { bodySizeLimit: '30mb' },
    // Pas de page « vue » resservie telle quelle (dynamic : 0). Les onglets
    // préchargés (barre du bas, onglets d'un CAP) restent bons 15 s, et sont
    // rechargés à chaque changement de page : un appui les affiche aussitôt,
    // avec des données d'il y a quelques secondes au plus.
    staleTimes: { dynamic: 0, static: 15 },
  },
}

export default nextConfig
