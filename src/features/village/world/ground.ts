import { BUILDINGS, CLEARING, PATHS, PATH_HALF_WIDTH, PLAZA, ROAD, ROAD_HALF_WIDTH, SITE_YARD, type Point } from './layout.ts'
import { clamp01, hash, lerp, patches, pick, smoothstep } from './noise.ts'
import { palette } from './palette.ts'

/** Lado de cada bloco do terreno e altura de cada degrau. */
export const GROUND_BLOCK = 0.5

const HILL_HEIGHT = 11

/** Distância ao quadrado: a raiz só é tirada no fim, porque o terreno faz esta conta milhões de vezes. */
function squaredDistanceToSegment(x: number, z: number, a: Point, b: Point) {
  const dx = b[0] - a[0]
  const dz = b[1] - a[1]
  const t = clamp01(((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))
  const offX = x - a[0] - dx * t
  const offZ = z - a[1] - dz * t
  return offX * offX + offZ * offZ
}

/** Curva que passa pelos pontos da estrada sem quinas (Catmull-Rom), já dividida em trechos curtos. */
const roadCurve: readonly Point[] = ROAD.slice(0, -1).flatMap((from, i) => {
  const to = ROAD[i + 1] ?? from
  const before = ROAD[i - 1] ?? from
  const after = ROAD[i + 2] ?? to
  const along = (axis: 0 | 1, t: number) => {
    const [a, b, c, d] = [before[axis], from[axis], to[axis], after[axis]]
    return 0.5 * (2 * b + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (3 * b - a - 3 * c + d) * t ** 3)
  }
  return [0, 0.25, 0.5, 0.75].map((t): Point => [along(0, t), along(1, t)])
})

/** Distância até o eixo da estrada. */
export function distanceToRoad(x: number, z: number): number {
  let nearest = Infinity
  for (let i = 1; i < roadCurve.length; i++) {
    const from = roadCurve[i - 1]
    const to = roadCurve[i]
    if (from && to) nearest = Math.min(nearest, squaredDistanceToSegment(x, z, from, to))
  }
  return Math.sqrt(nearest)
}

/** Distância até a borda da área de circulação mais próxima: negativa em cima de estrada, praça ou caminho. */
export function distanceToWalkway(x: number, z: number, road = distanceToRoad(x, z)): number {
  const plaza = Math.hypot(x - PLAZA.at[0], z - PLAZA.at[1]) - PLAZA.radius
  let nearest = Math.min(plaza, road - ROAD_HALF_WIDTH)
  for (const [from, to] of PATHS)
    nearest = Math.min(nearest, Math.sqrt(squaredDistanceToSegment(x, z, from, to)) - PATH_HALF_WIDTH)
  return nearest
}

/** 1 é a borda da clareira onde fica a vila; menor que 1 é dentro dela. */
export function clearingReach(x: number, z: number): number {
  return Math.hypot((x - CLEARING.at[0]) / CLEARING.radiusX, (z - CLEARING.at[1]) / CLEARING.radiusZ)
}

/** A vila sobe de leve da entrada até o banco, que fica no ponto mais alto. */
const villageSlope = (z: number) => smoothstep(10, -22, z) * 1.6

function naturalHeight(x: number, z: number, road: number) {
  const mounds = (patches(x + 40, z, 9) - 0.42) * 2.4 * smoothstep(3, 9, distanceToWalkway(x, z, road))
  const hills = smoothstep(0.95, 2.1, clearingReach(x, z)) * smoothstep(4, 24, road)
  return villageSlope(z) + mounds + hills * HILL_HEIGHT * (0.55 + patches(x, z, 17) * 0.9)
}

/** Altura do chão em qualquer ponto da vila, em degraus de `GROUND_BLOCK`. */
export function groundHeight(x: number, z: number, road = distanceToRoad(x, z)): number {
  let height = naturalHeight(x, z, road)
  for (const { at, halfSize } of BUILDINGS) {
    const outside = Math.max(Math.abs(x - at[0]) - halfSize[0], Math.abs(z - at[1]) - halfSize[1])
    height = lerp(villageSlope(at[1]), height, smoothstep(0, 4, outside))
  }
  return Math.round(height / GROUND_BLOCK) * GROUND_BLOCK
}

/** Cor do bloco de cima: caminho, faixa de grama gasta ou gramado. */
export function groundColor(x: number, z: number, road = distanceToRoad(x, z)): number {
  const grain = hash(Math.floor(x / GROUND_BLOCK), Math.floor(z / GROUND_BLOCK))
  const edge = distanceToWalkway(x, z, road) + (patches(x, z, 1.6) - 0.5) * 1.1

  if (edge < 0) {
    const fromPlaza = Math.hypot(x - PLAZA.at[0], z - PLAZA.at[1]) - PLAZA.radius
    if (fromPlaza < -0.4) return pick(palette.cobble, grain)
    return pick(palette.dirt, patches(x, z, 2.6) * 0.85 + grain * 0.15)
  }
  // Terra pisada no canteiro da obra, que se desfaz em grama perto da cerca.
  const [yardX, yardZ] = [Math.abs(x - SITE_YARD.at[0]) - SITE_YARD.halfSize[0], Math.abs(z - SITE_YARD.at[1]) - SITE_YARD.halfSize[1]]
  const outside = Math.max(yardX, yardZ)
  const yard = outside < 0.4 ? outside + patches(x, z, 1.3) * 1.2 : outside
  if (yard < 0) return pick(palette.dirt, patches(x, z, 2) * 0.7 + grain * 0.3)
  if (yard < 0.4) return pick(palette.wornGrass, grain)
  if (edge < 0.7) return pick(palette.wornGrass, grain)
  const tone = patches(x, z, 7) * 0.75 + patches(x, z, 2.5) * 0.25
  return clearingReach(x, z) > 1.25 ? pick(palette.hill, tone) : pick(palette.grass, tone)
}
