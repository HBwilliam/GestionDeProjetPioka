import { beforeEach, describe, expect, it } from 'vitest'
import type { PrismaClient } from '@prisma/client'
import type { Actor } from '@/lib/domain/types'
import { pinProject, recoltesAccueil, recoltesParCap, setProjectGoals } from '@/lib/services/recoltesService'
import { setStretchGoals } from '@/lib/services/settingsService'
import { createTestDb } from '../helpers/db'

describe('récoltes par CAP', () => {
  let db: PrismaClient
  let chef: Actor
  let jeune: Actor
  let ancien: string
  let recent: string

  beforeEach(async () => {
    db = (await createTestDb()).prisma
    const c = await db.user.create({ data: { username: 'sarah', displayName: 'Sarah', passwordHash: 'x', role: 'CHEF' } })
    const j = await db.user.create({ data: { username: 'lucas', displayName: 'Lucas', passwordHash: 'x', role: 'JEUNE' } })
    chef = { id: c.id, role: 'CHEF', displayName: 'Sarah' }
    jeune = { id: j.id, role: 'JEUNE', displayName: 'Lucas' }
    await db.project.create({ data: { title: 'Archivé', status: 'ARCHIVE', startedAt: new Date('2025-01-01') } })
    ancien = (await db.project.create({ data: { title: 'Ancien', status: 'EN_COURS', startedAt: new Date('2026-01-01') } })).id
    recent = (await db.project.create({ data: { title: 'Récent', status: 'EN_COURS', startedAt: new Date('2026-06-01') } })).id
    const job = await db.extraJob.create({ data: { title: 'Lavage', doneOn: new Date(), createdById: chef.id } })
    await db.extraJobShare.create({ data: { extraJobId: job.id, projectId: ancien, amountCents: 3000 } })
    await db.extraJobShare.create({ data: { extraJobId: job.id, projectId: recent, amountCents: 12000 } })
  })

  it("l'accueil montre le plus ancien CAP en cours, puis celui épinglé", async () => {
    expect((await recoltesAccueil(db, jeune))?.project.title).toBe('Ancien')
    expect((await recoltesAccueil(db, jeune))?.collectedCents).toBe(3000)
    await pinProject(db, jeune, recent)
    expect((await recoltesAccueil(db, jeune))?.collectedCents).toBe(12000)
    // L'épingle est personnelle.
    expect((await recoltesAccueil(db, chef))?.project.title).toBe('Ancien')
    await pinProject(db, jeune, null)
    expect((await recoltesAccueil(db, jeune))?.project.title).toBe('Ancien')
  })

  it("un CAP épinglé puis archivé laisse place au plus ancien en cours", async () => {
    await pinProject(db, jeune, recent)
    await db.project.update({ where: { id: recent }, data: { status: 'ARCHIVE' } })
    expect((await recoltesAccueil(db, jeune))?.project.title).toBe('Ancien')
    await expect(pinProject(db, jeune, recent)).rejects.toThrow()
  })

  it('chaque CAP a ses paliers ; sans paliers à lui, les communs', async () => {
    await setStretchGoals(db, [{ amountCents: 50000, label: 'Commun' }])
    await setProjectGoals(db, chef, recent, [{ amountCents: 20000, label: 'Train' }, { amountCents: 10000, label: 'Bus' }])
    const r = await recoltesParCap(db, await db.project.findMany())
    expect(r.get(ancien)?.goals.map((g) => g.label)).toEqual(['Commun'])
    expect(r.get(recent)?.goals.map((g) => g.label)).toEqual(['Bus', 'Train'])
    await setProjectGoals(db, chef, recent, [])
    expect((await recoltesParCap(db, await db.project.findMany())).get(recent)?.goals).toEqual([])
    await expect(setProjectGoals(db, jeune, recent, [])).rejects.toThrow()
  })
})
