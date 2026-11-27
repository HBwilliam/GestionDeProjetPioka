import type { Db } from '@/lib/db'

export interface NotificationInput {
  type: string
  message: string
  link: string
}

export async function notify(db: Db, userId: string, input: NotificationInput): Promise<void> {
  await db.notification.create({ data: { userId, ...input } })
}

export async function notifyMany(db: Db, userIds: string[], input: NotificationInput): Promise<void> {
  if (userIds.length === 0) return
  await db.notification.createMany({ data: userIds.map((userId) => ({ userId, ...input })) })
}

/** La pastille de la cloche : ni vues dans la liste, ni ouvertes. */
export async function countUnread(db: Db, userId: string): Promise<number> {
  return db.notification.count({ where: { userId, seenAt: null, readAt: null } })
}

export async function listNotifications(db: Db, userId: string, limit = 50) {
  return db.notification.findMany({ where: { userId }, orderBy: { createdAt: 'desc' }, take: limit })
}

/** Ouvrir la liste : tout est vu, la pastille s'éteint ; chacune reste à ouvrir. */
export async function markAllSeen(db: Db, userId: string): Promise<void> {
  await db.notification.updateMany({ where: { userId, seenAt: null }, data: { seenAt: new Date() } })
}

export async function markAllRead(db: Db, userId: string): Promise<void> {
  const now = new Date()
  await db.notification.updateMany({ where: { userId, readAt: null }, data: { readAt: now } })
  await db.notification.updateMany({ where: { userId, seenAt: null }, data: { seenAt: now } })
}

/** Une notification touchée : elle est lue. Seulement les siennes. */
export async function markRead(db: Db, userId: string, id: string): Promise<void> {
  const now = new Date()
  await db.notification.updateMany({ where: { id, userId, readAt: null }, data: { readAt: now, seenAt: now } })
}
