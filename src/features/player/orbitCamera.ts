import type { Vec3 } from '../village/voxel/quads.ts'
import { clamp, damping } from './math.ts'
import type { Volume, WalkableWorld } from './walkableWorld.ts'

export const ORBIT = {
  /** Ponto observado, logo acima da cabeça do personagem. */
  pivotHeight: 2.3,
  distance: { min: 3.5, start: 8, max: 13 },
  /** Elevação da câmera em radianos: negativa olha para cima, positiva olha para baixo. */
  pitch: { min: -0.3, start: 0.26, max: 1.2 },
  /** Folga em volta da câmera, maior que o plano de corte próximo. */
  clearance: 0.4,
  /** Distância em que o corpo inteiro ainda cabe na tela. Abaixo dela, a câmera procura outro ângulo. */
  comfort: 3.8,
  /** Desvio máximo para o lado: um pouco além de olhar ao longo da parede. */
  maxSwing: 1.75,
  /** O desvio precisa chegar antes de a parede apertar a câmera, mas volta com calma. */
  avoid: 18,
  /** Já apertada, sair rápido incomoda menos do que mostrar só o elmo. */
  escape: { below: 2.4, rate: 45 },
  radiansPerPixel: 0.0024,
  /** Fração da distância por unidade de rolagem. */
  zoomPerPixel: 0.0012,
  follow: 11,
  /** A altura segue mais devagar, para os degraus do terreno não sacudirem a imagem. */
  followHeight: 6,
  rotation: 26,
  zoom: 9,
  approach: 9,
  /** Volta para a distância escolhida depois que o caminho fica livre. */
  release: 4,
} as const

const TERRAIN_STEP = 0.4
const SKIN = 0.01
/** Quanto do atraso do ponto observado é projetado à frente: cerca de dois décimos de segundo de caminhada. */
const LEAD = 2.5
const NEARBY_MARGIN = 2
const SWING_STEP = 0.1
/** Folga angular exigida de cada lado: faz o desvio começar antes de a parede chegar. */
const SWING_MARGIN = 0.2
const WHISKERS = [
  { angle: 0.14, weight: 0.8 },
  { angle: -0.14, weight: 0.8 },
  { angle: 0.32, weight: 0.4 },
  { angle: -0.32, weight: 0.4 },
] as const
const RAISE_STEP = 0.1

export interface OrbitState {
  /** Direção em que a câmera olha: mesma convenção de `heading` do personagem. */
  yaw: number
  pitch: number
  zoom: number
  /** O que o visitante pediu; `yaw`, `pitch` e `zoom` chegam até aqui aos poucos. */
  wanted: { yaw: number; pitch: number; zoom: number }
  pivot: { x: number; y: number; z: number }
  /** Distância livre de obstáculos, usada para posicionar a câmera. */
  distance: number
  /** Desvio para o lado que tira a câmera de perto de uma parede. Soma-se a `yaw`. */
  swing: number
  /** Desvio para cima que tira a câmera de perto de uma encosta. Soma-se a `pitch`. */
  raise: number
}

export function createOrbit(target: { x: number; y: number; z: number }, yaw: number): OrbitState {
  const [pitch, zoom] = [ORBIT.pitch.start, ORBIT.distance.start]
  return {
    yaw,
    pitch,
    zoom,
    wanted: { yaw, pitch, zoom },
    pivot: { x: target.x, y: target.y + ORBIT.pivotHeight, z: target.z },
    distance: zoom,
    swing: 0,
    raise: 0,
  }
}

/** Gira pelo movimento do mouse, em pixels. */
export function rotateOrbit({ wanted }: OrbitState, pixelsX: number, pixelsY: number) {
  wanted.yaw -= pixelsX * ORBIT.radiansPerPixel
  wanted.pitch = clamp(ORBIT.pitch.min, wanted.pitch + pixelsY * ORBIT.radiansPerPixel, ORBIT.pitch.max)
}

/** Aproxima ou afasta pela rolagem, em pixels. */
export function zoomOrbit({ wanted }: OrbitState, pixels: number) {
  wanted.zoom = clamp(ORBIT.distance.min, wanted.zoom * Math.exp(pixels * ORBIT.zoomPerPixel), ORBIT.distance.max)
}

/** Direção do ponto observado até a câmera. */
function backward(yaw: number, pitch: number): Vec3 {
  return [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)]
}

