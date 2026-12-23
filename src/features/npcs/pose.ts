import { playerSpeed } from '../player/movement.ts'
import { smoothstep } from '../village/world/noise.ts'
import { ACTION_FADE, CADENCE, type NpcAction, type NpcState } from './behavior.ts'
import type { NpcPart } from './modelParts.ts'

/** Deslocamento de uma parte em relação ao lugar de repouso. `z` negativo é para a frente. */
export interface Joint {
  x: number
  y: number
  z: number
  pitch: number
  yaw: number
  roll: number
}

/** `torso` leva junto a cabeça e as mãos. Os pés ficam de fora, para continuarem plantados. */
export type Pose = Record<'torso' | Exclude<NpcPart, 'body'>, Joint>

const still = (): Joint => ({ x: 0, y: 0, z: 0, pitch: 0, yaw: 0, roll: 0 })
export const createPose = (): Pose => ({
  torso: still(),
  head: still(),
  leftHand: still(),
  rightHand: still(),
  leftFoot: still(),
  rightFoot: still(),
})

const LIFT = 0.15

/** De 1 (à frente) a -1 (atrás). Na primeira metade o pé está no chão e recua em velocidade constante. */
function footReach(stride: number) {
  const t = stride / Math.PI
  return t < 1 ? 1 - 2 * t : -Math.cos((t - 1) * Math.PI)
}
const footLift = (stride: number) => Math.max(0, -Math.sin(stride))

/** Quanto do gesto aparece: entra e sai aos poucos, então nunca há um salto entre duas ações. */
export const actionWeight = ({ phase, elapsed, duration }: Pick<NpcState, 'phase' | 'elapsed' | 'duration'>) =>
  phase === 'act' ? smoothstep(0, ACTION_FADE, elapsed) * smoothstep(duration, duration - ACTION_FADE, elapsed) : 0

/** Cada gesto soma ao repouso, na proporção de `w`. `t` conta desde o começo do gesto. */
const ACTIONS: Record<NpcAction, (pose: Pose, t: number, w: number) => void> = {
  survey({ torso, head }, t, w) {
    head.yaw += Math.sin(t * 1.3) * 0.75 * w
    torso.yaw += Math.sin(t * 1.3 - 0.4) * 0.16 * w
  },
  /** Mão esquerda na testa, para enxergar longe. */
  lookout({ torso, head, leftHand }, t, w) {
    head.yaw += Math.sin(t * 1.4) * 0.5 * w
    torso.yaw += Math.sin(t * 1.4) * 0.3 * w
    leftHand.x += 0.3 * w
    leftHand.y += 0.9 * w
    leftHand.z -= 0.56 * w
    leftHand.roll -= 0.5 * w
  },
  greet({ torso, head, rightHand }, t, w) {
    rightHand.x += (0.12 + Math.sin(t * 7) * 0.09) * w
    rightHand.y += 0.8 * w
    rightHand.z -= 0.12 * w
    rightHand.roll -= Math.sin(t * 7) * 0.4 * w
    head.roll += Math.sin(t * 3.5) * 0.07 * w
    torso.roll += Math.sin(t * 3.5) * 0.03 * w
  },
  /** Lê a prancheta e anota. */
  notes({ head, leftHand, rightHand }, t, w) {
    head.pitch -= 0.3 * w
    head.yaw += 0.22 * w
    leftHand.x += 0.3 * w
    leftHand.y += 0.12 * w
    leftHand.z -= 0.34 * w
    leftHand.pitch -= 0.5 * w
    rightHand.x -= (0.42 + Math.sin(t * 9) * 0.05) * w
    rightHand.y += (0.14 + Math.sin(t * 13) * 0.02) * w
    rightHand.z -= 0.36 * w
  },
  /** Ergue o livro-caixa, confere e aprova com a cabeça. */
  ledger({ head, leftHand }, t, w) {
    head.pitch -= (0.2 + Math.max(0, Math.sin(t * 5)) * 0.1 * smoothstep(1.8, 2.4, t)) * w
    head.yaw += 0.25 * w
    leftHand.x += 0.14 * w
    leftHand.y += 0.12 * w
    leftHand.z -= 0.3 * w
    leftHand.pitch -= 0.45 * w
  },
  /** Levanta a cesta e confere a colheita. */
  basket({ torso, head, leftHand, rightHand }, t, w) {
    torso.pitch -= 0.08 * w
    head.pitch -= 0.28 * w
    head.yaw += 0.3 * w
    leftHand.x += 0.2 * w
    leftHand.y += 0.14 * w
    leftHand.z -= 0.34 * w
    rightHand.x -= (0.4 + Math.sin(t * 3) * 0.12) * w
    rightHand.y += (0.16 + Math.abs(Math.sin(t * 3)) * 0.08) * w
    rightHand.z -= 0.46 * w
  },
  /** Firma a peça com a esquerda e martela: sobe devagar, desce de uma vez e descansa em cima do prego. */
  hammer({ torso, head, leftHand, rightHand }, t, w) {
    const raised = (0.5 - 0.5 * Math.cos(t * 5.2)) ** 1.4
    rightHand.x -= 0.24 * w
    rightHand.y += (0.32 + raised * 0.36) * w
    rightHand.z -= (0.3 - raised * 0.1) * w
    rightHand.pitch += raised * 0.95 * w
    leftHand.x += 0.16 * w
    leftHand.y += 0.14 * w
    leftHand.z -= 0.42 * w
    torso.pitch -= (0.14 - raised * 0.07) * w
    head.pitch -= 0.2 * w
  },
  /** Espalha a massa com a colher e assenta a pedra com batidinhas. */
  lay({ torso, head, leftHand, rightHand }, t, w) {
    const tapping = smoothstep(4, 4.6, t)
    const sweep = Math.sin(t * 2.6) * (1 - tapping)
    const tap = Math.max(0, Math.sin(t * 9)) * tapping
    rightHand.x -= (0.24 + sweep * 0.2) * w
    rightHand.y += (0.3 + tap * 0.14) * w
    rightHand.z -= 0.42 * w
    rightHand.yaw += sweep * 0.4 * w
    leftHand.x += 0.14 * w
    leftHand.y += 0.36 * w
    leftHand.z -= 0.38 * w
    torso.pitch -= 0.13 * w
    torso.yaw += sweep * 0.1 * w
    head.pitch -= 0.22 * w
  },
  /** Abaixa até a pilha com os dois braços e volta. No ponto mais baixo, a carga troca de lugar. */
  load({ torso, head, leftHand, rightHand }, t, w) {
    const reach = smoothstep(0.2, 1.2, t) * smoothstep(2.4, 1.4, t) * w
    torso.pitch -= 0.42 * reach
    torso.y -= 0.05 * reach
    head.pitch += 0.12 * reach
    for (const [hand, inward] of [[leftHand, 1], [rightHand, -1]] as const) {
      hand.x += inward * 0.08 * reach
      hand.y -= 0.02 * reach
      hand.z -= 0.4 * reach
    }
  },
}

