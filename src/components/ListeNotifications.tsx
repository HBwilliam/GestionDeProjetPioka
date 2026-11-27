'use client'

import Link from 'next/link'
import { useEffect, useRef, useState } from 'react'

interface Notif {
  id: string
  message: string
  link: string
  createdAt: string
  lue: boolean
}

/**
 * La liste des notifications. Ouvrir la page les marque toutes comme lues ;
 * celles qui étaient nouvelles restent en gras le temps de la visite.
 */
export function ListeNotifications({ notifications, marquerLues }: { notifications: Notif[]; marquerLues: () => Promise<unknown> }) {
  // Gelé au premier rendu : le rafraîchissement après « tout lu » ne les éteint pas.
  const [nouvelles] = useState(() => new Set(notifications.filter((n) => !n.lue).map((n) => n.id)))
  const fait = useRef(false)

  useEffect(() => {
    if (fait.current || nouvelles.size === 0) return
    fait.current = true
    void marquerLues()
  }, [marquerLues, nouvelles])

  if (notifications.length === 0) return <p className="text-sm text-encre-douce">Rien pour l&apos;instant.</p>

  return (
    <ul className="flex flex-col gap-2">
      {notifications.map((n) => {
        const nouvelle = nouvelles.has(n.id)
        return (
          <li
            key={n.id}
            className={`rounded-xl border p-3 ${nouvelle ? 'border-accent/40 bg-carte font-bold' : 'border-trait text-encre-douce'}`}
          >
            <Link href={n.link} className="flex gap-2">
              {nouvelle ? <span aria-label="Nouvelle" className="mt-1.5 size-2 shrink-0 rounded-full bg-accent" /> : null}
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
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
