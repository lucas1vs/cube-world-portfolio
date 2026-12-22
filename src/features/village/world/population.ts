import { createNpc, type NpcPlan, type NpcState } from '../../npcs/behavior.ts'
import { PLAYER } from '../../player/movement.ts'
import type { Circle, WalkableWorld } from '../../player/walkableWorld.ts'
import { SPAWN } from './layout.ts'

export interface Resident {
  plan: NpcPlan
  state: NpcState
  /** A vila com todos os outros corpos como obstáculos. */
  world: WalkableWorld
}

export interface Population {
  residents: readonly Resident[]
  /** Todos os corpos, com o do visitante. São sempre os mesmos objetos, só a posição muda. */
  bodies: readonly Circle[]
  visitor: Readonly<Circle>
  moveVisitor: (x: number, z: number) => void
  /** A vila como o visitante a percebe, com os moradores. */
  visitorWorld: WalkableWorld
}

/** Põe os moradores na vila e faz cada corpo bloquear os demais. */
export function populate(plans: readonly NpcPlan[], village: WalkableWorld): Population {
  const visitor: Circle = { x: SPAWN.at[0], z: SPAWN.at[1], radius: PLAYER.radius }
  const states = plans.map((plan, seed) => ({ plan, state: createNpc(plan, seed, village) }))
  const bodies = [visitor, ...states.map(({ state }) => state.body)]
  const without = (own: Circle): WalkableWorld => ({
    ...village,
    obstacles: [...village.obstacles, ...bodies.filter((body) => body !== own)],
  })
  return {
    residents: states.map(({ plan, state }) => ({ plan, state, world: without(state.body) })),
    bodies,
    visitor,
    moveVisitor(x, z) {
      visitor.x = x
      visitor.z = z
    },
    visitorWorld: without(visitor),
  }
}
