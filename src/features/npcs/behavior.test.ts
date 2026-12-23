import { describe, expect, test } from 'vitest'
import { playerSpeed } from '../player/movement.ts'
import type { Circle, WalkableWorld } from '../player/walkableWorld.ts'
import { createNpc, NPC_PACE, NPC_RADIUS, stepNpc, type NpcPhase, type NpcPlan, type NpcState } from './behavior.ts'

const FRAME = 1 / 60
const field: WalkableWorld = { heightAt: () => 0, obstacles: [], cameraBlockers: [], confine: (x, z) => [x, z] }

const walker: NpcPlan = {
  id: 'explorer',
  at: [0, 0],
  heading: 0,
  actions: ['survey', 'lookout'],
  route: [{ at: [0, -5] }, { at: [3, -5], via: true }, { at: [3, 0] }, { at: [0, 0] }],
}
const keeper: NpcPlan = { id: 'nurse', at: [0, 0], heading: 1, actions: ['notes', 'greet'] }

function run(npc: NpcState, plan: NpcPlan, seconds: number, each?: () => void, others: readonly Circle[] = [], world = field) {
  for (let i = 0; i < seconds / FRAME; i++) {
    stepNpc(npc, plan, FRAME, world, others)
    each?.()
  }
}
function runUntil(npc: NpcState, plan: NpcPlan, done: () => boolean, others: readonly Circle[] = [], world = field) {
  for (let i = 0; i < 60 / FRAME; i++) {
    if (done()) return
    stepNpc(npc, plan, FRAME, world, others)
  }
  expect.fail('não chegou ao estado esperado em um minuto')
}

describe('quem fica no lugar', () => {
  test('alterna descanso e gestos, na ordem do plano, sem sair do lugar', () => {
    const npc = createNpc(keeper, 0, field)
    const seen: string[] = []
    let last: NpcPhase = 'rest'
    run(npc, keeper, 40, () => {
      if (npc.phase !== last && npc.phase === 'act') seen.push(npc.action)
      last = npc.phase
    })
    expect(seen.slice(0, 4)).toEqual(['notes', 'greet', 'notes', 'greet'])
    expect([npc.x, npc.z, npc.heading]).toEqual([0, 0, 1])
  })

  test('conversando, encerra o gesto, olha para o visitante e depois volta para a posição de sempre', () => {
    const npc = createNpc(keeper, 0, field)
    const visitor: Circle = { x: 2, z: 0, radius: 0.5 }
    const talk = (seconds: number, listener?: Circle) => {
      for (let i = 0; i < seconds / FRAME; i++) {
        const before = npc.heading
        stepNpc(npc, keeper, FRAME, field, [], listener)
        expect(Math.abs(npc.heading - before)).toBeLessThan(0.1)
      }
    }
    runUntil(npc, keeper, () => npc.phase === 'act' && npc.elapsed > 1)
    talk(1, visitor)
    expect(npc.phase).toBe('rest')
    talk(12, visitor)
    expect(npc.phase).toBe('rest')
    expect(npc.heading).toBeCloseTo(-Math.PI / 2, 2)
    expect([npc.x, npc.z]).toEqual([0, 0])
    talk(3)
    expect(npc.heading).toBeCloseTo(keeper.heading, 2)
  })

  test('dois moradores com o mesmo plano não agem no mesmo instante', () => {
    const [a, b] = [createNpc(keeper, 0, field), createNpc(keeper, 1, field)]
    runUntil(a, keeper, () => a.phase === 'act')
    runUntil(b, keeper, () => b.phase === 'act')
    expect(a.time).not.toBeCloseTo(b.time - 7.3, 1)
  })
})

