import { formatEuros } from '@/lib/domain/money'
import { type StretchGoal, stretchProgress } from '@/lib/domain/stretchGoals'

/** Version discrète de la barre des récoltes, pour les cartes de la liste des CAP. */
export function RecoltesMini({ collectedCents, goals }: { collectedCents: number; goals: StretchGoal[] }) {
  const progress = stretchProgress(collectedCents, goals)
  if (collectedCents <= 0 && progress.markers.length === 0) return null
  const court = (c: number) => formatEuros(c).replace(/,00(?=\s)/, '')
  // Sans palier, pas de barre à remplir : juste ce qui est récolté.
  if (progress.markers.length === 0) {
    return (
      <p className="border-b border-trait bg-surface px-4 py-1.5 text-[11px] text-encre-douce">
        <strong className="text-encre tabular-nums">{court(collectedCents)}</strong> récoltés
      </p>
    )
  }
  return (
    <div className="flex items-center gap-3 border-b border-trait bg-surface px-4 py-2">
      <div
        role="progressbar"
        aria-label="Récoltes vers le dernier palier"
        aria-valuenow={Math.round(progress.percent)}
        aria-valuemin={0}
        aria-valuemax={100}
        className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-surface-haute"
      >
        <div className="h-full rounded-full bg-accent" style={{ width: `${progress.percent}%` }} />
        {progress.markers.slice(0, -1).map((m) => (
          <span
            key={m.amountCents}
            aria-hidden
            className={`absolute top-0 h-full w-0.5 ${m.reached ? 'bg-carte/70' : 'bg-trait'}`}
            style={{ left: `${m.percent}%` }}
          />
        ))}
      </div>
      <span className="shrink-0 text-[11px] text-encre-douce tabular-nums">
        <strong className="text-encre">{formatEuros(collectedCents).replace(/,00(?=\s)/, '')}</strong>
        {progress.next ? ` / ${formatEuros(progress.next.amountCents).replace(/,00(?=\s)/, '')}` : ''}
      </span>
    </div>
  )
}
