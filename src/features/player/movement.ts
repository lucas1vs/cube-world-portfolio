import { moveWithCollisions } from './collision.ts'
import { angleBetween, damping } from './math.ts'
import type { WalkableWorld } from './walkableWorld.ts'

export const PLAYER = {
  /** Unidades por segundo. A vila tem cerca de 50 unidades da entrada ao banco. */
  speed: 6.5,
  /** Quão rápido a velocidade e a direção do corpo alcançam o que foi pedido. */
  acceleration: 12,
  turning: 11,
  climbing: 16,
  radius: 0.55,
  /** Distância do centro até onde os pés procuram apoio. */
  footing: 0.35,
} as const

/** Passo máximo da simulação: em quadros lentos, o percurso é dividido para não pular obstáculos. */
const MAX_STEP = 1 / 30
/** Depois de uma pausa longa, como trocar de aba, o tempo perdido não vira movimento. */
const MAX_DELTA = 0.25

/** Ritmo de quem anda: o visitante corre pela vila e os moradores passeiam. */
export interface Pace {
  speed: number
  acceleration: number
  turning: number
}

/** Intenção de movimento, de -1 a 1 em cada eixo, como vem das teclas ou do analógico. */
export interface MoveIntent {
  forward: number
  right: number
}

export interface PlayerState {
  x: number
  y: number
  z: number
  velocityX: number
  velocityZ: number
  /** Para onde o corpo aponta: 0 olha para -z e cresce no sentido anti-horário. */
  heading: number
}

/**
 * Direção no chão, relativa à câmera. O comprimento é a fração da velocidade: nunca passa de 1, nem na diagonal,
 * e fica abaixo dele com o analógico pouco inclinado.
 */
export function moveDirection({ forward, right }: MoveIntent, cameraYaw: number): readonly [x: number, z: number] {
  if (forward === 0 && right === 0) return [0, 0]
  const length = Math.max(1, Math.hypot(forward, right))
  const [sin, cos] = [Math.sin(cameraYaw), Math.cos(cameraYaw)]
  return [(right * cos - forward * sin) / length, (-forward * cos - right * sin) / length]
}

/** Altura de apoio: o ponto mais alto sob os pés, para o corpo não afundar na borda de um degrau. */
export function supportHeight(x: number, z: number, { heightAt }: WalkableWorld): number {
  const reach = PLAYER.footing
  return Math.max(
    heightAt(x, z),
    heightAt(x - reach, z - reach),
    heightAt(x + reach, z - reach),
    heightAt(x + reach, z + reach),
    heightAt(x - reach, z + reach),
  )
}

export function createPlayer(at: readonly [x: number, z: number], heading: number, world: WalkableWorld): PlayerState {
  return { x: at[0], y: supportHeight(...at, world), z: at[1], velocityX: 0, velocityZ: 0, heading }
}

export const playerSpeed = ({ velocityX, velocityZ }: PlayerState) => Math.hypot(velocityX, velocityZ)

/** Avança o personagem no tempo. Altera `player`, para não criar objetos a cada quadro. */
export function stepPlayer(player: PlayerState, intent: MoveIntent, cameraYaw: number, delta: number, world: WalkableWorld) {
  const [directionX, directionZ] = moveDirection(intent, cameraYaw)
  walk(player, directionX, directionZ, PLAYER, delta, world)
}

/** Anda em uma direção do mundo, de comprimento 0 a 1, com a mesma física para o visitante e os moradores. */
export function walk(player: PlayerState, directionX: number, directionZ: number, pace: Pace, delta: number, world: WalkableWorld) {
  const time = Math.min(delta, MAX_DELTA)
  const steps = Math.ceil(time / MAX_STEP)
  for (let i = 0; i < steps; i++) advance(player, directionX, directionZ, pace, time / steps, world)
}

function advance(
  player: PlayerState,
  directionX: number,
  directionZ: number,
  { speed, acceleration, turning }: Pace,
  dt: number,
  world: WalkableWorld,
) {
  const [targetX, targetZ] = [directionX * speed, directionZ * speed]
  const eased = damping(acceleration, dt)
  // Integral exata da aceleração suave: a distância percorrida é a mesma com qualquer FPS.
  const travel = (velocity: number, target: number) => target * dt + ((velocity - target) * eased) / acceleration
  const goalX = player.x + travel(player.velocityX, targetX)
  const goalZ = player.z + travel(player.velocityZ, targetZ)
  player.velocityX += (targetX - player.velocityX) * eased
  player.velocityZ += (targetZ - player.velocityZ) * eased

  if (goalX !== player.x || goalZ !== player.z) {
    const [x, z] = moveWithCollisions([player.x, player.z], [goalX, goalZ], PLAYER.radius, world)
    if (x !== goalX || z !== goalZ) {
      // Bateu: só continua a velocidade que virou deslocamento.
      player.velocityX = (x - player.x) / dt
      player.velocityZ = (z - player.z) / dt
    }
    player.x = x
    player.z = z
  }

  if (directionX !== 0 || directionZ !== 0) {
    const wanted = Math.atan2(-directionX, -directionZ)
    player.heading += angleBetween(player.heading, wanted) * damping(turning, dt)
  }
  player.y += (supportHeight(player.x, player.z, world) - player.y) * damping(PLAYER.climbing, dt)
}
