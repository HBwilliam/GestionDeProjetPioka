import { parseEuros } from '@/lib/domain/money'
import { GOALS_MAX, GOAL_LABEL_MAX, type StretchGoal } from '@/lib/domain/stretchGoals'
import { ValidationError } from '@/lib/services/errors'

/** Les paliers saisis dans le formulaire (montants en euros, noms), vérifiés. */
export function lirePaliers(formData: FormData): StretchGoal[] {
  const amounts = formData.getAll('amount').map(String)
  const labels = formData.getAll('label').map(String)
  const goals: StretchGoal[] = []
  amounts.forEach((saisie, i) => {
    const label = (labels[i] ?? '').trim()
    if (!saisie.trim() && !label) return // ligne laissée vide
    const amountCents = parseEuros(saisie)
    if (amountCents === null || amountCents <= 0) {
      throw new ValidationError(`Palier ${i + 1} : le montant doit être un nombre d’euros positif.`)
    }
    if (!label) throw new ValidationError(`Palier ${i + 1} : donne-lui un nom (ce qu’il permet d’offrir).`)
    if (label.length > GOAL_LABEL_MAX) {
      throw new ValidationError(`Palier ${i + 1} : le nom ne peut pas dépasser ${GOAL_LABEL_MAX} caractères.`)
    }
    goals.push({ amountCents, label })
  })
  if (goals.length > GOALS_MAX) throw new ValidationError(`Pas plus de ${GOALS_MAX} paliers.`)
  if (new Set(goals.map((g) => g.amountCents)).size !== goals.length) {
    throw new ValidationError('Deux paliers ont le même montant.')
  }
  return goals
}
