import type { BufferGeometry } from 'three'
import { describe, expect, test } from 'vitest'
import { moveWithCollisions } from '../../player/collision.ts'
import { createPlayer, PLAYER, stepPlayer, supportHeight } from '../../player/movement.ts'
import { createOrbit, ORBIT, orbitPosition, rotateOrbit, stepOrbit, viewYaw } from '../../player/orbitCamera.ts'
import type { Obstacle } from '../../player/walkableWorld.ts'
import { EXPLORABLE_REACH, villageWorld } from './explorable.ts'
import { BUILDING_SUNKEN, BUILDING_VOXEL } from './footprints.ts'
import { clearingReach, distanceToWalkway, groundHeight } from './ground.ts'
import { BUILDINGS, PLAZA, SITE_FENCES, SITE_GATE, SPAWN, type BuildingId, type BuildingSite } from './layout.ts'
import { buildBank } from './models/bank.ts'
import { buildClinic } from './models/clinic.ts'
import { buildGymSite } from './models/gymSite.ts'
import { talkerNear } from './interactions.ts'
import { hash } from './noise.ts'
import { RESIDENTS } from './residents.ts'

const MODELS: Record<BuildingId, () => BufferGeometry> = { clinic: buildClinic, bank: buildBank, gym: buildGymSite }

/** Simulações longas só gastam CPU: em um servidor lento do CI, passam dos 5 segundos padrão do Vitest. */
const SIMULATION_TIMEOUT = 30_000

/** Distância do ponto até o obstáculo: negativa ou zero quando está dentro. */
function distanceTo(obstacle: Obstacle, x: number, z: number) {
  if ('radius' in obstacle) return Math.hypot(x - obstacle.x, z - obstacle.z) - obstacle.radius
  const { minX, maxX, minZ, maxZ } = obstacle
  return Math.hypot(Math.max(minX - x, 0, x - maxX), Math.max(minZ - z, 0, z - maxZ))
}
const clearance = (x: number, z: number) => Math.min(...villageWorld.obstacles.map((obstacle) => distanceTo(obstacle, x, z)))

/** Todos os pontos aonde se chega andando a partir da entrada, em uma grade de meia unidade. */
const reachable = (() => {
  const step = 0.5
  const seen = new Map<string, readonly [number, number]>([[SPAWN.at.join(), SPAWN.at]])
  for (const [x, z] of seen.values())
    for (const [dx, dz] of [[step, 0], [-step, 0], [0, step], [0, -step]] as const) {
      const to = [x + dx, z + dz] as const
      if (seen.has(to.join())) continue
      const [endX, endZ] = moveWithCollisions([x, z], to, PLAYER.radius, villageWorld)
      if (endX === to[0] && endZ === to[1]) seen.set(to.join(), to)
    }
  return [...seen.values()]
})()
const canReach = (x: number, z: number, within: number) => reachable.some(([a, b]) => Math.hypot(a - x, b - z) < within)

test('o ponto de entrada está livre e dentro da área explorável', () => {
  expect(clearance(...SPAWN.at)).toBeGreaterThan(PLAYER.radius)
  expect(villageWorld.confine(...SPAWN.at)).toEqual(SPAWN.at)
})

test('dá para andar da entrada até a porta de cada construção e até atrás delas', () => {
  for (const { at, halfSize } of BUILDINGS) {
    expect(canReach(at[0], at[1] + halfSize[1] - 1, 1.5)).toBe(true)
    expect(canReach(at[0], at[1] - halfSize[1], 1.5)).toBe(true)
  }
})

test('entre pontos vizinhos, o chão alcançável sobe no máximo dois blocos', () => {
  const heights = new Map(reachable.map(([x, z]) => [`${x},${z}`, villageWorld.heightAt(x, z)]))
  for (const [x, z] of reachable) {
    const [here, right, front] = [`${x},${z}`, `${x + 0.5},${z}`, `${x},${z + 0.5}`].map((key) => heights.get(key))
    for (const next of [right, front])
      if (here !== undefined && next !== undefined) expect(Math.abs(next - here)).toBeLessThanOrEqual(1)
  }
})