/** Braços à frente, um de cada lado da carga, enquanto o morador a leva. */
function hold({ torso, head, leftHand, rightHand }: Pose, grip: number) {
  torso.pitch += 0.07 * grip
  head.pitch -= 0.05 * grip
  for (const [hand, inward] of [[leftHand, 1], [rightHand, -1]] as const) {
    hand.x += (inward * 0.12 - hand.x) * grip
    hand.y += (0.02 - hand.y) * grip
    hand.z += (-0.52 - hand.z) * grip
  }
}

/** Calcula a pose a partir do estado. Reescreve `pose`, para não criar objetos a cada quadro. */
export function poseNpc(pose: Pose, npc: NpcState) {
  const { torso, head, leftHand, rightHand, leftFoot, rightFoot } = pose
  for (const joint of [torso, head, leftHand, rightHand, leftFoot, rightFoot])
    joint.x = joint.y = joint.z = joint.pitch = joint.yaw = joint.roll = 0

  const { time, stride, stepping } = npc
  const opposite = (stride + Math.PI) % (2 * Math.PI)

  // Meio passo é o que o corpo anda enquanto um pé está no chão: assim o pé plantado não desliza.
  const step = (playerSpeed(npc) * Math.PI) / CADENCE / 2
  leftFoot.z = -footReach(stride) * step
  rightFoot.z = -footReach(opposite) * step
  leftFoot.y = footLift(stride) * LIFT * stepping
  rightFoot.y = footLift(opposite) * LIFT * stepping
  leftFoot.pitch = -footLift(stride) * 0.35 * stepping
  rightFoot.pitch = -footLift(opposite) * 0.35 * stepping

  // Cada mão acompanha o pé do outro lado.
  const swing = Math.cos(stride) * stepping
  leftHand.z = swing * 0.15
  rightHand.z = -swing * 0.15
  leftHand.y = Math.abs(swing) * 0.03
  rightHand.y = Math.abs(swing) * 0.03
  torso.y = Math.abs(Math.sin(stride)) * 0.055 * stepping
  torso.yaw = -swing * 0.08
  torso.roll = Math.sin(stride) * 0.035 * stepping
  torso.pitch = -0.04 * stepping
  head.yaw = swing * 0.06

  // Repouso: respiração, balanço lento e mãos um pouco atrasadas em relação ao tronco.
  const calm = 1 - stepping * 0.8
  torso.y += (Math.sin(time * 2.1) * 0.5 + 0.5) * 0.022 * calm
  torso.roll += Math.sin(time * 0.8) * 0.018 * calm
  leftHand.y += Math.sin(time * 2.1 - 0.7) * 0.02 * calm
  rightHand.y += Math.sin(time * 2.1 - 1) * 0.02 * calm
  leftHand.x += Math.sin(time * 1.05) * 0.014 * calm
  rightHand.x += Math.sin(time * 1.05 + 1) * 0.014 * calm
  head.pitch += Math.sin(time * 1.3) * 0.025 * calm

  const weight = actionWeight(npc)
  head.yaw += npc.glance * (1 - weight)
  if (weight > 0) ACTIONS[npc.action](pose, npc.elapsed, weight)
  if (npc.grip > 0) hold(pose, npc.grip)
}
