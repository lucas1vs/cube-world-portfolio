import { expect, test } from 'vitest'
import { playerSpeed } from '../player/movement.ts'
import type { WalkableWorld } from '../player/walkableWorld.ts'
import { createNpc, stepNpc, type NpcAction, type NpcPlan } from './behavior.ts'
import { NPC_MODELS } from './models.ts'
import { actionWeight, createPose, poseNpc, type Pose } from './pose.ts'

const FRAME = 1 / 60
const field: WalkableWorld = { heightAt: () => 0, obstacles: [], cameraBlockers: [], confine: (x, z) => [x, z] }
const walker: NpcPlan = {
  id: 'villager',
  at: [0, 0],
  heading: 0,
  actions: ['basket'],
  route: [{ at: [0, -6] }, { at: [0, 0] }],
}
const keeper = (action: NpcAction): NpcPlan => ({ id: 'nurse', at: [0, 0], heading: 0, actions: [action] })

const values = (pose: Pose) => Object.values(pose).flatMap(({ x, y, z, pitch, yaw, roll }) => [x, y, z, pitch, yaw, roll])

test('andando, o pé apoiado fica parado no chão, também ao acelerar e frear', () => {
  const npc = createNpc(walker, 0, field)
  const pose = createPose()
  let planted = 0
  const last: Record<'leftFoot' | 'rightFoot', number | undefined> = { leftFoot: undefined, rightFoot: undefined }
  let slip = 0
  let walked = 0
  for (let i = 0; i < 20 / FRAME; i++) {
    const before = npc.z
    stepNpc(npc, walker, FRAME, field, [])
    poseNpc(pose, npc)
    // Só o trecho reto: no giro, o corpo não sai do lugar.
    if (npc.phase === 'turn') continue
    walked += Math.abs(npc.z - before)
    for (const foot of ['leftFoot', 'rightFoot'] as const) {
      const grounded = pose[foot].y === 0 && npc.stepping > 0.02
      // A posição do pé no mundo: a frente do morador é o sentido em que ele aponta.
      const at = npc.z + pose[foot].z * Math.cos(npc.heading)
      if (grounded && last[foot] !== undefined) {
        slip += Math.abs(at - last[foot])
        planted++
      }
      last[foot] = grounded ? at : undefined
    }
  }
  expect(walked).toBeGreaterThan(8)
  expect(planted).toBeGreaterThan(200)
  // Cada pé fica no chão metade do tempo; juntos, percorreriam `walked` se deslizassem.
  expect(slip / walked).toBeLessThan(0.12)
})

test('as pernas se alternam e só se mexem quando o morador anda ou vira', () => {
  const npc = createNpc(walker, 0, field)
  const pose = createPose()
  for (let i = 0; i < 30 / FRAME; i++) {
    stepNpc(npc, walker, FRAME, field, [])
    poseNpc(pose, npc)
    expect(Math.min(pose.leftFoot.y, pose.rightFoot.y)).toBe(0)
    if (npc.phase === 'walk' && playerSpeed(npc) > 1) expect(npc.stepping).toBeGreaterThan(0.3)
    if ((npc.phase === 'rest' || npc.phase === 'act') && npc.elapsed > 1) {
      expect(pose.leftFoot.y + pose.rightFoot.y).toBeLessThan(0.005)
      expect(Math.abs(pose.leftFoot.z)).toBeLessThan(0.005)
    }
  }
})

test('parado, o morador respira e olha em volta, mas com movimentos pequenos', () => {
  const npc = createNpc(keeper('survey'), 0, field)
  const pose = createPose()
  const heights = new Set<number>()
  const looks = new Set<number>()
  for (let i = 0; i < 60 / FRAME; i++) {
    stepNpc(npc, keeper('survey'), FRAME, field, [])
    if (npc.phase !== 'rest') continue
    poseNpc(pose, npc)
    heights.add(Math.round(pose.torso.y * 1000))
    looks.add(Math.round(pose.head.yaw * 10))
    expect(Math.abs(pose.torso.roll)).toBeLessThan(0.03)
    expect(Math.abs(pose.head.yaw)).toBeLessThan(0.75)
  }
  expect(heights.size).toBeGreaterThan(10)
  expect(looks.size).toBeGreaterThan(3)
})

test.each<NpcAction>(['survey', 'lookout', 'greet', 'notes', 'ledger', 'basket', 'hammer', 'lay', 'load'])(
  'o gesto entra e sai sem saltos: %s',
  (action) => {
    const plan = keeper(action)
    const npc = createNpc(plan, 0, field)
    const pose = createPose()
    poseNpc(pose, npc)
    let before = values(pose)
    let largest = 0
    let acted = false
    for (let i = 0; i < 20 / FRAME; i++) {
      stepNpc(npc, plan, FRAME, field, [])
      poseNpc(pose, npc)
      const now = values(pose)
      largest = Math.max(largest, ...now.map((value, k) => Math.abs(value - (before[k] ?? 0))))
      before = now
      acted ||= actionWeight(npc) === 1
    }
    expect(acted).toBe(true)
    // Cerca de 4 unidades ou radianos por segundo, no gesto mais rápido.
    expect(largest).toBeLessThan(0.07)
  },
)

test('levando a carga, os dois braços ficam à frente do corpo e não balançam com a passada', () => {
  const route = [{ at: [0, -4], cargo: 'take' }, { at: [0, 0], cargo: 'drop' }] as const
  const plan: NpcPlan = { ...walker, id: 'porter', route }
  const npc = createNpc(plan, 0, field)
  const pose = createPose()
  let carried = 0
  for (let i = 0; i < 40 / FRAME; i++) {
    stepNpc(npc, plan, FRAME, field, [])
    poseNpc(pose, npc)
    if (npc.grip < 0.99) continue
    carried++
    for (const hand of [pose.leftHand, pose.rightHand]) expect(hand.z).toBeCloseTo(-0.52, 1)
  }
  expect(carried).toBeGreaterThan(60)
})

test('só o carregador tem carga', () => {
  const carriers = Object.entries(NPC_MODELS).filter(([, build]) => 'cargo' in build())
  expect(carriers.map(([id]) => id)).toEqual(['porter'])
})
