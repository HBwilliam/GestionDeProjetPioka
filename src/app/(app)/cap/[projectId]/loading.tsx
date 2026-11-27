export default function Loading() {
  // Sous l'en-tête du CAP, qui reste affiché : seules les listes se dessinent en gris.
  return (
    <div aria-busy="true" aria-label="Chargement" className="flex animate-pulse flex-col gap-3 pt-2">
      <div className="h-16 rounded-xl bg-surface-haute" />
      <div className="h-16 rounded-xl bg-surface-haute" />
      <div className="h-16 rounded-xl bg-surface-haute opacity-60" />
    </div>
  )
}
