import { beforeEach, describe, expect, it } from 'vitest'
import type { PrismaClient } from '@prisma/client'
import { countUnread, listNotifications, markAllSeen, markRead, notify } from '@/lib/services/notificationService'
import { createTestDb } from '../helpers/db'

describe('notifications vues et lues', () => {
  let db: PrismaClient
  let lucas: string
  let lea: string

  beforeEach(async () => {
    db = (await createTestDb()).prisma
    lucas = (await db.user.create({ data: { username: 'lucas', displayName: 'Lucas', passwordHash: 'x', role: 'JEUNE' } })).id
    lea = (await db.user.create({ data: { username: 'lea', displayName: 'Léa', passwordHash: 'x', role: 'JEUNE' } })).id
    await notify(db, lucas, { type: 'BADGE', message: 'Un', link: '/profil' })
    await notify(db, lucas, { type: 'BADGE', message: 'Deux', link: '/profil' })
  })

  it("ouvrir la liste éteint la pastille, sans rien marquer comme lu", async () => {
    expect(await countUnread(db, lucas)).toBe(2)
    await markAllSeen(db, lucas)
    expect(await countUnread(db, lucas)).toBe(0)
    expect((await listNotifications(db, lucas)).every((n) => n.readAt === null)).toBe(true)
  })

  it('toucher une notification la marque lue, elle seule', async () => {
    const [une] = await listNotifications(db, lucas)
    await markRead(db, lucas, une.id)
    const apres = await listNotifications(db, lucas)
    expect(apres.filter((n) => n.readAt).map((n) => n.id)).toEqual([une.id])
    expect(await countUnread(db, lucas)).toBe(1)
  })

  it("on ne peut pas lire celles d'un autre", async () => {
    const [une] = await listNotifications(db, lucas)
    await markRead(db, lea, une.id)
    expect((await listNotifications(db, lucas)).every((n) => n.readAt === null)).toBe(true)
  })
})
