/**
 * Ce qui s'affiche le temps que la page arrive : la barre du bas reste en
 * place, le contenu se dessine en gris. Rien ne bouge quand la page arrive.
 */
export function Chargement() {
  return (
    <div aria-busy="true" aria-label="Chargement" className="flex animate-pulse flex-col gap-4 pt-1">
      <div className="flex flex-col gap-2">
        <div className="h-3 w-24 rounded bg-surface-haute" />
        <div className="h-9 w-56 rounded-lg bg-surface-haute" />
      </div>
      <div className="h-28 rounded-xl bg-surface-haute" />
      <div className="h-16 rounded-xl bg-surface-haute" />
      <div className="h-16 rounded-xl bg-surface-haute" />
      <div className="h-16 rounded-xl bg-surface-haute opacity-60" />
    </div>
  )
}
