'use client'

import Link from 'next/link'
import { useId, useState } from 'react'
import { Picto } from '@/components/sgdf/Picto'
import { formatEuros } from '@/lib/domain/money'
import { type StretchGoal, stretchProgress } from '@/lib/domain/stretchGoals'

interface Props {
  collectedCents: number
  goals: StretchGoal[]
  /** Le CAP de cette barre. */
  project: { id: string; title: string }
  /** Les chefs voient un lien vers le réglage des paliers. */
  canEdit?: boolean
}

/** Montant court pour les repères : « 300 € » plutôt que « 300,00 € ». */
const court = (cents: number) => formatEuros(cents).replace(/,00(?=\s)/, '')

/** Aux bords, le libellé se cale à l'intérieur de la barre au lieu de déborder. */
function ancrage(percent: number) {
  if (percent >= 92) return '-translate-x-full'
  if (percent <= 8) return '-translate-x-1'
  return '-translate-x-1/2'
}

/**
 * Barre des récoltes d'un CAP, jalonnée d'un drapeau par palier. Un appui
 * déplie la liste des paliers : ce que chacun débloque, et ce qui est atteint.
 */
export function RecoltesBar({ collectedCents, goals, project, canEdit = false }: Props) {
  const progress = stretchProgress(collectedCents, goals)
  const hasGoals = progress.markers.length > 0
  const [ouvert, setOuvert] = useState(false)
  const panneau = useId()

  return (
    <section aria-label={`Récoltes de ${project.title}`} className="rounded-xl border border-trait bg-carte">
      <button
        type="button"
        onClick={() => setOuvert((o) => !o)}
        aria-expanded={ouvert}
        aria-controls={panneau}
        className="block w-full p-4 text-left"
      >
      <div className="flex items-end justify-between gap-3">
        <div className="min-w-0">
          <h2 className="panneau truncate text-[11px] text-encre-douce">Nos récoltes · {project.title}</h2>
          <p className="panneau-titre text-3xl tabular-nums">{formatEuros(collectedCents)}</p>
        </div>
        <div className="flex shrink-0 items-end gap-2">
          {progress.next ? (
            <p className="text-right text-xs leading-snug text-encre-douce">
              Prochain palier
              <span className="block font-bold text-encre">{progress.next.label}</span>
            </p>
          ) : null}
          <span
            aria-hidden
            className={`mb-0.5 grid size-6 place-items-center rounded-full bg-surface-haute text-encre-douce transition-transform ${ouvert ? 'rotate-180' : ''}`}
          >
            <svg viewBox="0 0 12 12" className="size-3">
              <path d="M2.5 4.5 6 8l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" />
            </svg>
          </span>
        </div>
      </div>

      {hasGoals ? (
        <>
          <div className="relative mt-8 mb-7">
            <div
              role="progressbar"
              aria-valuenow={Math.round(progress.percent)}
              aria-valuemin={0}
              aria-valuemax={100}
              aria-label="Avancée vers le dernier palier"
              className="h-2 w-full overflow-hidden rounded-full bg-surface-haute"
            >
              <div
                className="h-full rounded-full bg-accent transition-[width] duration-700 ease-out"
                style={{ width: `${progress.percent}%` }}
              />
            </div>

            {progress.markers.map((m) => (
              <div
                key={m.amountCents}
                className="absolute top-0 h-2"
                style={{ left: `${m.percent}%` }}
                title={`${m.label} : ${formatEuros(m.amountCents)}`}
              >
                <span
                  aria-hidden
                  className={`absolute top-0 -left-px h-2 w-0.5 ${m.reached ? 'bg-carte/70' : 'bg-trait'}`}
                />
                <Picto
                  nom="drapeau"
                  taille={16}
                  className={`absolute -top-5 -left-0.5 ${m.reached ? 'text-accent' : 'text-trait'}`}
                />
                <span
                  className={`absolute top-3.5 whitespace-nowrap text-[11px] tabular-nums ${ancrage(m.percent)} ${
                    m.reached ? 'font-bold text-encre' : 'text-encre-douce'
                  }`}
                >
                  {court(m.amountCents)}
                </span>
                <span className="sr-only">
                  {m.label} : {m.reached ? 'atteint' : 'pas encore atteint'}
                </span>
              </div>
            ))}
          </div>

          <p className="text-xs text-encre-douce">
            {progress.next ? (
              <>
                Encore <strong className="text-encre tabular-nums">{formatEuros(progress.remainingCents)}</strong>
                {' · '}
                {progress.reachedCount} palier{progress.reachedCount > 1 ? 's' : ''} sur {progress.markers.length}{' '}
                atteint{progress.reachedCount > 1 ? 's' : ''}
              </>
            ) : (
              <strong className="text-accent">Tous les paliers sont atteints. Bravo la caravane !</strong>
            )}
          </p>
        </>
      ) : (
        <p className="mt-1 text-xs text-encre-douce">
          gagnés en extra jobs pour ce CAP · touche pour les paliers
        </p>
      )}
      </button>

      {ouvert ? (
        <div id={panneau} className="border-t border-trait px-4 pt-3 pb-4">
          {hasGoals ? (
            <ol className="flex flex-col gap-2">
              {progress.markers.map((m) => (
                <li key={m.amountCents} className="flex items-center gap-3 text-sm">
                  <span
                    className={`grid size-7 shrink-0 place-items-center rounded-full ${
                      m.reached ? 'bg-accent text-sur-accent' : 'border-2 border-dashed border-trait text-trait'
                    }`}
                  >
                    <Picto nom="drapeau" taille={14} />
                  </span>
                  <span className={`min-w-0 flex-1 ${m.reached ? 'font-bold' : ''}`}>{m.label}</span>
                  <span className={`shrink-0 tabular-nums ${m.reached ? 'text-accent-encre' : 'text-encre-douce'}`}>
                    {m.reached ? 'atteint · ' : ''}
                    {court(m.amountCents)}
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="text-sm text-encre-douce">Pas encore de palier pour ce CAP.</p>
          )}
          <div className="mt-3 flex flex-wrap justify-between gap-2 text-xs">
            <Link href={`/cap/${project.id}`} className="panneau text-accent">
              Voir le CAP →
            </Link>
            {canEdit ? (
              <Link href="/pilotage" className="panneau text-encre-douce underline">
                Régler les paliers
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </section>
  )
}
