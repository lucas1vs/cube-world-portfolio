import { angleBetween, clamp, damping } from '../player/math.ts'
import { createPlayer, playerSpeed, walk, type Pace, type PlayerState } from '../player/movement.ts'
import type { Circle, WalkableWorld } from '../player/walkableWorld.ts'
import { hash, lerp } from '../village/world/noise.ts'
import type { NpcId } from './models.ts'

/** Gestos que um morador faz parado. Cada um é desenhado em `pose.ts`. */
export type NpcAction = 'survey' | 'lookout' | 'greet' | 'notes' | 'ledger' | 'basket' | 'hammer' | 'lay' | 'load'

export interface Waypoint {
  at: readonly [x: number, z: number]
  /** Só passa por aqui, sem parar: serve para contornar obstáculos. */
  via?: boolean
  /** Ao chegar, abaixa-se e pega (`take`) ou deixa (`drop`) a carga do modelo. */
  cargo?: 'take' | 'drop'
}

/** Tudo o que define um morador além do modelo. Um novo morador é só mais um destes. */
export interface NpcPlan {
  id: NpcId
  at: readonly [x: number, z: number]
  /** 0 olha para -z e cresce no sentido anti-horário, como no visitante. */
  heading: number
  /** Gestos feitos em sequência, com descanso entre eles. */
  actions: readonly [NpcAction, ...NpcAction[]]
  /** Trajeto repetido em ciclo. Sem ele, o morador fica no lugar. */
  route?: readonly Waypoint[]
}

export const NPC_RADIUS = 0.55
export const NPC_PACE = { speed: 1.7, acceleration: 6, turning: 5 } as const satisfies Pace

/** Ciclos da passada em radianos por segundo. O tamanho do passo, não o ritmo, acompanha a velocidade. */
export const CADENCE = 9
const ACTION_SECONDS: Record<NpcAction, number> = {
  survey: 5,
  lookout: 4.5,
  greet: 3,
  notes: 5,
  ledger: 4.5,
  basket: 4.5,
  hammer: 9,
  lay: 8,
  load: 2.6,
}
const REST_SECONDS = [1.4, 3.6] as const
/** Tempo que um gesto leva para aparecer e sumir. */
export const ACTION_FADE = 0.7
const TURN = { speed: 2.6, easing: 6, aligned: 0.12 } as const
/** Espaço livre que o morador exige à frente antes de continuar andando. */
const PERSONAL_SPACE = 0.7

export type NpcPhase = 'rest' | 'act' | 'turn' | 'walk'

export interface NpcState extends PlayerState {
  phase: NpcPhase
  /** Segundos na fase atual e quanto ela dura. Virar e andar acabam pela posição, não pelo tempo. */
  elapsed: number
  duration: number
  action: NpcAction
  /** Próximo ponto do trajeto. */
  target: number
  /** Quantas decisões já foram tomadas: varia as pausas sem usar números aleatórios. */
  decisions: number
  /** Tempo próprio, com início diferente para cada um, para ninguém respirar no mesmo compasso. */
  time: number
  /** Posição na passada e, de 0 a 1, quanto os pés estão saindo do chão. */
  stride: number
  stepping: number
  glance: number
  /** Se a carga está nos braços e, de 0 a 1, quanto eles já a seguram. */
  carrying: boolean
  grip: number
  /** Onde o morador está, visto como obstáculo pelos outros. Nunca é trocado, só atualizado. */
  body: Circle
  seed: number
}

export function createNpc({ at, heading, actions }: NpcPlan, seed: number, world: WalkableWorld): NpcState {
  return {
    ...createPlayer(at, heading, world),
    phase: 'rest',
    elapsed: 0,
    duration: 0.5 + hash(seed, 1) * 2,
    action: actions[0],
    target: 0,
    decisions: 0,
    time: seed * 7.3,
    stride: 0,
    stepping: 0,
    glance: 0,
    carrying: false,
    grip: 0,
    body: { x: at[0], z: at[1], radius: NPC_RADIUS },
    seed,
  }
}

const chance = (npc: NpcState, channel: number) => hash(npc.seed + 1, npc.decisions, channel)

function enter(npc: NpcState, phase: NpcPhase, duration = Infinity) {
  npc.phase = phase
  npc.elapsed = 0
  npc.duration = duration
}
const rest = (npc: NpcState) => enter(npc, 'rest', lerp(REST_SECONDS[0], REST_SECONDS[1], chance(npc, 1)))

/** Pega ou deixa a carga no ponto mais baixo do gesto, quando os braços estão junto da pilha. */
function handleCargo(npc: NpcState, { route }: NpcPlan) {
  if (npc.phase !== 'act' || npc.action !== 'load' || npc.elapsed < npc.duration / 2) return
  // O destino já mudou na chegada: a pilha é a do ponto anterior.
  const arrived = route?.at(npc.target - 1)
  if (arrived?.cargo) npc.carrying = arrived.cargo === 'take'
}

