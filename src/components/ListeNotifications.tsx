'use client'

import { useRouter } from 'next/navigation'
import { useEffect, useRef, useState, useTransition } from 'react'

interface Notif {
  id: string
  message: string
  link: string
  createdAt: string
  lue: boolean
}

interface Props {
  notifications: Notif[]
  /** À l'ouverture de la liste : la pastille de la cloche s'éteint. */
  marquerVues: () => Promise<unknown>
  /** Une notification touchée. */
  marquerLue: (id: string) => Promise<unknown>
  toutMarquerLu: () => Promise<unknown>
}

/**
 * La liste des notifications. L'ouvrir les marque comme vues (plus de
 * pastille) ; chacune reste en gras jusqu'à ce qu'on la touche.
 */
export function ListeNotifications({ notifications, marquerVues, marquerLue, toutMarquerLu }: Props) {
  const router = useRouter()
  const [lues, setLues] = useState(() => new Set(notifications.filter((n) => n.lue).map((n) => n.id)))
  const [, startTransition] = useTransition()
  const fait = useRef(false)

  useEffect(() => {
    if (fait.current) return
    fait.current = true
    void marquerVues()
  }, [marquerVues])

  if (notifications.length === 0) return <p className="text-sm text-encre-douce">Rien pour l&apos;instant.</p>

  const nonLues = notifications.filter((n) => !lues.has(n.id)).length

  return (
    <div className="flex flex-col gap-3">
      {nonLues > 0 ? (
        <button
          type="button"
          onClick={() => {
            setLues(new Set(notifications.map((n) => n.id)))
            startTransition(() => void toutMarquerLu())
          }}
          className="panneau self-end text-[11px] text-accent"
        >
          Tout marquer comme lu
        </button>
      ) : null}
      <ul className="flex flex-col gap-2">
        {notifications.map((n) => {
          const nouvelle = !lues.has(n.id)
          return (
            <li key={n.id}>
              <a
                href={n.link}
                onClick={(e) => {
                  e.preventDefault()
                  setLues((s) => new Set(s).add(n.id))
                  // On note la lecture sans attendre pour partir tout de suite.
                  if (nouvelle) void marquerLue(n.id)
                  router.push(n.link)
                }}
                className={`flex gap-2 rounded-xl border p-3 ${
                  nouvelle ? 'border-accent/40 bg-carte font-bold' : 'border-trait text-encre-douce'
                }`}
              >
                {nouvelle ? <span aria-label="Non lue" className="mt-1.5 size-2 shrink-0 rounded-full bg-accent" /> : null}
                <span>
                  {n.message}
                  <span className="mt-1 block text-xs font-normal text-encre-douce">
                    {new Date(n.createdAt).toLocaleDateString('fr-FR', {
                      day: 'numeric',
                      month: 'long',
                      hour: '2-digit',
                      minute: '2-digit',
                      timeZone: 'Europe/Paris',
                    })}
                  </span>
                </span>
              </a>
            </li>
          )
        })}
      </ul>
    </div>
  )
}