test.each(BUILDINGS)('na altura do corpo, os volumes de colisão cobrem o modelo de: $id', ({ id, at }) => {
  const position = MODELS[id]().getAttribute('position')
  const base = groundHeight(...at)
  let checked = 0
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i) + at[0], position.getY(i) + base, position.getZ(i) + at[1]]
    // Até meia unidade é degrau, que o personagem sobe.
    const aboveFloor = y - villageWorld.heightAt(x, z)
    if (aboveFloor < 0.55 || aboveFloor > 1.9) continue
    checked++
    expect(clearance(x, z)).toBeLessThan(0.3)
  }
  expect(checked).toBeGreaterThan(100)
})

test.each(BUILDINGS)('os volumes da câmera cobrem paredes e telhado de: $id', ({ id, at }) => {
  const position = MODELS[id]().getAttribute('position')
  const base = groundHeight(...at)
  let outside = 0
  let checked = 0
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i) + at[0], position.getY(i) + base, position.getZ(i) + at[1]]
    if (y - base < 4) continue
    checked++
    const covered = villageWorld.cameraBlockers.some(
      (volume) => distanceTo({ minX: volume.minX, maxX: volume.maxX, minZ: volume.minZ, maxZ: volume.maxZ }, x, z) < 0.4 && y > volume.bottom - 0.4 && y < volume.top + 0.4,
    )
    if (!covered) outside++
  }
  expect(checked).toBeGreaterThan(100)
  expect(outside / checked).toBeLessThan(0.02)
})

test.each(BUILDINGS)('cabe no terreno reservado e não invade caminhos: $id', ({ id, at, halfSize }) => {
  const position = MODELS[id]().getAttribute('position')
  const base = groundHeight(...at)
  let blocking = 0
  for (let i = 0; i < position.count; i++) {
    const [x, y, z] = [position.getX(i) + at[0], position.getY(i) + base, position.getZ(i) + at[1]]
    expect(Math.abs(position.getX(i))).toBeLessThanOrEqual(halfSize[0] + 0.01)
    expect(Math.abs(position.getZ(i))).toBeLessThanOrEqual(halfSize[1] + 0.01)
    // Só o piso da entrada pode encostar no caminho, que termina nele. A praça é larga e fica de fora.
    const inPlaza = Math.hypot(x - PLAZA.at[0], z - PLAZA.at[1]) < PLAZA.radius
    if (y > villageWorld.heightAt(x, z) + 0.55 && y < base + 2 && !inPlaza && distanceToWalkway(x, z) < 0) blocking++
  }
  expect(blocking).toBe(0)
})

test.each(BUILDINGS)('nenhuma parte flutua, e a base fica enterrada só uma camada: $id', ({ id }) => {
  const geometry = MODELS[id]()
  geometry.computeBoundingBox()
  expect(geometry.boundingBox?.min.y).toBeCloseTo(-BUILDING_SUNKEN * BUILDING_VOXEL, 1)
  expect(looseParts(geometry)).toBe(0)
})

/** Conta grupos de faces que não se ligam, encostando umas nas outras, até alguma parte apoiada no chão. */
function looseParts(geometry: BufferGeometry) {
  const position = geometry.getAttribute('position')
  // Cada quadrilátero vira a caixa que ocupa; caixas que se tocam pertencem à mesma parte.
  const quads = Array.from({ length: position.count / 4 }, (_, quad) => {
    const corners = [0, 1, 2, 3].map((i) => [position.getX(quad * 4 + i), position.getY(quad * 4 + i), position.getZ(quad * 4 + i)])
    const range = (pick: (...values: number[]) => number) => [0, 1, 2].map((axis) => pick(...corners.map((corner) => corner[axis] ?? 0)))
    return { min: range(Math.min), max: range(Math.max) }
  })
  const cells = new Map<string, number[]>()
  const cellsOf = ({ min, max }: (typeof quads)[number]) => {
    const keys: string[] = []
    const [from, to] = [min.map((value) => Math.floor((value - 0.02) / 2)), max.map((value) => Math.floor((value + 0.02) / 2))]
    for (let x = from[0] ?? 0; x <= (to[0] ?? 0); x++)
      for (let y = from[1] ?? 0; y <= (to[1] ?? 0); y++) for (let z = from[2] ?? 0; z <= (to[2] ?? 0); z++) keys.push(`${x},${y},${z}`)
    return keys
  }
  quads.forEach((quad, i) => cellsOf(quad).forEach((key) => cells.set(key, [...(cells.get(key) ?? []), i])))
  const touches = (a: (typeof quads)[number], b: (typeof quads)[number]) =>
    [0, 1, 2].every((axis) => (a.min[axis] ?? 0) <= (b.max[axis] ?? 0) + 0.01 && (b.min[axis] ?? 0) <= (a.max[axis] ?? 0) + 0.01)

  const grounded = new Set(quads.flatMap((quad, i) => ((quad.min[1] ?? 0) < 0.01 ? [i] : [])))
  for (const i of grounded) {
    const quad = quads[i]
    if (!quad) continue
    for (const key of cellsOf(quad))
      for (const j of cells.get(key) ?? []) {
        const other = quads[j]
        if (!grounded.has(j) && other && touches(quad, other)) grounded.add(j)
      }
  }
  return quads.length - grounded.size
}

