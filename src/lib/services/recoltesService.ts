// src/lib/services/recoltesService.ts
/**
 * La barre des récoltes, CAP par CAP : l'argent des extra jobs versé à ce CAP,
 * et ses paliers. L'accueil montre le CAP épinglé, sinon le plus ancien en cours.
 */
import type { Db } from '@/lib/db'
import { type StretchGoal, normalizeGoals, parseStretchGoals } from '@/lib/domain/stretchGoals'
import { type Actor, isChef } from '@/lib/domain/types'
import { ForbiddenError, NotFoundError } from './errors'
import { getStretchGoals } from './settingsService'

export interface Recoltes {
  project: { id: string; title: string }
  collectedCents: number
  goals: StretchGoal[]
}

/** Les paliers d'un CAP ; sans paliers à lui, ceux qui étaient communs à tous. */
export function paliersDuCap(project: { stretchGoals: string | null }, communs: StretchGoal[]): StretchGoal[] {
  return project.stretchGoals === null ? communs : parseStretchGoals(project.stretchGoals)
}

/** Récoltes de plusieurs CAP d'un coup (liste des CAP). */
export async function recoltesParCap(
  db: Db,
  projects: { id: string; title: string; stretchGoals: string | null }[],
): Promise<Map<string, Recoltes>> {
  const [shares, communs] = await Promise.all([
    db.extraJobShare.findMany({
      where: { projectId: { in: projects.map((p) => p.id) } },
      select: { projectId: true, amountCents: true },
    }),
    getStretchGoals(db),
  ])
  const total = new Map<string, number>()
  for (const s of shares) total.set(s.projectId, (total.get(s.projectId) ?? 0) + s.amountCents)
  return new Map(
    projects.map((p) => [
      p.id,
      { project: { id: p.id, title: p.title }, collectedCents: total.get(p.id) ?? 0, goals: paliersDuCap(p, communs) },
    ]),
  )
}

/**
 * Le CAP de la barre d'accueil : celui que cette personne a épinglé s'il est
 * encore en cours, sinon le plus ancien en cours. Null s'il n'y a aucun CAP en cours.
 */
export async function recoltesAccueil(db: Db, actor: Actor): Promise<Recoltes | null> {
  const [user, enCours] = await Promise.all([
    db.user.findUnique({ where: { id: actor.id }, select: { pinnedProjectId: true } }),
    db.project.findMany({ where: { status: 'EN_COURS' }, orderBy: { startedAt: 'asc' } }),
  ])
  const projet = enCours.find((p) => p.id === user?.pinnedProjectId) ?? enCours[0]
  if (!projet) return null
  return (await recoltesParCap(db, [projet])).get(projet.id) ?? null
}

/** Épingle un CAP en cours à l'accueil de cette personne, ou retire l'épingle (null). */
export async function pinProject(db: Db, actor: Actor, projectId: string | null): Promise<void> {
  if (projectId) {
    const p = await db.project.findUnique({ where: { id: projectId } })
    if (!p || p.status !== 'EN_COURS') throw new NotFoundError('CAP')
  }
  await db.user.update({ where: { id: actor.id }, data: { pinnedProjectId: projectId } })
}

/** Les paliers d'un CAP, réglés par un chef. */
export async function setProjectGoals(db: Db, actor: Actor, projectId: string, goals: StretchGoal[]): Promise<void> {
  if (!isChef(actor)) throw new ForbiddenError('Seuls les chefs règlent les paliers.')
  if (!(await db.project.findUnique({ where: { id: projectId } }))) throw new NotFoundError('CAP')
  await db.project.update({ where: { id: projectId }, data: { stretchGoals: JSON.stringify(normalizeGoals(goals)) } })
}
