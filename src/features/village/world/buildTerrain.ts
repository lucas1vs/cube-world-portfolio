import type { BufferGeometry } from 'three'
import { mergeFaces, packFace } from '../voxel/buildGeometry.ts'
import { cornerLight, QuadBuffer, type Vec3 } from '../voxel/quads.ts'
import { areaOf } from './areas.ts'
import { distanceToRoad, GROUND_BLOCK as SIZE, groundColor, groundHeight } from './ground.ts'
import { WORLD } from './layout.ts'
import { hash, pick } from './noise.ts'
import { palette } from './palette.ts'

/**
 * Malhas do chão, uma por área: um tampo por bloco, unido aos vizinhos iguais, e laterais só onde há degrau.
 * Cada face fica inteira na área do seu centro, então dividir o chão não cria nenhuma face a mais.
 */
export function buildTerrain(): BufferGeometry[] {
  const areas = new Map<string, QuadBuffer>()
  const quadsAt = (x: number, z: number) => {
    const key = areaOf(x, z)
    let quads = areas.get(key)
    if (!quads) areas.set(key, (quads = new QuadBuffer()))
    return quads
  }
  const columns = (WORLD.maxX - WORLD.minX) / SIZE
  const rows = (WORLD.maxZ - WORLD.minZ) / SIZE
  const worldX = (i: number) => WORLD.minX + i * SIZE
  const worldZ = (k: number) => WORLD.minZ + k * SIZE

  // Inclui uma coluna a mais de cada lado, para as bordas também terem vizinhos.
  const stride = columns + 2
  const levels = new Int16Array(stride * (rows + 2))
  const colors = new Int32Array(levels.length)
  const cell = (i: number, k: number) => (k + 1) * stride + i + 1
  for (let k = -1; k <= rows; k++)
    for (let i = -1; i <= columns; i++) {
      const [x, z] = [worldX(i + 0.5), worldZ(k + 0.5)]
      const road = distanceToRoad(x, z)
      levels[cell(i, k)] = groundHeight(x, z, road) / SIZE
      colors[cell(i, k)] = groundColor(x, z, road)
    }
  const level = (i: number, k: number) => levels[cell(i, k)] ?? 0
  const color = (i: number, k: number) => colors[cell(i, k)] ?? 0

  // Tampos: o nível entra na cor de comparação para só unir blocos da mesma altura.
  const LEVEL_SHIFT = 0x1000000
  const topFace = (i: number, k: number) => {
    const own = level(i, k)
    const higher = (di: number, dk: number) => level(i + di, k + dk) > own
    const corner = (di: number, dk: number) => cornerLight(higher(di, 0), higher(0, dk), higher(di, dk))
    const key = color(i, k) + (own + 64) * LEVEL_SHIFT
    return packFace(key, corner(-1, -1), corner(1, -1), corner(1, 1), corner(-1, 1))
  }
  mergeFaces(columns, rows, topFace, (i, k, w, d, key, light) => {
    const [x0, x1, z0, z1, y] = [worldX(i), worldX(i + w), worldZ(k), worldZ(k + d), level(i, k) * SIZE]
    quadsAt((x0 + x1) / 2, (z0 + z1) / 2).add(
      [[x0, y, z0], [x0, y, z1], [x1, y, z1], [x1, y, z0]],
      [0, 1, 0],
      key % LEVEL_SHIFT,
      [light[0], light[3], light[2], light[1]],
    )
  })

  // Laterais, uma direção por vez. Degraus iguais em sequência viram uma face só.
  const addSides = (alongX: boolean, direction: 1 | -1) => {
    const [lines, length] = alongX ? [rows, columns] : [columns, rows]
    const at = (line: number, step: number): [number, number] => (alongX ? [step, line] : [line, step])
    for (let line = 0; line < lines; line++)
      for (let start = 0, end = 1; start < length; start = end, end++) {
        const [i, k] = at(line, start)
        const own = level(i, k)
        const neighbor = (step: number) => level(...at(line + direction, step))
        const next = neighbor(start)
        if (next >= own) continue
        const sameStep = (step: number) =>
          level(...at(line, step)) === own && neighbor(step) === next && color(...at(line, step)) === color(i, k)
        while (end < length && sameStep(end)) end++

        const edge = direction === 1 ? line + 1 : line
        // Os cantos seguem o sentido anti-horário, que inverte entre faces opostas.
        const flip = alongX === (direction === -1)
        const [from, to] = flip ? [end, start] : [start, end]
        const corner = (step: number, y: number): Vec3 =>
          alongX ? [worldX(step), y * SIZE, worldZ(edge)] : [worldX(edge), y * SIZE, worldZ(step)]
        const [middleX, , middleZ] = corner((start + end) / 2, 0)
        const quads = quadsAt(middleX, middleZ)
        for (let y = next; y < own; y++)
          quads.add(
            [corner(from, y), corner(to, y), corner(to, y + 1), corner(from, y + 1)],
            alongX ? [0, 0, direction] : [direction, 0, 0],
            // A primeira camada acompanha a grama e as de baixo mostram a terra.
            y === own - 1 ? color(i, k) : pick(palette.soil, hash(i, k, y)),
            y === next ? [1, 1, 3, 3] : [3, 3, 3, 3],
          )
      }
  }
  for (const direction of [1, -1] as const) {
    addSides(true, direction)
    addSides(false, direction)
  }
  return [...areas.values()].map((quads) => quads.toGeometry())
}