/** Escolhe o que fazer quando um descanso ou gesto termina. */
function decide(npc: NpcState, { actions, route }: NpcPlan) {
  const rested = npc.phase === 'rest'
  npc.decisions++
  // Quem tem trajeto só às vezes faz um gesto na parada. Quem fica no lugar alterna sempre.
  if (rested && (!route || chance(npc, 2) < 0.65)) {
    const index = route ? Math.floor(chance(npc, 3) * actions.length) : Math.floor((npc.decisions - 1) / 2) % actions.length
    npc.action = actions[index] ?? actions[0]
    enter(npc, 'act', ACTION_SECONDS[npc.action])
  } else if (route) enter(npc, 'turn')
  else rest(npc)
}

/** Alguém ocupa o espaço logo à frente, na direção em que o morador vai. */
function isBlocked(npc: NpcState, directionX: number, directionZ: number, others: readonly Circle[]) {
  for (const other of others) {
    if (other === npc.body) continue
    const [dx, dz] = [other.x - npc.x, other.z - npc.z]
    const ahead = dx * directionX + dz * directionZ
    const aside = Math.abs(dx * directionZ - dz * directionX)
    const reach = npc.body.radius + other.radius
    if (ahead > 0 && ahead < reach + PERSONAL_SPACE && aside < reach) return true
  }
  return false
}

/** Vira o corpo aos poucos. Devolve a velocidade do giro, para os pés acompanharem. */
function turnToward(npc: NpcState, heading: number, delta: number) {
  const difference = angleBetween(npc.heading, heading)
  const turning = clamp(-TURN.speed, difference * TURN.easing, TURN.speed)
  npc.heading += Math.abs(turning * delta) > Math.abs(difference) ? difference : turning * delta
  return turning
}

/**
 * Avança um morador no tempo. `delta` zero, como na pausa, não muda nada.
 * `world` já inclui os outros corpos como obstáculos; `others` serve para parar antes de encostar.
 * Com `listener`, encerra o gesto e fica de frente para quem conversa. Só vale para quem não tem trajeto.
 */
export function stepNpc(
  npc: NpcState,
  plan: NpcPlan,
  delta: number,
  world: WalkableWorld,
  others: readonly Circle[],
  listener?: Readonly<Circle>,
) {
  if (delta <= 0) return
  npc.time += delta
  npc.elapsed += delta
  handleCargo(npc, plan)
  if (listener && npc.phase === 'act') npc.duration = Math.min(npc.duration, npc.elapsed + ACTION_FADE)
  if (npc.elapsed >= npc.duration) {
    if (listener) rest(npc)
    else decide(npc, plan)
  }

  let [directionX, directionZ] = [0, 0]
  let turning = 0
  const waypoint = plan.route?.[npc.target]
  if (waypoint && (npc.phase === 'turn' || npc.phase === 'walk')) {
    const [dx, dz] = [waypoint.at[0] - npc.x, waypoint.at[1] - npc.z]
    const distance = Math.hypot(dx, dz)
    // Solta o passo antes do ponto: o que resta de velocidade termina o percurso.
    const braking = waypoint.via ? 0.35 : playerSpeed(npc) / NPC_PACE.acceleration + 0.04
    if (distance <= braking) {
      npc.target = (npc.target + 1) % (plan.route?.length ?? 1)
      if (waypoint.cargo) {
        npc.action = 'load'
        enter(npc, 'act', ACTION_SECONDS.load)
      } else if (!waypoint.via) rest(npc)
    } else if (npc.phase === 'turn') {
      const heading = Math.atan2(-dx, -dz)
      const aligned = Math.abs(angleBetween(npc.heading, heading)) < TURN.aligned
      turning = turnToward(npc, heading, delta)
      if (aligned) enter(npc, 'walk')
    } else if (!isBlocked(npc, dx / distance, dz / distance, others)) {
      directionX = dx / distance
      directionZ = dz / distance
    }
  }
  if (!plan.route) {
    // Depois da conversa, volta para a posição de sempre.
    const heading = listener ? Math.atan2(npc.x - listener.x, npc.z - listener.z) : plan.heading
    turning = turnToward(npc, heading, delta)
  }
  walk(npc, directionX, directionZ, NPC_PACE, delta, world)
  npc.body.x = npc.x
  npc.body.z = npc.z

  const effort = Math.max(playerSpeed(npc) / NPC_PACE.speed, Math.abs(turning) / TURN.speed)
  npc.stepping += (Math.min(1, effort) - npc.stepping) * damping(12, delta)
  // Parado, a passada recomeça do ponto em que os dois pés estão juntos.
  npc.stride = npc.stepping < 0.02 ? Math.PI / 2 : (npc.stride + CADENCE * delta) % (2 * Math.PI)

  npc.grip += ((npc.carrying ? 1 : 0) - npc.grip) * damping(5, delta)

  // De tempos em tempos olha para um lado; andando, olha mais para a frente.
  const moment = Math.floor(npc.time / 2.7)
  const aim = listener || hash(npc.seed, moment, 5) < 0.4 ? 0 : (hash(npc.seed, moment, 6) - 0.5) * (npc.phase === 'walk' ? 0.5 : 1.3)
  npc.glance += (aim - npc.glance) * damping(3.5, delta)
}
