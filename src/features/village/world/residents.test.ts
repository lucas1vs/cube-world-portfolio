import { describe, expect, test } from 'vitest'
import { NPC_PACE, NPC_RADIUS, stepNpc, type NpcPhase, type NpcPlan } from '../../npcs/behavior.ts'
import { NPC_MODELS } from '../../npcs/models.ts'
import type { Obstacle } from '../../player/walkableWorld.ts'
import { EXPLORABLE_REACH, villageWorld } from './explorable.ts'
import { clearingReach } from './ground.ts'
import { SPAWN } from './layout.ts'
import { populate } from './population.ts'
import { RESIDENTS } from './residents.ts'

const FRAME = 1 / 60
/** Simulações longas só gastam CPU: em um servidor lento do CI, passam dos 5 segundos padrão do Vitest. */
const SIMULATION_TIMEOUT = 30_000

function distanceTo(obstacle: Obstacle, x: number, z: number) {
  if ('radius' in obstacle) return Math.hypot(x - obstacle.x, z - obstacle.z) - obstacle.radius
  const { minX, maxX, minZ, maxZ } = obstacle
  return Math.hypot(Math.max(minX - x, 0, x - maxX), Math.max(minZ - z, 0, z - maxZ))
}
const clearance = (x: number, z: number) => Math.min(...villageWorld.obstacles.map((obstacle) => distanceTo(obstacle, x, z)))

/** Pontos a cada 10 cm em linha reta, sem o ponto final. */
function segment(from: NpcPlan['at'], to: NpcPlan['at']) {
  const steps = Math.ceil(Math.hypot(to[0] - from[0], to[1] - from[1]) / 0.1)
  return Array.from({ length: steps }, (_, step) => [
    from[0] + ((to[0] - from[0]) * step) / steps,
    from[1] + ((to[1] - from[1]) * step) / steps,
  ] as const)
}

/**
 * Tudo por onde o morador passa: do lugar inicial ao primeiro ponto e depois o trajeto fechado.
 * O primeiro trecho é percorrido uma única vez e não precisa coincidir com nenhum outro.
 */
function track({ at, route }: NpcPlan) {
  const first = route?.[0]
  if (!route || !first) return [at]
  return [at, ...segment(at, first.at), ...route.flatMap((from, i) => segment(from.at, (route[i + 1] ?? first).at))]
}

test('são oito moradores diferentes, um para cada modelo, e três deles andam', () => {
  expect(RESIDENTS.map(({ id }) => id).sort()).toEqual(Object.keys(NPC_MODELS).sort())
  expect(RESIDENTS.filter(({ route }) => route).map(({ id }) => id).sort()).toEqual(['explorer', 'porter', 'villager'])
})

test.each(RESIDENTS)('o lugar e o trajeto têm folga e ficam na área explorável: $id', (plan) => {
  for (const [x, z] of track(plan)) {
    expect(clearance(x, z), `em ${x}, ${z}`).toBeGreaterThan(NPC_RADIUS + 0.1)
    expect(clearingReach(x, z)).toBeLessThan(EXPLORABLE_REACH)
  }
})

test('a verificação inclui a caminhada do lugar inicial até o primeiro ponto', () => {
  const plan: NpcPlan = { id: 'explorer', at: [0, 9], heading: 0, actions: ['survey'], route: [{ at: [0, 0] }, { at: [4, 0] }] }
  const points = track(plan)
  expect(points[0]).toEqual([0, 9])
  for (const z of [7, 5, 3, 1]) expect(points.some(([x, pointZ]) => x === 0 && Math.abs(pointZ - z) < 0.1)).toBe(true)
})

test('os trajetos não se cruzam nem passam por quem está parado ou pelo ponto de chegada', () => {
  const tracks = RESIDENTS.map(track)
  tracks.forEach((own, i) => {
    for (const [x, z] of own) {
      expect(Math.hypot(x - SPAWN.at[0], z - SPAWN.at[1])).toBeGreaterThan(3)
      for (const other of tracks.slice(i + 1))
        for (const [otherX, otherZ] of other) expect(Math.hypot(x - otherX, z - otherZ)).toBeGreaterThan(NPC_RADIUS * 2 + 1)
    }
  })
})

describe('cinco minutos de vila', () => {
  test('ninguém atravessa nada, dá saltos ou fica preso, e os trajetos se repetem', () => {
    const { residents, bodies, moveVisitor } = populate(RESIDENTS, villageWorld)
    // O visitante fica longe, para não interromper ninguém.
    moveVisitor(SPAWN.at[0], SPAWN.at[1])
    const laps = residents.map(() => 0)
    const loads = residents.map(() => 0)
    const phases = residents.map(() => new Set<NpcPhase>())
    let nearest = Infinity
    for (let frame = 0; frame < 300 / FRAME; frame++) {
      residents.forEach(({ plan, state, world }, i) => {
        const { x, z, heading, target, carrying } = state
        stepNpc(state, plan, FRAME, world, bodies)
        phases[i]?.add(state.phase)
        if (state.target < target) laps[i] = (laps[i] ?? 0) + 1
        if (state.carrying !== carrying) loads[i] = (loads[i] ?? 0) + 1
        if (Math.hypot(state.x - x, state.z - z) > NPC_PACE.speed * FRAME + 1e-6) expect.fail(`${plan.id} saltou`)
        if (Math.abs(state.heading - heading) > 0.2) expect.fail(`${plan.id} virou de repente`)
        if (frame % 6 === 0) nearest = Math.min(nearest, clearance(state.x, state.z))
      })
    }
    expect(nearest).toBeGreaterThan(NPC_RADIUS)
    residents.forEach(({ plan, state }, i) => {
      if (plan.route) {
        expect(laps[i]).toBeGreaterThanOrEqual(2)
        expect(phases[i]).toEqual(new Set(['rest', 'act', 'turn', 'walk']))
        // Quem carrega algo pega e deixa a cada volta.
        expect(loads[i]).toBeGreaterThanOrEqual(plan.id === 'porter' ? 4 : 0)
      } else {
        expect([state.x, state.z]).toEqual([...plan.at])
        expect(phases[i]).toEqual(new Set(['rest', 'act']))
      }
    })
  }, SIMULATION_TIMEOUT)
})
