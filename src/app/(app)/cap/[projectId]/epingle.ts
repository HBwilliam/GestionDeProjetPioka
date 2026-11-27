'use server'

import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/auth/guard'
import { db } from '@/lib/db'
import { type FormState, toFormError } from '@/lib/formState'
import { pinProject } from '@/lib/services/recoltesService'

/** Épingle ce CAP à l'accueil (sa barre des récoltes), ou retire l'épingle. */
export async function pinProjectAction(projectId: string | null): Promise<FormState> {
  const user = await requireUser()
  try {
    await pinProject(db, user, projectId)
  } catch (error) {
    return toFormError(error)
  }
  revalidatePath('/accueil')
  revalidatePath('/cap', 'layout')
  return {}
}
