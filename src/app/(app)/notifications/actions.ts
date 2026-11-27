'use server'

import { revalidatePath } from 'next/cache'
import { requireUser } from '@/lib/auth/guard'
import { db } from '@/lib/db'
import { type FormState, toFormError } from '@/lib/formState'
import { markAllRead, markAllSeen, markRead } from '@/lib/services/notificationService'

// Toute l'appli : la pastille de la cloche et celle de la barre du bas suivent.
const rafraichir = () => revalidatePath('/', 'layout')

export async function markAllSeenAction(): Promise<void> {
  const user = await requireUser()
  await markAllSeen(db, user.id)
  rafraichir()
}

export async function markReadAction(id: string): Promise<void> {
  const user = await requireUser()
  await markRead(db, user.id, id)
  rafraichir()
}

export async function markAllReadAction(): Promise<FormState> {
  const user = await requireUser()
  try {
    await markAllRead(db, user.id)
  } catch (error) {
    return toFormError(error)
  }
  rafraichir()
  return { success: 'Tout est lu.' }
}