describe('obra da academia', () => {
  const corners = SITE_FENCES.flat()
  const [left, right] = [Math.min(...corners.map(([x]) => x)), Math.max(...corners.map(([x]) => x))]
  const front = SITE_GATE.at[1]
  const site = BUILDINGS.find(({ id }) => id === 'gym') as BuildingSite
  /** Fundo da construção, medido no próprio modelo. */
  const back = (() => {
    const position = buildGymSite().getAttribute('position')
    return site.at[1] + Math.min(...Array.from({ length: position.count }, (_, i) => position.getZ(i)))
  })()
  const inside = (x: number, z: number) => x > left && x < right && z > back && z < front

  test('os trabalhadores ficam dentro da área cercada e o mestre de obras, do lado de fora', () => {
    const place = (id: string) => RESIDENTS.find((plan) => plan.id === id)
    for (const id of ['carpenter', 'porter', 'mason']) {
      const plan = place(id)
      const points = [plan?.at, ...(plan?.route ?? []).map(({ at }) => at)]
      for (const at of points) expect(at && inside(...at), id).toBe(true)
    }
    const foreman = place('foreman')?.at
    expect(foreman && inside(...foreman)).toBe(false)
  })

  test('ninguém alcança o canteiro nem o interior, mas dá para chegar à cerca e conversar com o mestre', () => {
    expect(reachable.filter(([x, z]) => inside(x, z))).toEqual([])
    for (let x = left; x <= right; x += 2) expect(canReach(x, front + 1, 1), `em x = ${x}`).toBe(true)
    expect(reachable.some(([x, z]) => talkerNear(x, z) === 'foreman')).toBe(true)
  })

  test('correr contra a obra de qualquer lado, em quadros rápidos ou lentos, não atravessa nem prende', () => {
    const middle = [(left + right) / 2, (front + back) / 2] as const
    const around = reachable.filter(([x, z]) => x > left - 2 && x < right + 2 && z > back - 2 && z < front + 2)
    expect(around.length).toBeGreaterThan(80)
    for (const start of around)
      for (const delta of [1 / 60, 0.25]) {
        const player = createPlayer(start, 0, villageWorld)
        const run = (yaw: number) => {
          for (let time = 0; time < 1.5; time += delta) {
            stepPlayer(player, { forward: 1, right: 0 }, yaw, delta, villageWorld)
            if (inside(player.x, player.z)) expect.fail(`entrou em ${player.x}, ${player.z}, vindo de ${start.join()}`)
          }
        }
        const toward = Math.atan2(start[0] - middle[0], start[1] - middle[1])
        run(toward)
        const stopped = [player.x, player.z] as const
        run(toward + Math.PI)
        expect(Math.hypot(player.x - stopped[0], player.z - stopped[1]), `preso em ${stopped.join()}`).toBeGreaterThan(1)
      }
  }, SIMULATION_TIMEOUT)
})

