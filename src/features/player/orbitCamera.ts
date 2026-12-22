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
  /** Encostada em uma parede, a câmera sobe para o personagem não tapar a vista. */
  lift: { below: 3.2, rate: 0.4 },
  radiansPerPixel: 0.0024,
  /** Fração da distância por unidade de rolagem. */
  zoomPerPixel: 0.0012,
  follow: 11,
  /** A altura segue mais devagar, para os degraus do terreno não sacudirem a imagem. */
  followHeight: 6,
  rotation: 26,
  zoom: 9,
  /** Volta para a distância escolhida depois que o caminho fica livre. */
  release: 4,
} as const

const TERRAIN_STEP = 0.4
const SKIN = 0.01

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
  /** Quanto a câmera subiu por estar perto demais do personagem. */
  lift: number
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
    lift: 0,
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

export function stepOrbit(orbit: OrbitState, target: { x: number; y: number; z: number }, dt: number, world: WalkableWorld) {
  const { wanted, pivot } = orbit
  const turn = damping(ORBIT.rotation, dt)
  orbit.yaw += (wanted.yaw - orbit.yaw) * turn
  orbit.pitch += (wanted.pitch - orbit.pitch) * turn
  orbit.zoom += (wanted.zoom - orbit.zoom) * damping(ORBIT.zoom, dt)

  const follow = damping(ORBIT.follow, dt)
  pivot.x += (target.x - pivot.x) * follow
  pivot.z += (target.z - pivot.z) * follow
  pivot.y += (target.y + ORBIT.pivotHeight - pivot.y) * damping(ORBIT.followHeight, dt)

  const free = clearDistance([pivot.x, pivot.y, pivot.z], backward(orbit.yaw, orbit.pitch), orbit.zoom, world)
  // Encurta na hora, para nunca atravessar, e volta devagar.
  orbit.distance = Math.min(free, orbit.distance + (orbit.zoom - orbit.distance) * damping(ORBIT.release, dt))
  orbit.lift = 0
  const lift = Math.max(0, ORBIT.lift.below - orbit.distance) * ORBIT.lift.rate
  if (lift > 0) orbit.lift = clearDistance(orbitPosition(orbit), [0, 1, 0], lift, world)
}

export function orbitPosition({ yaw, pitch, pivot, distance, lift }: OrbitState): Vec3 {
  const [x, y, z] = backward(yaw, pitch)
  return [pivot.x + x * distance, pivot.y + y * distance + lift, pivot.z + z * distance]
}

/** Quanto a câmera pode se afastar do ponto observado antes de encostar em uma construção ou no chão. */
export function clearDistance(pivot: Vec3, direction: Vec3, distance: number, world: WalkableWorld): number {
  let free = distance
  for (const volume of world.cameraBlockers) free = Math.min(free, distanceToVolume(pivot, direction, volume))

  for (let t = TERRAIN_STEP; t < free + TERRAIN_STEP; t += TERRAIN_STEP) {
    const at = Math.min(t, free)
    const height = pivot[1] + direction[1] * at
    if (height < world.heightAt(pivot[0] + direction[0] * at, pivot[2] + direction[2] * at) + ORBIT.clearance)
      return Math.max(0, at - TERRAIN_STEP)
  }
  return free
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
