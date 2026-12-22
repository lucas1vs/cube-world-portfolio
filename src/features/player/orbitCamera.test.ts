import { describe, expect, test } from 'vitest'
import { clearDistance, createOrbit, ORBIT, orbitPosition, rotateOrbit, stepOrbit, zoomOrbit } from './orbitCamera.ts'
import type { WalkableWorld } from './walkableWorld.ts'

const openField: WalkableWorld = { heightAt: () => 0, obstacles: [], cameraBlockers: [], confine: (x, z) => [x, z] }
const origin = { x: 0, y: 0, z: 0 }

function settle(orbit: ReturnType<typeof createOrbit>, world = openField, target = origin) {
  for (let i = 0; i < 240; i++) stepOrbit(orbit, target, 1 / 60, world)
  return orbit
}

test('começa atrás e acima do personagem', () => {
  const [x, y, z] = orbitPosition(createOrbit(origin, 0))
  expect(x).toBeCloseTo(0)
  expect(y).toBeGreaterThan(ORBIT.pivotHeight)
  expect(z).toBeGreaterThan(5)
})

test('mouse para a direita olha para a direita, sem limite de voltas', () => {
  const orbit = createOrbit(origin, 0)
  rotateOrbit(orbit, Math.PI / 2 / ORBIT.radiansPerPixel, 0)
  // Olhando para +x, a câmera fica do lado -x.
  expect(orbitPosition(settle(orbit))[0]).toBeLessThan(-5)

  rotateOrbit(orbit, (20 * Math.PI) / ORBIT.radiansPerPixel, 0)
  expect(settle(orbit).yaw).toBeCloseTo(-20.5 * Math.PI, 2)
})

test('a inclinação e o zoom respeitam os limites', () => {
  const orbit = createOrbit(origin, 0)
  rotateOrbit(orbit, 0, 1e5)
  zoomOrbit(orbit, 1e5)
  settle(orbit)
  expect(orbit.pitch).toBeCloseTo(ORBIT.pitch.max)
  expect(orbit.distance).toBeCloseTo(ORBIT.distance.max, 2)

  rotateOrbit(orbit, 0, -1e5)
  zoomOrbit(orbit, -1e5)
  settle(orbit)
  expect(orbit.pitch).toBeCloseTo(ORBIT.pitch.min)
  expect(orbit.zoom).toBeCloseTo(ORBIT.distance.min, 2)
})

test('acompanha o personagem aos poucos, igual em qualquer FPS, sem girar', () => {
  const after = (fps: number) => {
    const orbit = createOrbit(origin, 0)
    for (let i = 0; i < fps / 5; i++) stepOrbit(orbit, { x: 4, y: 0, z: 0 }, 1 / fps, openField)
    return orbit
  }
  expect(after(60).pivot.x).toBeGreaterThan(2)
  expect(after(60).pivot.x).toBeLessThan(4)
  expect(after(30).pivot.x).toBeCloseTo(after(120).pivot.x, 5)
  expect(after(60).yaw).toBe(0)
})

describe('obstáculos', () => {
  const house = { minX: -3, maxX: 3, minZ: 4, maxZ: 10, bottom: 0, top: 8 }
  const village: WalkableWorld = { ...openField, cameraBlockers: [house] }

  test('para antes da parede atrás do personagem', () => {
    expect(clearDistance([0, 2, 0], [0, 0, 1], 8, village)).toBeCloseTo(4 - ORBIT.clearance)
    expect(clearDistance([0, 2, 0], [0, 0, -1], 8, village)).toBe(8)
    expect(clearDistance([0, 9, 0], [0, 0, 1], 8, village)).toBe(8)
  })

  test('encurta na hora e volta aos poucos', () => {
    const orbit = createOrbit(origin, 0)
    stepOrbit(orbit, origin, 1 / 60, village)
    expect(orbit.distance).toBeLessThan(4)

    const blocked = orbit.distance
    stepOrbit(orbit, origin, 1 / 60, openField)
    expect(orbit.distance).toBeGreaterThan(blocked)
    expect(orbit.distance).toBeLessThan(blocked + 1)
    expect(settle(orbit).distance).toBeCloseTo(ORBIT.distance.start, 2)
  })

  test('encostada na parede, sobe para ver por cima do personagem, mas não atravessa o teto', () => {
    const close = { ...house, minZ: 1 }
    const orbit = createOrbit(origin, 0)
    stepOrbit(orbit, origin, 1 / 60, { ...openField, cameraBlockers: [close] })
    expect(orbit.lift).toBeGreaterThan(0.8)

    const roof = { ...close, minZ: -5, bottom: 3.2 }
    stepOrbit(orbit, origin, 1 / 60, { ...openField, cameraBlockers: [close, roof] })
    expect(orbitPosition(orbit)[1]).toBeLessThanOrEqual(3.2 - ORBIT.clearance)
  })

  test('olhando para cima, não entra no chão', () => {
    const orbit = createOrbit(origin, 0)
    rotateOrbit(orbit, 0, -1e5)
    zoomOrbit(orbit, 1e5)
    settle(orbit)
    expect(orbitPosition(orbit)[1]).toBeGreaterThan(ORBIT.clearance / 2)
  })
})
