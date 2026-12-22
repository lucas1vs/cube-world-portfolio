import type { BufferGeometry } from 'three'
import { describe, expect, test } from 'vitest'
import { moveWithCollisions } from '../../player/collision.ts'
import { createPlayer, PLAYER, stepPlayer, supportHeight } from '../../player/movement.ts'
import { createOrbit, orbitPosition, rotateOrbit, stepOrbit } from '../../player/orbitCamera.ts'
import type { Obstacle } from '../../player/walkableWorld.ts'
import { EXPLORABLE_REACH, villageWorld } from './explorable.ts'
import { clearingReach, groundHeight } from './ground.ts'
import { BUILDINGS, SPAWN, type BuildingId } from './layout.ts'
import { buildBank } from './models/bank.ts'
import { buildClinic } from './models/clinic.ts'
import { buildGym } from './models/gym.ts'
import { hash } from './noise.ts'

const MODELS: Record<BuildingId, () => BufferGeometry> = { clinic: buildClinic, bank: buildBank, gym: buildGym }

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
        stepPlayer(player, { forward, right }, orbit.yaw, 1 / 30, villageWorld)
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
  })
})
