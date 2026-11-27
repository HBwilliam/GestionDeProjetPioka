'use client'

import { useState, useTransition } from 'react'
import type { FormState } from '@/lib/formState'

/** Bascule « épinglé à l'accueil » : la barre des récoltes de l'accueil suit ce CAP. */
export function EpinglerCap({
  epingle,
  epingler,
  desepingler,
}: {
  epingle: boolean
  epingler: () => Promise<FormState>
  desepingler: () => Promise<FormState>
}) {
  const [pending, startTransition] = useTransition()
  const [erreur, setErreur] = useState<string | null>(null)
  return (
    <span className="flex flex-col items-end">
      <button
        type="button"
        aria-pressed={epingle}
        disabled={pending}
        onClick={() => startTransition(async () => setErreur((await (epingle ? desepingler() : epingler())).error ?? null))}
        title={epingle ? "Ses récoltes s'affichent à l'accueil" : "Afficher ses récoltes à l'accueil"}
        className={`panneau inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[11px] transition-colors disabled:opacity-60 ${
          epingle ? 'border-accent bg-accent text-sur-accent' : 'border-trait bg-carte text-encre-douce hover:text-encre'
        }`}
      >
        <svg viewBox="0 0 24 24" className="size-3.5" aria-hidden>
          <path
            fill={epingle ? 'currentColor' : 'none'}
            stroke="currentColor"
            strokeWidth={2}
            strokeLinejoin="round"
            d="M9 4h6l-1 5 3 3v2H7v-2l3-3-1-5Z"
          />
          <path stroke="currentColor" strokeWidth={2} strokeLinecap="round" d="M12 14v7" />
        </svg>
        {epingle ? 'À l’accueil' : 'Épingler'}
      </button>
      {erreur ? <span className="text-xs text-erreur">{erreur}</span> : null}
    </span>
  )
}
