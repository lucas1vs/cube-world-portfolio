import type { NpcId } from '../../npcs/models.ts'
import { RESIDENTS } from './residents.ts'

/** Distância até onde se pode conversar com um morador. Quem não está aqui não conversa. */
const TALK_REACH: Partial<Record<NpcId, number>> = { nurse: 3, banker: 3, foreman: 3 }

const talkers = RESIDENTS.flatMap(({ id, at, route }) => {
  const reach = TALK_REACH[id]
  // Só quem fica no lugar: um morador que anda precisaria da posição atual, e não da planta.
  return reach && !route ? [{ id, at, reach }] : []
})

/** Morador ao alcance da conversa a partir de um ponto, ou `null`. */
export const talkerNear = (x: number, z: number): NpcId | null =>
  talkers.find(({ at, reach }) => Math.hypot(at[0] - x, at[1] - z) <= reach)?.id ?? null
