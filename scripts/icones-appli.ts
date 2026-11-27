import sharp from 'sharp'
import { PICTOS } from '../src/components/sgdf/pictos'
const out = 'public/'
const p = (PICTOS as Record<string, { viewBox: string; svg: string }>)['tente']
const [, , w, h] = p.viewBox.split(' ').map(Number)
async function main() {
for (const [nom, taille, marge] of [['icone-192.png', 192, 0.22], ['icone-512.png', 512, 0.22], ['icone-maskable-512.png', 512, 0.3], ['apple-touch-icon.png', 180, 0.2]] as const) {
  const inner = taille * (1 - 2 * marge)
  const s = inner / Math.max(w, h)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${taille}" height="${taille}">
    <rect width="100%" height="100%" fill="#003a5d"/>
    <g transform="translate(${(taille - w * s) / 2} ${(taille - h * s) / 2}) scale(${s})" fill="#ffffff">${p.svg.replace(/class="[^"]*"/g, '')}</g>
    <rect x="${taille * 0.3}" y="${taille * 0.86}" width="${taille * 0.4}" height="${Math.max(3, taille * 0.025)}" rx="${taille * 0.0125}" fill="#ff8300" opacity="${nom.includes('maskable') ? 0 : 1}"/>
  </svg>`
  await sharp(Buffer.from(svg)).png().toFile(out + nom)
  console.log(nom)
}
}
main()
