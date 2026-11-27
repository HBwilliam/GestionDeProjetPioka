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
    // Une page déjà vue se rouvre aussitôt depuis le navigateur pendant 30 s
    // (les actions de l'utilisateur la rafraîchissent quand même).
    staleTimes: { dynamic: 30, static: 180 },
  },
}

export default nextConfig
