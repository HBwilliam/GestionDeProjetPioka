import { ListeNotifications } from '@/components/ListeNotifications'
import { PageHeader } from '@/components/PageHeader'
import { requireUser } from '@/lib/auth/guard'
import { db } from '@/lib/db'
import { listNotifications } from '@/lib/services/notificationService'
import { markAllReadAction, markAllSeenAction, markReadAction } from './actions'

export default async function NotificationsPage() {
  const user = await requireUser()
  const notifications = await listNotifications(db, user.id)
  const nonLues = notifications.filter((notification) => !notification.readAt).length

  return (
    <div className="flex flex-col gap-4">
      <PageHeader
        picto="cloche"
        surtitre="Pour toi"
        titre="Notifications"
        retour={{ href: '/accueil', label: 'Accueil' }}
        description={nonLues > 0 ? `${nonLues} non lue${nonLues > 1 ? 's' : ''}` : 'Tout est lu.'}
      />
      <ListeNotifications
        marquerVues={markAllSeenAction}
        marquerLue={markReadAction}
        toutMarquerLu={markAllReadAction}
        notifications={notifications.map((n) => ({
          id: n.id,
          message: n.message,
          link: n.link,
          createdAt: n.createdAt.toISOString(),
          lue: Boolean(n.readAt),
        }))}
      />
    </div>
  )
}
