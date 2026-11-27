// src/lib/data/cacheRequete.ts
import { cache } from 'react'
import type { Backend, Stored, WriteOp } from './backend'

/**
 * Les tables lues pendant le rendu d'une page, partagées par tous les appels
 * de ce rendu. Sans ça, chaque appel au client relit ses tables entières
 * dans DynamoDB : une page en fait des dizaines, souvent les mêmes.
 *
 * `cache` de React ne vit que le temps d'une requête de rendu serveur ;
 * ailleurs (actions serveur, tests, scripts) il ne garde rien : chaque appel
 * relit la base, comme avant. Une écriture oublie les tables qu'elle touche.
 */
const tablesDeLaRequete = cache(() => new Map<string, Promise<Map<string, Stored>>>())

export class CacheRequeteBackend implements Backend {
  constructor(private readonly inner: Backend) {}

  load(model: string): Promise<Map<string, Stored>> {
    const tables = tablesDeLaRequete()
    let t = tables.get(model)
    if (!t) {
      t = this.inner.load(model)
      tables.set(model, t)
      // Une lecture ratée ne reste pas en cache.
      t.catch(() => tables.delete(model))
    }
    return t
  }

  async commit(ops: WriteOp[]): Promise<void> {
    const tables = tablesDeLaRequete()
    for (const op of ops) tables.delete(op.model)
    await this.inner.commit(ops)
    for (const op of ops) tables.delete(op.model)
  }
}