export function stepOrbit(
  orbit: OrbitState,
  target: { x: number; y: number; z: number },
  dt: number,
  surroundings: WalkableWorld,
) {
  const { wanted, pivot } = orbit
  const turn = damping(ORBIT.rotation, dt)
  orbit.yaw += (wanted.yaw - orbit.yaw) * turn
  orbit.pitch += (wanted.pitch - orbit.pitch) * turn
  orbit.zoom += (wanted.zoom - orbit.zoom) * damping(ORBIT.zoom, dt)

  const follow = damping(ORBIT.follow, dt)
  pivot.x += (target.x - pivot.x) * follow
  pivot.z += (target.z - pivot.z) * follow
  pivot.y += (target.y + ORBIT.pivotHeight - pivot.y) * damping(ORBIT.followHeight, dt)

  // Só o que está ao alcance da câmera entra nas contas deste quadro.
  const reach = orbit.zoom + NEARBY_MARGIN
  const world: WalkableWorld = {
    ...surroundings,
    cameraBlockers: surroundings.cameraBlockers.filter(
      ({ minX, maxX, minZ, maxZ }) =>
        pivot.x > minX - reach && pivot.x < maxX + reach && pivot.z > minZ - reach && pivot.z < maxZ + reach,
    ),
  }
  keepPivotClear(pivot, world)
  avoidObstacles(orbit, target, dt, world)
  const freeAt = (side: number) =>
    clearDistance([pivot.x, pivot.y, pivot.z], backward(viewYaw(orbit) + side, viewPitch(orbit)), orbit.zoom, world)
  const free = freeAt(0)
  // Uma quina que vem pelos lados já começa a aproximar a câmera, antes de cobrir o personagem.
  const calm = Math.min(free, ...WHISKERS.map(({ angle, weight }) => orbit.zoom + (freeAt(angle) - orbit.zoom) * weight))
  const rate = calm < orbit.distance ? ORBIT.approach : ORBIT.release
  // Se ainda assim algo ficar no caminho, encurta na hora, para nunca atravessar.
  orbit.distance = Math.min(free, orbit.distance + (calm - orbit.distance) * damping(rate, dt))
}

/** Direção em que a câmera realmente olha, já com o desvio. É a que orienta o movimento do personagem. */
export const viewYaw = ({ yaw, swing }: OrbitState) => yaw + swing
export const viewPitch = ({ pitch, raise }: OrbitState) => pitch + raise

export function orbitPosition(orbit: OrbitState): Vec3 {
  const { pivot, distance } = orbit
  const [x, y, z] = backward(viewYaw(orbit), viewPitch(orbit))
  return [pivot.x + x * distance, pivot.y + y * distance, pivot.z + z * distance]
}

/** O ponto observado vem atrás do personagem e cortaria as quinas que ele contorna. */
function keepPivotClear(pivot: OrbitState['pivot'], { cameraBlockers }: WalkableWorld) {
  const margin = ORBIT.clearance + SKIN
  for (const { minX, maxX, minZ, maxZ, bottom, top } of cameraBlockers) {
    if (pivot.y < bottom - margin || pivot.y > top + margin) continue
    const [left, right] = [pivot.x - minX + margin, maxX + margin - pivot.x]
    const [back, front] = [pivot.z - minZ + margin, maxZ + margin - pivot.z]
    const nearest = Math.min(left, right, back, front)
    if (nearest <= 0) continue
    if (nearest === left) pivot.x -= left
    else if (nearest === right) pivot.x += right
    else if (nearest === back) pivot.z -= back
    else pivot.z += front
  }
}

/**
 * Quando não há espaço atrás do personagem, encurtar a distância mostraria só a cabeça dele.
 * Em vez disso, a câmera sobe diante de uma encosta e contorna o personagem diante de uma parede.
 */
function avoidObstacles(orbit: OrbitState, target: { x: number; z: number }, dt: number, world: WalkableWorld) {
  const pivot: Vec3 = [orbit.pivot.x, orbit.pivot.y, orbit.pivot.z]
  const needed = Math.min(ORBIT.comfort, orbit.zoom)

  const isAboveGround = (raise: number) =>
    clearOfTerrain(pivot, backward(viewYaw(orbit), orbit.pitch + raise), needed, world) >= needed
  const raise = firstClear(isAboveGround, RAISE_STEP, Math.max(0, ORBIT.pitch.max - orbit.pitch)) ?? 0
  orbit.raise += (raise - orbit.raise) * damping(raise > orbit.raise ? ORBIT.avoid : ORBIT.release, dt)

  // Onde o personagem vai estar logo mais: o desvio começa antes de ele encostar ou dobrar a quina.
  const ahead = {
    x: pivot[0] + (target.x - pivot[0]) * LEAD,
    y: pivot[1],
    z: pivot[2] + (target.z - pivot[2]) * LEAD,
  }
  keepPivotClear(ahead, world)
  let swing = findSwing(orbit, [pivot, [ahead.x, ahead.y, ahead.z]], needed, world)
  const excess = Math.abs(swing) - ORBIT.maxSwing
  if (excess > 0) {
    // O mouse chegou ao fim do giro possível: a parede segura a câmera em vez de jogá-la para o outro lado.
    const turn = Math.sign(swing) * excess
    orbit.yaw += turn
    orbit.wanted.yaw += turn
    orbit.swing -= turn
    swing -= turn
  }
  const entering = Math.abs(swing) > Math.abs(orbit.swing)
  const avoid = orbit.distance < ORBIT.escape.below ? ORBIT.escape.rate : ORBIT.avoid
  orbit.swing += (swing - orbit.swing) * damping(entering ? avoid : ORBIT.release, dt)
}