describe('quem anda', () => {
  test('vira antes de sair, anda no próprio ritmo e para em cima do ponto', () => {
    const npc = createNpc({ ...walker, heading: Math.PI }, 0, field)
    runUntil(npc, walker, () => npc.phase === 'turn')
    runUntil(npc, walker, () => npc.phase === 'walk')
    // Deu meia-volta sem sair do lugar.
    expect(Math.hypot(npc.x, npc.z)).toBeLessThan(0.01)
    expect(Math.abs(Math.sin(npc.heading / 2))).toBeLessThan(0.1)

    let fastest = 0
    runUntil(npc, walker, () => {
      fastest = Math.max(fastest, playerSpeed(npc))
      return npc.phase === 'rest'
    })
    expect(fastest).toBeGreaterThan(NPC_PACE.speed * 0.95)
    expect(fastest).toBeLessThanOrEqual(NPC_PACE.speed)
    run(npc, walker, 1)
    expect(Math.hypot(npc.x, npc.z + 5)).toBeLessThan(0.1)
    expect(playerSpeed(npc)).toBeLessThan(0.02)
  })

  test('avança ponto a ponto, não para nos de passagem e recomeça o trajeto', () => {
    const npc = createNpc(walker, 3, field)
    const targets = [0]
    let slowestAtCorner = Infinity
    run(npc, walker, 90, () => {
      if (npc.target !== targets.at(-1)) targets.push(npc.target)
      if (Math.hypot(npc.x - 3, npc.z + 5) < 0.5) slowestAtCorner = Math.min(slowestAtCorner, playerSpeed(npc))
    })
    expect(targets.slice(0, 6)).toEqual([0, 1, 2, 3, 0, 1])
    expect(slowestAtCorner).toBeGreaterThan(0.8)
  })

  test('as paradas têm durações diferentes', () => {
    const npc = createNpc(walker, 0, field)
    const rests = new Set<number>()
    run(npc, walker, 120, () => npc.phase === 'rest' && rests.add(npc.duration))
    expect(rests.size).toBeGreaterThan(4)
  })

  test('o percurso quase não muda com a taxa de quadros', () => {
    const [smooth, slow] = [createNpc(walker, 0, field), createNpc(walker, 0, field)]
    for (let i = 0; i < 6 * 60; i++) stepNpc(smooth, walker, 1 / 60, field, [])
    for (let i = 0; i < 6 * 15; i++) stepNpc(slow, walker, 1 / 15, field, [])
    expect(Math.hypot(smooth.x - slow.x, smooth.z - slow.z)).toBeLessThan(0.35)
  })

  test('para antes de encostar em alguém e segue quando o caminho abre', () => {
    const npc = createNpc(walker, 0, field)
    const visitor: Circle = { x: 0, z: -3, radius: 0.55 }
    const world = { ...field, obstacles: [visitor] }
    let nearest = Infinity
    run(npc, walker, 12, () => (nearest = Math.min(nearest, Math.hypot(npc.x - visitor.x, npc.z - visitor.z))), [npc.body, visitor], world)
    expect(npc.phase).toBe('walk')
    expect(playerSpeed(npc)).toBeLessThan(0.01)
    expect(npc.stepping).toBeLessThan(0.02)
    expect(nearest).toBeGreaterThan(NPC_RADIUS + visitor.radius)

    visitor.x = 9
    runUntil(npc, walker, () => npc.target === 1, [npc.body, visitor], world)
    expect(npc.z).toBeLessThan(-4)
  })

  test('pega a carga em um ponto e a deixa no outro, abaixado e parado', () => {
    const plan: NpcPlan = {
      ...walker,
      id: 'porter',
      route: [{ at: [0, -4], cargo: 'take' }, { at: [2, -2], via: true }, { at: [0, 0], cargo: 'drop' }],
    }
    const npc = createNpc(plan, 0, field)
    const changes: { carrying: boolean; z: number }[] = []
    let before = npc.carrying
    run(npc, plan, 60, () => {
      if (npc.carrying === before) return
      before = npc.carrying
      expect([npc.phase, npc.action]).toEqual(['act', 'load'])
      expect(playerSpeed(npc)).toBeLessThan(0.05)
      changes.push({ carrying: npc.carrying, z: Math.round(npc.z) })
    })
    expect(changes.slice(0, 4).map(({ carrying }) => carrying)).toEqual([true, false, true, false])
    for (const { carrying, z } of changes) expect(z).toBeCloseTo(carrying ? -4 : 0)
  })

  test('com tempo parado, nada muda, em qualquer fase', () => {
    const npc = createNpc(walker, 0, field)
    for (const phase of ['rest', 'turn', 'walk'] as const) {
      runUntil(npc, walker, () => npc.phase === phase)
      const before = structuredClone(npc)
      for (let i = 0; i < 100; i++) stepNpc(npc, walker, 0, field, [])
      expect(npc).toEqual(before)
    }
  })
})