describe('caminhadas aleatórias', () => {
  test('ninguém atravessa obstáculos, sai da área, afunda ou fica preso, e a câmera fica fora das paredes', () => {
    const intents = [[1, 0], [1, 1], [1, -1], [0, 1], [-1, 0]] as const
    for (let walker = 0; walker < 24; walker++) {
      const start = reachable[Math.floor(hash(walker, 1) * reachable.length)] ?? SPAWN.at
      const player = createPlayer(start, 0, villageWorld)
      const orbit = createOrbit(player, hash(walker, 2) * 6)
      for (let frame = 0; frame < 500; frame++) {
        const leg = Math.floor(frame / 50)
        const [forward, right] = intents[Math.floor(hash(walker, leg, 3) * intents.length)] ?? [1, 0]
        rotateOrbit(orbit, (hash(walker, leg, 4) - 0.5) * 60, (hash(walker, leg, 5) - 0.5) * 30)
        stepPlayer(player, { forward, right }, viewYaw(orbit), 1 / 30, villageWorld)
        stepOrbit(orbit, player, 1 / 30, villageWorld)

        if (clearance(player.x, player.z) < PLAYER.radius - 0.001) expect.fail(`atravessou em ${player.x}, ${player.z}`)
        if (clearingReach(player.x, player.z) > EXPLORABLE_REACH + 0.001) expect.fail(`saiu em ${player.x}, ${player.z}`)
        if (supportHeight(player.x, player.z, villageWorld) - player.y > 0.75) expect.fail(`afundou em ${player.x}, ${player.z}`)

        const [x, y, z] = orbitPosition(orbit)
        if (y < villageWorld.heightAt(x, z)) expect.fail(`câmera no chão em ${x}, ${y}, ${z}`)
        for (const { minX, maxX, minZ, maxZ, bottom, top } of villageWorld.cameraBlockers)
          if (x > minX && x < maxX && z > minZ && z < maxZ && y > bottom && y < top) expect.fail(`câmera na parede em ${x}, ${y}, ${z}`)
      }
      // De onde parou, ainda consegue andar para algum lado.
      const free = [0, 1, 2, 3, 4, 5, 6, 7].some((turn) => {
        const probe = { ...player, velocityX: 0, velocityZ: 0 }
        for (let i = 0; i < 15; i++) stepPlayer(probe, { forward: 1, right: 0 }, (turn * Math.PI) / 4, 1 / 30, villageWorld)
        return Math.hypot(probe.x - player.x, probe.z - player.z) > 1.5
      })
      expect(free).toBe(true)
    }
  }, SIMULATION_TIMEOUT)
})

test('em volta das construções, a câmera quase sempre mostra o corpo inteiro', () => {
  const [close, total] = [[] as number[], [] as number[]]
  for (let walker = 0; walker < 24; walker++) {
    const { at } = BUILDINGS[walker % BUILDINGS.length] as BuildingSite
    const angle = hash(walker, 1) * 2 * Math.PI
    const [x, z] = villageWorld.confine(at[0] + Math.cos(angle) * 10.5, at[1] + Math.sin(angle) * 10.5)
    const player = createPlayer([x, z], 0, villageWorld)
    const orbit = createOrbit(player, hash(walker, 2) * 2 * Math.PI)
    for (let frame = 0; frame < 600; frame++) {
      const leg = Math.floor(frame / 60)
      const choice = hash(walker, leg, 3)
      // Anda de ré na maior parte do tempo, que é quando a câmera encontra as paredes.
      const intent = { forward: choice < 0.6 ? -1 : 1, right: choice > 0.7 ? 1 : choice < 0.2 ? -1 : 0 }
      rotateOrbit(orbit, (hash(walker, leg, 4) - 0.5) * 30, (hash(walker, leg, 5) - 0.5) * 8)
      stepPlayer(player, intent, viewYaw(orbit), 1 / 60, villageWorld)
      stepOrbit(orbit, player, 1 / 60, villageWorld)
      if (frame < 30) continue
      total.push(orbit.distance)
      if (orbit.distance < ORBIT.distance.min - 0.5) close.push(orbit.distance)
    }
  }
  expect(close.length / total.length).toBeLessThan(0.01)
}, SIMULATION_TIMEOUT)