/**
 * Desvio lateral com espaço para a câmera, procurado a partir do desvio atual. Por seguir sempre pelo
 * lado livre, a câmera não passa por trás de uma coluna nem alterna entre os dois lados da parede.
 */
function findSwing(orbit: OrbitState, pivots: readonly Vec3[], needed: number, world: WalkableWorld): number {
  const pitch = viewPitch(orbit)
  const isOpen = (swing: number) => {
    const direction = backward(orbit.yaw + swing, pitch)
    return pivots.every((pivot) => clearOfVolumes(pivot, direction, needed, world) >= needed)
  }
  const isFree = (swing: number) => isOpen(swing) && isOpen(swing - SWING_MARGIN) && isOpen(swing + SWING_MARGIN)
  const { swing } = orbit

  if (isFree(swing)) {
    // Há espaço: volta na direção do mouse até onde o caminho continua livre.
    const home = -Math.sign(swing)
    const blocked = firstClear((angle) => !isFree(swing + home * angle), SWING_STEP, Math.abs(swing))
    return blocked === undefined ? 0 : swing + home * Math.max(0, blocked - 0.01)
  }
  const [left, right] = [1, -1].map((side) => firstClear((angle) => isFree(swing + side * angle), SWING_STEP, Math.PI) ?? Infinity) as [number, number]
  // Cercado por todos os lados: resta só encurtar.
  if (left === Infinity && right === Infinity) return swing
  return left <= right ? swing + left : swing - right
}

/** Primeiro ângulo livre a partir de zero. A busca fina evita que o resultado ande em degraus. */
function firstClear(isClear: (angle: number) => boolean, step: number, max: number): number | undefined {
  if (isClear(0)) return 0
  for (let angle = step; angle <= max; angle += step) {
    if (!isClear(angle)) continue
    let [blocked, clear] = [angle - step, angle]
    for (let i = 0; i < 6; i++) {
      const middle = (blocked + clear) / 2
      if (isClear(middle)) clear = middle
      else blocked = middle
    }
    return clear
  }
  return undefined
}

/** Quanto a câmera pode se afastar do ponto observado antes de encostar em uma construção ou no chão. */
export function clearDistance(pivot: Vec3, direction: Vec3, distance: number, world: WalkableWorld): number {
  return clearOfTerrain(pivot, direction, clearOfVolumes(pivot, direction, distance, world), world)
}

function clearOfVolumes(pivot: Vec3, direction: Vec3, distance: number, { cameraBlockers }: WalkableWorld): number {
  let free = distance
  for (const volume of cameraBlockers) free = Math.min(free, distanceToVolume(pivot, direction, volume))
  return free
}

function clearOfTerrain(pivot: Vec3, direction: Vec3, distance: number, world: WalkableWorld): number {
  for (let t = TERRAIN_STEP; t < distance + TERRAIN_STEP; t += TERRAIN_STEP) {
    const at = Math.min(t, distance)
    const height = pivot[1] + direction[1] * at
    if (height < world.heightAt(pivot[0] + direction[0] * at, pivot[2] + direction[2] * at) + ORBIT.clearance)
      return Math.max(0, at - TERRAIN_STEP)
  }
  return distance
}

/** Distância até a caixa, já com a folga da câmera, ou infinito se a linha não passa por ela. */
function distanceToVolume(origin: Vec3, direction: Vec3, { minX, maxX, minZ, maxZ, bottom, top }: Volume): number {
  const low = [minX, bottom, minZ] as const
  const high = [maxX, top, maxZ] as const
  let [enter, leave] = [-Infinity, Infinity]
  for (const axis of [0, 1, 2] as const) {
    const near = low[axis] - ORBIT.clearance - origin[axis]
    const far = high[axis] + ORBIT.clearance - origin[axis]
    if (direction[axis] === 0) {
      // Encostada na face, e não dentro da caixa: ainda pode correr ao longo dela.
      if (near > -SKIN || far < SKIN) return Infinity
      continue
    }
    const [a, b] = [near / direction[axis], far / direction[axis]]
    enter = Math.max(enter, Math.min(a, b))
    leave = Math.min(leave, Math.max(a, b))
  }
  if (enter > leave || leave < 0) return Infinity
  return Math.max(0, enter)
}
